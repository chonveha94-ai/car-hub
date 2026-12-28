require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const mongoose = require('mongoose');

const { CARS, BRANDS } = require('./data/cars');
const { filterCars } = require('./utils/search');
const Car = require('./models/Car');
const User = require('./models/User');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carhub';

app.use(cors());
app.use(express.json());

// In-memory session store (token -> userId)
const sessions = new Map();

function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.__v;
  return obj;
}

async function getAuthUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return null;
  const userId = sessions.get(token);
  if (!userId) return null;
  return User.findOne({ id: userId });
}

async function seedDatabase() {
  // Seed demo user if not already present
  const existingDemo = await User.findOne({ email: 'demo@carhub.com' });
  if (!existingDemo) {
    await User.create({
      id: 'usr-demo-001',
      firstName: 'Alex',
      lastName: 'Mercer',
      email: 'demo@carhub.com',
      phone: '+15550109988',
      address: '742 Apex Boulevard, Beverly Hills, CA 90210',
      password: 'Password123!'
    });
    console.log('Seeded demo user: demo@carhub.com');
  }

  // Upsert all catalog cars from data/cars.js without duplicating or overwriting user listings
  const ops = CARS.map((car) => ({
    updateOne: {
      filter: { id: car.id },
      update: { $setOnInsert: { ...car, isCustomListing: false } },
      upsert: true
    }
  }));
  if (ops.length > 0) {
    const res = await Car.bulkWrite(ops);
    if (res.upsertedCount > 0) {
      console.log(`Seeded ${res.upsertedCount} cars into MongoDB (carhub.cars)`);
    }
  }
}

// Health check (includes MongoDB status)
app.get('/api/health', (req, res) => {
  const stateMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    status: 'ok',
    service: 'CAR-HUB API',
    database: stateMap[mongoose.connection.readyState] || 'unknown',
    dbName: mongoose.connection.name || null,
    timestamp: new Date().toISOString()
  });
});

// Brands
app.get('/api/brands', (req, res) => {
  res.json({ brands: BRANDS });
});

// GET /api/cars — List & filter/search cars from MongoDB
app.get('/api/cars', async (req, res) => {
  try {
    const { brand = 'All', q = '' } = req.query;
    const allCars = await Car.find().sort({ isCustomListing: -1, createdAt: -1 }).lean();

    // Maintain menu brand order for catalog items while keeping new seller listings at the top
    const brandOrder = new Map(BRANDS.map((b, i) => [b, i]));
    allCars.sort((a, b) => {
      if (a.isCustomListing !== b.isCustomListing) return a.isCustomListing ? -1 : 1;
      if (a.isCustomListing && b.isCustomListing) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return (brandOrder.get(a.brand) ?? 99) - (brandOrder.get(b.brand) ?? 99);
    });

    const filtered = filterCars(allCars, { brand, query: q });
    res.json({
      total: filtered.length,
      brand,
      query: q,
      cars: filtered
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load vehicles from database.', details: err.message });
  }
});

// GET /api/cars/:id — Single vehicle by custom id or MongoDB _id
app.get('/api/cars/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ id }, { _id: id }] }
      : { id };
    const car = await Car.findOne(query).lean();
    if (!car) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ car });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicle.', details: err.message });
  }
});

// POST /api/cars — Save a new car listing to MongoDB
app.post('/api/cars', async (req, res) => {
  try {
    const {
      brand = '',
      model = '',
      year = 2025,
      price = 0,
      topSpeed = '',
      horsepower = '',
      engine = '',
      acceleration = '',
      transmission = '',
      drivetrain = '',
      weight = '',
      mileage = '',
      category = 'Supercar',
      condition = 'Seller Listing',
      image = '',
      images = [],
      description = '',
      sellerName = 'Private Seller'
    } = req.body || {};

    const numPrice = Number(price);
    const numYear = Number(year);
    if (
      !brand.trim() ||
      !model.trim() ||
      !Number.isFinite(numPrice) ||
      numPrice <= 0 ||
      !topSpeed.trim() ||
      !horsepower.trim()
    ) {
      return res
        .status(400)
        .json({ error: 'Brand, Model, Price, Top Speed, and Horsepower are required.' });
    }

    const cleanImage = String(image || '').trim();
    const gallery = Array.isArray(images) && images.length > 0
      ? images
      : cleanImage
        ? [cleanImage]
        : [];

    const createdCar = await Car.create({
      id: `listing-${crypto.randomUUID().slice(0, 8)}`,
      brand: brand.trim(),
      model: model.trim(),
      year: Number.isFinite(numYear) ? numYear : 2025,
      price: numPrice,
      topSpeed: topSpeed.trim(),
      horsepower: horsepower.trim(),
      engine: engine.trim() || 'Performance Powertrain',
      acceleration: acceleration.trim() || '0-100 km/h — N/A',
      transmission: transmission.trim() || 'Automatic',
      drivetrain: drivetrain.trim() || 'AWD',
      weight: weight.trim() || 'N/A',
      mileage: mileage.trim() || '0 km',
      category: category.trim() || 'Supercar',
      condition: condition.trim() || 'Seller Listing',
      origin: sellerName,
      production: 'Seller Listing',
      isNewArrival: numYear >= 2024,
      image: cleanImage || gallery[0] || '',
      images: gallery,
      description:
        description.trim() || `${brand.trim()} ${model.trim()} listed by ${sellerName} on CAR-HUB.`,
      isCustomListing: true
    });

    return res.status(201).json({
      message: 'Vehicle saved to MongoDB successfully!',
      car: createdCar
    });
  } catch (err) {
    return res.status(500).json({ error: 'Could not save vehicle to MongoDB.', details: err.message });
  }
});

