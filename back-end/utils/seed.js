const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { CARS } = require('../data/cars');
const Car = require('../models/Car');
const User = require('../models/User');
const Order = require('../models/Order');
const Page = require('../models/Page');
const { getAdminEmail } = require('../middleware/auth');

function isBcryptHash(value) {
  return typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);
}

async function seedAdminUser() {
  const adminEmail = getAdminEmail();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail) return;

  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    if (!adminPassword) {
      console.warn('ADMIN_PASSWORD is not set in .env; skipping initial admin account creation.');
      return;
    }
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await User.create({
      id: 'usr-admin-001',
      firstName: 'Veha',
      lastName: 'Chhorn',
      email: adminEmail,
      phone: '+85500000001',
      address: 'CAR-HUB Executive HQ',
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  } else {
    let dirty = false;
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      dirty = true;
    }
    if (!existing.isVerified) {
      existing.isVerified = true;
      dirty = true;
    }
    if (adminPassword && (!existing.password || !isBcryptHash(existing.password))) {
      existing.password = await bcrypt.hash(adminPassword, 10);
      dirty = true;
    }
    if (dirty) {
      await existing.save();
      console.log(`Verified admin privileges for: ${adminEmail}`);
    }
  }
}

async function seedSampleCustomer() {
  const memberEmail = 'member@carhub.com';
  const existing = await User.findOne({ email: memberEmail });
  if (!existing) {
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    await User.create({
      id: 'usr-member-001',
      firstName: 'Alex',
      lastName: 'Mercer',
      email: memberEmail,
      phone: '+15550109988',
      address: '742 Apex Boulevard, Beverly Hills, CA 90210',
      password: hashedPassword,
      role: 'user',
      isVerified: true
    });
    console.log('Seeded starter customer account: member@carhub.com');
  } else if (existing.password && !isBcryptHash(existing.password)) {
    // Migrate legacy plaintext password to bcrypt
    existing.password = await bcrypt.hash(existing.password, 10);
    await existing.save();
    console.log('Migrated customer password to bcrypt hash.');
  }
}

async function seedCars() {
  // Upsert all catalog cars AND keep image/images synced for built-in catalog vehicles
  // without overwriting admin-created custom listings
  const ops = CARS.map((car) => {
    const { image, images, ...rest } = car;
    return {
      updateOne: {
        filter: { id: car.id },
        update: {
          $setOnInsert: { ...rest, isCustomListing: false },
          $set: { image, images }
        },
        upsert: true
      }
    };
  });
  if (ops.length > 0) {
    const res = await Car.bulkWrite(ops);
    if (res.upsertedCount > 0 || res.modifiedCount > 0) {
      console.log(
        `Synced catalog cars in MongoDB (inserted: ${res.upsertedCount}, photos updated: ${res.modifiedCount})`
      );
    }
  }
}

async function seedPages() {
  const count = await Page.countDocuments();
  if (count > 0) return;

  const starterPages = [
    {
      slug: 'about',
      title: 'About CAR-HUB',
      subtitle: 'Curated Hypercars, Supercars & Bespoke Luxury Machines',
      content:
        'CAR-HUB connects discerning collectors and motorsport enthusiasts with the world’s rarest hypercars, limited-edition track weapons, and bespoke luxury tourers. Every vehicle undergoes a 200-point provenance inspection before entering our showroom.',
      isPublished: true,
      updatedBy: getAdminEmail()
    },
    {
      slug: 'promotions',
      title: 'Exclusive Seasonal Privileges',
      subtitle: 'Complimentary Enclosed Global Delivery & Concierge Track Day',
      content:
        'Acquire any 2024–2025 New Arrival this season and receive complimentary climate-controlled enclosed transport, ceramic paint protection, and VIP invitations to CAR-HUB private circuit sessions.',
      isPublished: true,
      updatedBy: getAdminEmail()
    },
    {
      slug: 'contact',
      title: 'Private Concierge & Showrooms',
      subtitle: 'Direct Client Advisory — 24/7 Acquisition Desk',
      content:
        'Reach our dedicated vehicle acquisition advisors at concierge@carhub.com or schedule a private viewing at our Beverly Hills, Monaco, or Tokyo galleries.',
      isPublished: true,
      updatedBy: getAdminEmail()
    }
  ];

  await Page.insertMany(starterPages);
  console.log('Seeded 3 starter storefront CMS pages.');
}

