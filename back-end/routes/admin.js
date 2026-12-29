const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Car = require('../models/Car');
const Order = require('../models/Order');
const Page = require('../models/Page');
const { BRANDS } = require('../data/cars');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Protect ALL /api/admin/* endpoints with JWT auth + Admin role check (403 for non-admins)
router.use(requireAuth, requireAdmin);

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getMondayOfDate(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = (d.getDay() + 6) % 7; // 0=Mon..6=Sun
  d.setDate(d.getDate() - day);
  return d;
}

/**
 * GET /api/admin/analytics
 * Query params:
 *   - year (e.g. 2026)
 *   - month (1..12)
 *   - weekStart (YYYY-MM-DD, normalized to that week's Monday)
 */
router.get('/analytics', async (req, res) => {
  try {
    const now = new Date();
    const selectedYear = Number(req.query.year) || now.getFullYear();
    const selectedMonth = Number(req.query.month) || now.getMonth() + 1; // 1..12

    let weekStartDate;
    if (req.query.weekStart && !Number.isNaN(Date.parse(req.query.weekStart))) {
      weekStartDate = getMondayOfDate(new Date(`${req.query.weekStart}T00:00:00`));
    } else {
      weekStartDate = getMondayOfDate(now);
    }
    const weekEndDate = new Date(weekStartDate);
    weekEndDate.setDate(weekStartDate.getDate() + 7);

    const monthStart = new Date(selectedYear, selectedMonth - 1, 1, 0, 0, 0, 0);
    const monthEnd = new Date(selectedYear, selectedMonth, 1, 0, 0, 0, 0);
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const totalWeeksInMonth = Math.ceil(daysInMonth / 7);

    const yearStart = new Date(selectedYear, 0, 1, 0, 0, 0, 0);
    const yearEnd = new Date(selectedYear + 1, 0, 1, 0, 0, 0, 0);

    // Exclude cancelled orders from sales revenue/units aggregations
    const validStatusMatch = { status: { $ne: 'cancelled' } };

    // 1. Overall KPIs + Top-Selling Cars (all-time valid orders)
    const [kpiAgg, topCarsAgg, weeklyAgg, monthlyAgg, yearlyAgg, availableYearsAgg] = await Promise.all([
      Order.aggregate([
        { $match: validStatusMatch },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            totalOrders: { $sum: 1 },
            totalCarsSold: {
              $sum: {
                $reduce: {
                  input: '$items',
                  initialValue: 0,
                  in: { $add: ['$$value', { $ifNull: ['$$this.quantity', 1] }] }
                }
              }
            }
          }
        }
      ]),

      // Best-Selling Cars ranked by units sold & total revenue
      Order.aggregate([
        { $match: validStatusMatch },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.carId',
            carName: { $first: '$items.carName' },
            brand: { $first: '$items.brand' },
            unitsSold: { $sum: { $ifNull: ['$items.quantity', 1] } },
            totalRevenue: {
              $sum: { $multiply: ['$items.price', { $ifNull: ['$items.quantity', 1] }] }
            }
          }
        },
        { $sort: { unitsSold: -1, totalRevenue: -1 } },
        { $limit: 10 }
      ]),

      // Weekly Performance (Mon–Sun) using $dayOfWeek (MongoDB: 1=Sun, 2=Mon..7=Sat)
      Order.aggregate([
        {
          $match: {
            ...validStatusMatch,
            createdAt: { $gte: weekStartDate, $lt: weekEndDate }
          }
        },
        {
          $group: {
            _id: { $dayOfWeek: '$createdAt' },
            sales: { $sum: '$totalAmount' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // Monthly Performance (Week 1..Week 5) using $dayOfMonth
      Order.aggregate([
        {
          $match: {
            ...validStatusMatch,
            createdAt: { $gte: monthStart, $lt: monthEnd }
          }
        },
        {
          $group: {
            _id: { $ceil: { $divide: [{ $dayOfMonth: '$createdAt' }, 7] } },
            sales: { $sum: '$totalAmount' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // Yearly Performance (Jan–Dec) using $month & $year
      Order.aggregate([
        {
          $match: {
            ...validStatusMatch,
            createdAt: { $gte: yearStart, $lt: yearEnd }
          }
        },
        {
          $group: {
            _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
            sales: { $sum: '$totalAmount' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { '_id.month': 1 } }
      ]),

      // Distinct years present in orders for dropdown
      Order.aggregate([
        { $group: { _id: { $year: '$createdAt' } } },
        { $sort: { _id: -1 } }
      ])
    ]);

    const kpiRaw = kpiAgg[0] || { totalRevenue: 0, totalOrders: 0, totalCarsSold: 0 };
    const topCars = topCarsAgg.map((c) => ({
      carId: c._id,
      carName: c.carName,
      brand: c.brand,
      unitsSold: c.unitsSold,
      totalRevenue: c.totalRevenue
    }));

    // Map MongoDB $dayOfWeek (2=Mon..7=Sat, 1=Sun) into ordered Mon..Sun array
    const mongoDowToIndex = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 1: 6 };
    const weeklyData = DAY_LABELS.map((day) => ({ day, sales: 0, orders: 0, isBest: false }));
    for (const row of weeklyAgg) {
      const idx = mongoDowToIndex[row._id];
      if (idx !== undefined) {
        weeklyData[idx].sales = row.sales;
        weeklyData[idx].orders = row.orders;
      }
    }
    const maxWeekSales = Math.max(...weeklyData.map((d) => d.sales), 0);
    let bestDay = null;
    if (maxWeekSales > 0) {
      for (const d of weeklyData) {
        if (d.sales === maxWeekSales) {
          d.isBest = true;
          if (!bestDay) bestDay = d;
        }
      }
    }

    // Map Week 1..totalWeeksInMonth
    const monthlyMap = new Map(monthlyAgg.map((r) => [r._id, r]));
    const monthlyData = Array.from({ length: totalWeeksInMonth }, (_, i) => {
      const wk = i + 1;
      const found = monthlyMap.get(wk);
      return {
        week: `Week ${wk}`,
        weekNumber: wk,
        sales: found ? found.sales : 0,
        orders: found ? found.orders : 0,
        isBest: false
      };
    });
    const maxMonthWeekSales = Math.max(...monthlyData.map((w) => w.sales), 0);
    let bestWeek = null;
    if (maxMonthWeekSales > 0) {
      for (const w of monthlyData) {
        if (w.sales === maxMonthWeekSales) {
          w.isBest = true;
          if (!bestWeek) bestWeek = w;
        }
      }
    }

    // Map Jan..Dec
    const yearlyMap = new Map(yearlyAgg.map((r) => [r._id.month, r]));
    const yearlyData = MONTH_LABELS.map((label, idx) => {
      const mNum = idx + 1;
      const found = yearlyMap.get(mNum);
      return {
        month: label,
        monthNumber: mNum,
        sales: found ? found.sales : 0,
        orders: found ? found.orders : 0,
        isBest: false
      };
    });
    const maxYearMonthSales = Math.max(...yearlyData.map((m) => m.sales), 0);
    let bestMonth = null;
    if (maxYearMonthSales > 0) {
      for (const m of yearlyData) {
        if (m.sales === maxYearMonthSales) {
          m.isBest = true;
          if (!bestMonth) bestMonth = m;
        }
      }
    }

    const yearsSet = new Set([now.getFullYear(), selectedYear, ...availableYearsAgg.map((y) => y._id).filter(Boolean)]);
    const availableYears = [...yearsSet].sort((a, b) => b - a);

    return res.json({
      filters: {
        year: selectedYear,
        month: selectedMonth,
        weekStart: weekStartDate.toISOString().slice(0, 10),
        availableYears
      },
      kpis: {
        totalRevenue: kpiRaw.totalRevenue,
        totalOrders: kpiRaw.totalOrders,
        totalCarsSold: kpiRaw.totalCarsSold,
        topSellingCar: topCars[0] || null
      },
      topCars,
      weekly: { data: weeklyData, bestDay },
      monthly: { data: monthlyData, bestWeek },
      yearly: { data: yearlyData, bestMonth }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to compute analytics.', details: err.message });
  }
});

// ========================
// MANAGE CARS CRUD
// ========================
router.get('/cars', async (req, res) => {
  try {
    const cars = await Car.find().sort({ createdAt: -1 }).lean();
    res.json({ total: cars.length, brands: BRANDS.filter((b) => b !== 'All'), cars });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cars.', details: err.message });
  }
});

router.post('/cars', async (req, res) => {
  try {
    const body = req.body || {};
    const numPrice = Number(body.price);
    const numYear = Number(body.year) || 2025;
    if (!body.brand?.trim() || !body.model?.trim() || !Number.isFinite(numPrice) || numPrice <= 0) {
      return res.status(400).json({ error: 'Brand, Model, and valid Price are required.' });
    }

    const cleanImage = String(body.image || '').trim();
    const gallery = Array.isArray(body.images) && body.images.length > 0
      ? body.images.filter(Boolean)
      : cleanImage ? [cleanImage] : [];

    const created = await Car.create({
      id: `car-${crypto.randomUUID().slice(0, 8)}`,
      brand: body.brand.trim(),
      model: body.model.trim(),
      year: numYear,
      price: numPrice,
      topSpeed: String(body.topSpeed || '320 km/h').trim(),
      horsepower: String(body.horsepower || '650 hp').trim(),
      engine: String(body.engine || 'Twin-Turbo V8').trim(),
      acceleration: String(body.acceleration || '0-100 km/h in 3.0s').trim(),
      transmission: String(body.transmission || '8-Speed Dual-Clutch').trim(),
      drivetrain: String(body.drivetrain || 'AWD').trim(),
      weight: String(body.weight || '1,550 kg').trim(),
      mileage: String(body.mileage || '0 km (New)').trim(),
      category: String(body.category || 'Supercar').trim(),
      origin: String(body.origin || 'Europe').trim(),
      production: String(body.production || 'Series Production').trim(),
      condition: String(body.condition || 'New Arrival').trim(),
      isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : numYear >= 2024,
      image: cleanImage || gallery[0] || '',
      images: gallery,
      description: String(body.description || '').trim(),
      isCustomListing: true
    });

    res.status(201).json({ message: 'Car added to MongoDB.', car: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create car.', details: err.message });
  }
});

router.put('/cars/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const filter = mongoose.Types.ObjectId.isValid(id) ? { $or: [{ id }, { _id: id }] } : { id };

    const update = {};
    const stringFields = [
      'brand', 'model', 'topSpeed', 'horsepower', 'engine', 'acceleration',
      'transmission', 'drivetrain', 'weight', 'mileage', 'category',
      'origin', 'production', 'condition', 'description', 'image'
    ];
    for (const f of stringFields) {
      if (body[f] !== undefined) update[f] = String(body[f]).trim();
    }
    if (body.year !== undefined) update.year = Number(body.year);
    if (body.price !== undefined) update.price = Number(body.price);
    if (body.isNewArrival !== undefined) update.isNewArrival = Boolean(body.isNewArrival);
    if (Array.isArray(body.images)) {
      update.images = body.images.filter(Boolean);
    } else if (update.image) {
      update.images = [update.image];
    }

    const updated = await Car.findOneAndUpdate(filter, { $set: update }, { returnDocument: 'after' });
    if (!updated) return res.status(404).json({ error: 'Car not found.' });
    res.json({ message: 'Car updated successfully.', car: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update car.', details: err.message });
  }
});

router.delete('/cars/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id) ? { $or: [{ id }, { _id: id }] } : { id };
    const deleted = await Car.findOneAndDelete(filter);
    if (!deleted) return res.status(404).json({ error: 'Car not found.' });
    res.json({ message: 'Car deleted successfully.', id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete car.', details: err.message });
  }
});

// ========================
// MANAGE ORDERS
// ========================
router.get('/orders', async (req, res) => {
  try {
    const { status } = req.query;
    const query = status && ['pending', 'completed', 'cancelled'].includes(status) ? { status } : {};
    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    res.json({ total: orders.length, orders });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders.', details: err.message });
  }
});

router.patch('/orders/:orderId/status', async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!['pending', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use pending, completed, or cancelled.' });
    }
    const updated = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(404).json({ error: 'Order not found.' });
    res.json({ message: 'Order status updated.', order: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status.', details: err.message });
  }
});

// ========================
// PAGES / CONTENT MANAGEMENT
// ========================
router.get('/pages', async (req, res) => {
  try {
    const pages = await Page.find().sort({ updatedAt: -1 }).lean();
    res.json({ total: pages.length, pages });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pages.', details: err.message });
  }
});

router.post('/pages', async (req, res) => {
  try {
    const { title = '', slug = '', subtitle = '', content = '', isPublished = true } = req.body || {};
    if (!title.trim() || !content.trim()) {
      return res.status(400).json({ error: 'Title and Content are required.' });
    }
    const cleanSlug = (slug.trim() || title.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const exists = await Page.findOne({ slug: cleanSlug });
    if (exists) {
      return res.status(409).json({ error: `A page with slug "${cleanSlug}" already exists.` });
    }

    const page = await Page.create({
      slug: cleanSlug,
      title: title.trim(),
      subtitle: subtitle.trim(),
      content: content.trim(),
      isPublished: Boolean(isPublished),
      updatedBy: req.user.email
    });

    res.status(201).json({ message: 'Page created successfully.', page });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create page.', details: err.message });
  }
});

router.put('/pages/:id', async (req, res) => {
  try {
    const { title, slug, subtitle, content, isPublished } = req.body || {};
    const update = { updatedBy: req.user.email };
    if (title !== undefined) update.title = String(title).trim();
    if (subtitle !== undefined) update.subtitle = String(subtitle).trim();
    if (content !== undefined) update.content = String(content).trim();
    if (isPublished !== undefined) update.isPublished = Boolean(isPublished);
    if (slug !== undefined && String(slug).trim()) {
      update.slug = String(slug)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    const updated = await Page.findByIdAndUpdate(req.params.id, { $set: update }, { returnDocument: 'after' });
    if (!updated) return res.status(404).json({ error: 'Page not found.' });
    res.json({ message: 'Page updated successfully.', page: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update page.', details: err.message });
  }
});

router.delete('/pages/:id', async (req, res) => {
  try {
    const deleted = await Page.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Page not found.' });
    res.json({ message: 'Page deleted successfully.', id: deleted._id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete page.', details: err.message });
  }
});

module.exports = router;
