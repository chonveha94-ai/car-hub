require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { OAuth2Client } = require('google-auth-library');

const { BRANDS } = require('./data/cars');
const { filterCars } = require('./utils/search');
const { seedDatabase, isBcryptHash } = require('./utils/seed');
const {
  signToken,
  requireAuth,
  optionalAuth,
  isAdminEmail
} = require('./middleware/auth');

const Car = require('./models/Car');
const User = require('./models/User');
const Order = require('./models/Order');
const Page = require('./models/Page');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carhub';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const ALLOWED_ORIGINS = [
  'https://chonveha94-ai.github.io',
  ...(process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [])
];

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl, Render health checks, Postman)
      if (!origin) return callback(null, true);
      // Allow any localhost / 127.0.0.1 origin for local development
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
        return callback(null, true);
      }
      if (ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
app.use(express.json());

// Root check for Render / cloud hosting
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'CAR-HUB API',
    health: '/api/health'
  });
});

function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.__v;
  return obj;
}

// Health check
app.get('/api/health', (req, res) => {
  const stateMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    status: 'ok',
    service: 'CAR-HUB API',
    database: stateMap[mongoose.connection.readyState] || 'unknown',
    dbName: mongoose.connection.name || null,
    googleOAuthConfigured: Boolean(
      GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'your_google_client_id_here'
    ),
    timestamp: new Date().toISOString()
  });
});

// Mount protected Admin APIs (/api/admin/*)
app.use('/api/admin', adminRoutes);

// Public Storefront Info Pages
app.get('/api/pages', async (req, res) => {
  try {
    const pages = await Page.find({ isPublished: true }).sort({ createdAt: 1 }).lean();
    res.json({ pages });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load pages.' });
  }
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

// GET /api/cars/:id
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

// POST /api/cars — Seller listing saved to MongoDB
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

// Auth: Register (bcrypt hashed password + automatic role assignment)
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

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole = isAdminEmail(normalizedEmail) ? 'admin' : 'user';

    const newUser = await User.create({
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      address: address.trim(),
      password: hashedPassword,
      role: assignedRole,
      isVerified: assignedRole === 'admin'
    });

    return res.status(201).json({
      message: 'Account created successfully. Please sign in.',
      user: sanitizeUser(newUser)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed.', details: err.message });
  }
});

// Auth: Standard Login (Phone or Email + bcrypt password verification + JWT)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier = '', password = '' } = req.body || {};
    const cleanEmail = identifier.trim().toLowerCase();
    const cleanPhone = identifier.trim().replace(/\s+/g, '');

    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'Phone/Email and Password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: cleanEmail }, { phone: cleanPhone }]
    });

    if (!user || !user.password) {
      return res.status(401).json({ error: 'Invalid Phone/Email or Password.' });
    }

    let validPassword = false;
    if (isBcryptHash(user.password)) {
      validPassword = await bcrypt.compare(password, user.password);
    } else {
      // Seamless fallback if a legacy unhashed user existed before bcrypt migration
      validPassword = user.password === password;
      if (validPassword) {
        user.password = await bcrypt.hash(password, 10);
      }
    }

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid Phone/Email or Password.' });
    }

    // Ensure admin role is strictly enforced for ADMIN_EMAIL
    const expectedRole = isAdminEmail(user.email) ? 'admin' : user.role || 'user';
    if (user.role !== expectedRole) {
      user.role = expectedRole;
    }
    await user.save();

    const token = signToken(user);
    return res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed.', details: err.message });
  }
});

// Auth: Google OAuth 2.0 ("Continue with Google")
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential = '' } = req.body || {};
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google ID token credential.' });
    }

    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'your_google_client_id_here') {
      return res.status(503).json({
        error: 'Google OAuth is not configured yet. Please set GOOGLE_CLIENT_ID in back-end/.env.'
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(401).json({ error: 'Invalid Google token payload.' });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const googleId = payload.sub;
    const avatar = payload.picture || '';
    const firstName = payload.given_name || (payload.name ? payload.name.split(' ')[0] : 'Google');
    const lastName =
      payload.family_name ||
      (payload.name && payload.name.includes(' ')
        ? payload.name.split(' ').slice(1).join(' ')
        : 'User');
    const assignedRole = isAdminEmail(normalizedEmail) ? 'admin' : 'user';

    let user = await User.findOne({ $or: [{ googleId }, { email: normalizedEmail }] });

    if (!user) {
      user = await User.create({
        id: `usr-g-${crypto.randomUUID().slice(0, 8)}`,
        firstName,
        lastName,
        email: normalizedEmail,
        googleId,
        avatar,
        isVerified: true,
        role: assignedRole
      });
    } else {
      user.googleId = googleId;
      if (avatar) user.avatar = avatar;
      user.isVerified = true;
      if (isAdminEmail(normalizedEmail)) {
        user.role = 'admin';
      }
      await user.save();
    }

    const token = signToken(user);
    return res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(401).json({
      error: 'Google sign-in verification failed.',
      details: err.message
    });
  }
});

// Auth: Current session user
app.get('/api/auth/me', requireAuth, (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

// Auth: Security check / verify password (bcrypt)
app.post('/api/auth/verify-password', requireAuth, async (req, res) => {
  const { password = '' } = req.body || {};
  if (!password) {
    return res.status(400).json({ error: 'Please enter a password to verify.' });
  }
  if (!req.user.password) {
    return res.json({
      verified: false,
      message: 'This account signed in with Google OAuth and has no local password.'
    });
  }

  const matches = isBcryptHash(req.user.password)
    ? await bcrypt.compare(password, req.user.password)
    : req.user.password === password;

  return res.json({
    verified: matches,
    message: matches
      ? 'Password verified. Your account security is active.'
      : 'Password does not match your current account password.'
  });
});

// Auth: Logout (JWT stateless logout acknowledgment)
app.post('/api/auth/logout', (req, res) => {
  res.json({ message: 'Logged out successfully.' });
});

// Orders & Payment Checkout (persisted in MongoDB)
app.post('/api/orders', optionalAuth, async (req, res) => {
  try {
    const user = req.user;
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

    const quantityById = new Map();
    for (const item of items) {
      const carId = item.carId || item.id;
      if (!carId) continue;
      const qty = Math.max(1, Number(item.quantity) || 1);
      quantityById.set(carId, (quantityById.get(carId) || 0) + qty);
    }

    const ids = [...quantityById.keys()];
    const verifiedCars = await Car.find({ id: { $in: ids } }).lean();

    if (verifiedCars.length === 0) {
      return res.status(400).json({ error: 'No valid vehicles found in order.' });
    }

    const orderItems = verifiedCars.map((c) => ({
      carId: c.id,
      carName: `${c.brand} ${c.model}`,
      brand: c.brand,
      model: c.model,
      year: c.year,
      price: c.price,
      quantity: quantityById.get(c.id) || 1
    }));

    const totalAmount = orderItems.reduce((sum, it) => sum + it.price * it.quantity, 0);

    const order = await Order.create({
      orderId: `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: user ? user.id : 'guest',
      customerEmail: user ? user.email : '',
      customerName: user ? `${user.firstName} ${user.lastName}`.trim() : cardholderName.trim(),
      items: orderItems,
      totalAmount,
      paymentMethod: `${cardType} •••• ${digits.slice(-4)}`,
      status: 'completed'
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
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`CAR-HUB backend running at http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();