async function seedSampleOrders() {
  const count = await Order.countDocuments();
  if (count > 0) return;

  const samplePool = [
    { carId: 'porsche-911-gt3-rs-2024', carName: 'Porsche 911 GT3 RS', brand: 'Porsche', model: '911 GT3 RS', year: 2024, price: 241300 },
    { carId: 'lamborghini-revuelto-2024', carName: 'Lamborghini Revuelto', brand: 'Lamborghini', model: 'Revuelto', year: 2024, price: 608358 },
    { carId: 'ferrari-sf90-stradale-2023', carName: 'Ferrari SF90 Stradale', brand: 'Ferrari', model: 'SF90 Stradale', year: 2023, price: 528764 },
    { carId: 'bugatti-chiron-ss-2022', carName: 'Bugatti Chiron Super Sport', brand: 'Bugatti', model: 'Chiron Super Sport', year: 2022, price: 3900000 },
    { carId: 'mclaren-750s-2024', carName: 'McLaren 750S', brand: 'McLaren', model: '750S', year: 2024, price: 324000 },
    { carId: 'ferrari-296-gtb-2024', carName: 'Ferrari 296 GTB', brand: 'Ferrari', model: '296 GTB', year: 2024, price: 342205 },
    { carId: 'aston-martin-vantage-2025', carName: 'Aston-Martin Vantage', brand: 'Aston-Martin', model: 'Vantage', year: 2025, price: 194500 },
    { carId: 'rolls-royse-spectre-2024', carName: 'Rolls-Royse Spectre', brand: 'Rolls-Royse', model: 'Spectre', year: 2024, price: 422750 },
    { carId: 'koenigsegg-jesko-absolut-2024', carName: 'Koenigsegg Jesko Absolut', brand: 'Koenigsegg', model: 'Jesko Absolut', year: 2024, price: 3400000 },
    { carId: 'bmw-m4-csl-2023', carName: 'BMW M4 CSL', brand: 'BMW', model: 'M4 CSL', year: 2023, price: 140895 },
    { carId: 'audi-r8-v10-2023', carName: 'AUDI R8 V10 Performance', brand: 'AUDI', model: 'R8 V10 Performance', year: 2023, price: 209700 },
    { carId: 'nissan-gtr-nismo-2024', carName: 'Nissan GT-R NISMO', brand: 'Nissan', model: 'GT-R NISMO', year: 2024, price: 221090 }
  ];

  const customers = [
    { name: 'Alex Mercer', email: 'member@carhub.com', userId: 'usr-member-001' },
    { name: 'Elena Vance', email: 'elena.vance@apex.io', userId: 'usr-sample-002' },
    { name: 'Marcus Sterling', email: 'm.sterling@monaco.mc', userId: 'usr-sample-003' },
    { name: 'Sophia Chen', email: 'sophia.chen@velocity.co', userId: 'usr-sample-004' },
    { name: 'Liam Brooks', email: 'liam.brooks@gtclub.org', userId: 'usr-sample-005' }
  ];

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed

  // Monday of current week
  const dayOfWeek = (now.getDay() + 6) % 7; // 0=Mon..6=Sun
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 12, 0, 0);

  const ordersToInsert = [];

  function pushOrder(dateObj, carIndices, custIdx, status = 'completed', card = 'Visa Card •••• 4242') {
    const cust = customers[custIdx % customers.length];
    const items = carIndices.map((idx) => ({ ...samplePool[idx % samplePool.length], quantity: 1 }));
    const totalAmount = items.reduce((s, it) => s + it.price * it.quantity, 0);
    ordersToInsert.push({
      orderId: `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: cust.userId,
      customerEmail: cust.email,
      customerName: cust.name,
      items,
      totalAmount,
      paymentMethod: card,
      status,
      createdAt: dateObj,
      updatedAt: dateObj
    });
  }

  // 1. Current week (Mon–Sun) so Weekly Performance chart has clear activity & peak day
  const weekOffsets = [
    { offset: 0, cars: [0], status: 'completed' }, // Mon
    { offset: 1, cars: [1, 9], status: 'completed' }, // Tue
    { offset: 2, cars: [0, 4], status: 'completed' }, // Wed
    { offset: 3, cars: [2], status: 'pending' }, // Thu
    { offset: 4, cars: [3, 0], status: 'completed' }, // Fri (peak day)
    { offset: 5, cars: [5, 7], status: 'completed' }, // Sat
    { offset: 6, cars: [10], status: 'completed' } // Sun
  ];
  weekOffsets.forEach((entry, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + entry.offset);
    pushOrder(d, entry.cars, idx, entry.status);
  });

  // 2. Across Weeks 1–4 of the current month so Monthly Performance chart shines
  const monthDays = [
    { day: 2, cars: [0, 11], status: 'completed' }, // Week 1
    { day: 5, cars: [2], status: 'completed' }, // Week 1
    { day: 9, cars: [1], status: 'completed' }, // Week 2
    { day: 12, cars: [8, 0], status: 'completed' }, // Week 2 (strong week)
    { day: 16, cars: [4, 6], status: 'completed' }, // Week 3
    { day: 19, cars: [7], status: 'pending' }, // Week 3
    { day: 23, cars: [5], status: 'completed' }, // Week 4
    { day: 25, cars: [10, 9], status: 'cancelled' } // Week 4 (cancelled sample)
  ];
  monthDays.forEach((entry, idx) => {
    const d = new Date(currentYear, currentMonth, entry.day, 14, 30, 0);
    pushOrder(d, entry.cars, idx + 1, entry.status, 'Mastercard •••• 8819');
  });

  // 3. Across all 12 months of the current year (Jan–Dec) for Yearly Performance chart
  for (let m = 0; m < 12; m++) {
    if (m === currentMonth) continue;
    const d1 = new Date(currentYear, m, 8, 11, 0, 0);
    const d2 = new Date(currentYear, m, 19, 16, 0, 0);
    pushOrder(d1, [m % samplePool.length], m, 'completed');
    if (m === 4 || m === 7 || m === 10) {
      // Extra flagship sales in May, August, November
      pushOrder(d2, [0, (m + 3) % samplePool.length], m + 2, 'completed', 'American Express •••• 1004');
    } else {
      pushOrder(d2, [(m + 1) % samplePool.length], m + 1, 'completed');
    }
  }

  // 4. A few prior-year orders so switching the Year filter shows historical data too
  for (let m = 1; m <= 10; m += 3) {
    const d = new Date(currentYear - 1, m, 15, 13, 0, 0);
    pushOrder(d, [m % samplePool.length, 0], m, 'completed');
  }

  await Order.insertMany(ordersToInsert);
  console.log(`Seeded ${ordersToInsert.length} sample orders for analytics dashboard.`);
}

async function seedDatabase() {
  try {
    await User.syncIndexes();
  } catch (err) {
    console.warn('User index sync note:', err.message);
  }
  await seedAdminUser();
  await seedSampleCustomer();
  await seedCars();
  await seedPages();
  await seedSampleOrders();
}

module.exports = { seedDatabase, isBcryptHash };