// DELETE /api/cars/:id — Remove a vehicle listing by id
app.delete('/api/cars/:id', async (req, res) => {
  try {
    const deleted = await Car.findOneAndDelete({ id: req.params.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ message: 'Vehicle deleted', id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete vehicle.', details: err.message });
  }
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      firstName = '',
      lastName = '',
      email = '',
      password = '',
      confirmPassword = '',
      phone = '',
      address = ''
    } = req.body || {};

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !phone.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({ error: 'All registration fields are required.' });
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Confirm Password does not match Password.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim().replace(/\s+/g, '');

    const exists = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: normalizedPhone }]
    });
    if (exists) {
      return res
        .status(409)
        .json({ error: 'An account with this email or phone number already exists.' });
    }

    const newUser = await User.create({
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      address: address.trim(),
      password
    });

    return res.status(201).json({
      message: 'Account created successfully. Please sign in.',
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed.', details: err.message });
  }
});

// Auth: Login (supports Phone or Email)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier = '', password = '' } = req.body || {};
    const cleanEmail = identifier.trim().toLowerCase();
    const cleanPhone = identifier.trim().replace(/\s+/g, '');

    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'Phone/Email and Password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: cleanEmail }, { phone: cleanPhone }],
      password
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid Phone/Email or Password.' });
    }

    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, user.id);

    return res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.', details: err.message });
  }
});

// Auth: Current session user
app.get('/api/auth/me', async (req, res) => {
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return res.json({ user: sanitizeUser(user) });
});

// Auth: Security check / verify password
app.post('/api/auth/verify-password', async (req, res) => {
  const user = await getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { password = '' } = req.body || {};
  if (!password) {
    return res.status(400).json({ error: 'Please enter a password to verify.' });
  }

  const matches = user.password === password;
  return res.json({
    verified: matches,
    message: matches
      ? 'Password verified. Your account security is active.'
      : 'Password does not match your current account password.'
  });
});

// Auth: Logout
app.post('/api/auth/logout', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (token) {
    sessions.delete(token);
  }
  res.json({ message: 'Logged out successfully.' });
});

// Orders & Payment Checkout (persisted in MongoDB)
app.post('/api/orders', async (req, res) => {
  try {
    const user = await getAuthUser(req);
    const { items = [], payment = {} } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your order must include at least one vehicle.' });
    }

    const { cardType = '', cardholderName = '', cardNumber = '', expiry = '', cvv = '' } = payment;
    const digits = String(cardNumber).replace(/\D/g, '');
    if (
      !cardType ||
      !cardholderName.trim() ||
      digits.length < 12 ||
      !expiry.trim() ||
      String(cvv).trim().length < 3
    ) {
      return res.status(400).json({ error: 'Please complete all credit card payment fields.' });
    }

    const ids = items.map((i) => i.id).filter(Boolean);
    const verifiedItems = await Car.find({ id: { $in: ids } }).lean();

    if (verifiedItems.length === 0) {
      return res.status(400).json({ error: 'No valid vehicles found in order.' });
    }

    const total = verifiedItems.reduce((sum, car) => sum + car.price, 0);
    const order = await Order.create({
      orderId: `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: user ? user.id : 'guest',
      customerName: user ? `${user.firstName} ${user.lastName}` : cardholderName.trim(),
      items: verifiedItems.map((c) => ({
        id: c.id,
        brand: c.brand,
        model: c.model,
        year: c.year,
        price: c.price
      })),
      total,
      paymentMethod: `${cardType} •••• ${digits.slice(-4)}`,
      status: 'Confirmed'
    });

    return res.status(201).json({
      message: 'Payment successful! Your CAR-HUB order is confirmed.',
      order
    });
  } catch (err) {
    return res.status(500).json({ error: 'Order failed.', details: err.message });
  }
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log(`Connected to MongoDB: ${MONGODB_URI}`);
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`CAR-HUB backend running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();
