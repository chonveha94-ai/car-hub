import { CARS_FALLBACK, BRANDS_FALLBACK } from './data/carsFallback';

const KEYS = {
  users: 'carhub_static_users_v1',
  customCars: 'carhub_static_custom_cars_v1',
  orders: 'carhub_static_orders_v1',
  sessionUser: 'carhub_static_session_user_v1'
};

const DEFAULT_MEMBER = {
  id: 'usr-member-001',
  firstName: 'Alex',
  lastName: 'Mercer',
  email: 'member@carhub.com',
  phone: '+15550109988',
  address: '742 Apex Boulevard, Beverly Hills, CA 90210',
  password: 'Password123!'
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function getUsers() {
  const users = readJson(KEYS.users, null);
  if (!Array.isArray(users) || users.length === 0) {
    writeJson(KEYS.users, [DEFAULT_MEMBER]);
    return [DEFAULT_MEMBER];
  }
  return users;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

function normalize(str) {
  return String(str || '').toLowerCase().replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function parsePriceQuery(rawQuery) {
  const cleaned = String(rawQuery || '').trim();
  if (!cleaned) return null;
  const hasDollar = /[$<>]/.test(cleaned);
  const numericOnly = cleaned.replace(/[$,\s<>]/g, '');
  if (!/^\d+(\.\d+)?$/.test(numericOnly)) return null;
  const value = Number(numericOnly);
  if (!Number.isFinite(value) || value <= 0) return null;
  if (!hasDollar && value >= 1900 && value <= 2100) return null;
  return value;
}

function tokenMatchesWord(token, word) {
  if (!token || !word) return false;
  if (word.includes(token) || word.startsWith(token)) return true;
  if (token.length >= 4) {
    const maxDist = token.length >= 7 ? 2 : 1;
    if (levenshtein(token, word) <= maxDist) return true;
    if (word.length >= token.length && levenshtein(token, word.slice(0, token.length)) <= 1) {
      return true;
    }
  }
  return false;
}

function filterCarsLocal(cars, { brand = 'All', q = '' } = {}) {
  let list = cars;
  if (brand && normalize(brand) !== 'all') {
    const target = normalize(brand);
    list = list.filter((c) => normalize(c.brand) === target);
  }
  const query = String(q || '').trim();
  if (!query) return list;

  const maxPrice = parsePriceQuery(query);
  if (maxPrice !== null) {
    return list.filter((c) => c.price <= maxPrice);
  }

  const nq = normalize(query);
  const tokens = nq.split(' ').filter(Boolean);
  return list.filter((car) => {
    const full = normalize(`${car.brand} ${car.model} ${car.year}`);
    if (full.includes(nq)) return true;
    const words = full.split(' ').filter(Boolean);
    return tokens.every((t) => words.some((w) => tokenMatchesWord(t, w)));
  });
}

export const staticBackend = {
  async register(payload) {
    const {
      firstName = '',
      lastName = '',
      email = '',
      password = '',
      confirmPassword = '',
      phone = '',
      address = ''
    } = payload || {};

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !phone.trim() || !address.trim()) {
      throw new Error('All registration fields are required.');
    }
    if (password.length < 4) {
      throw new Error('Password must be at least 4 characters.');
    }
    if (password !== confirmPassword) {
      throw new Error('Confirm Password does not match Password.');
    }

    const users = getUsers();
    const normEmail = email.trim().toLowerCase();
    const normPhone = phone.trim().replace(/\s+/g, '');
    if (users.some((u) => u.email.toLowerCase() === normEmail || u.phone.replace(/\s+/g, '') === normPhone)) {
      throw new Error('An account with this email or phone number already exists.');
    }

    const newUser = {
      id: `usr-${Math.random().toString(36).slice(2, 10)}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normEmail,
      phone: normPhone,
      address: address.trim(),
      password
    };
    writeJson(KEYS.users, [...users, newUser]);
    return { message: 'Account created successfully. Please sign in.', user: sanitizeUser(newUser) };
  },

  async login(identifier, password) {
    const cleanEmail = String(identifier || '').trim().toLowerCase();
    const cleanPhone = String(identifier || '').trim().replace(/\s+/g, '');
    const users = getUsers();
    const found = users.find(
      (u) => (u.email.toLowerCase() === cleanEmail || u.phone.replace(/\s+/g, '') === cleanPhone) && u.password === password
    );
    if (!found) {
      throw new Error('Invalid Phone/Email or Password.');
    }
    const token = `static-${found.id}`;
    localStorage.setItem(KEYS.sessionUser, found.id);
    return { token, user: sanitizeUser(found) };
  },

  async me() {
    const userId = localStorage.getItem(KEYS.sessionUser);
    const users = getUsers();
    const found = users.find((u) => u.id === userId);
    if (!found) throw new Error('Unauthorized');
    return { user: sanitizeUser(found) };
  },

  async verifyPassword(password) {
    const userId = localStorage.getItem(KEYS.sessionUser);
    const found = getUsers().find((u) => u.id === userId);
    if (!found) throw new Error('Unauthorized');
    const matches = found.password === password;
    return {
      verified: matches,
      message: matches
        ? 'Password verified. Your account security is active.'
        : 'Password does not match your current account password.'
    };
  },

  async logout() {
    localStorage.removeItem(KEYS.sessionUser);
    return { message: 'Logged out successfully.' };
  },

  async getBrands() {
    return { brands: BRANDS_FALLBACK };
  },

  async getCars({ brand = 'All', q = '' } = {}) {
    const customCars = readJson(KEYS.customCars, []);
    const all = [...customCars, ...CARS_FALLBACK];
    const filtered = filterCarsLocal(all, { brand, q });
    return { total: filtered.length, brand, query: q, cars: filtered };
  },

  async createCar(payload) {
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
      description = '',
      sellerName = 'Private Seller'
    } = payload || {};

    const numPrice = Number(price);
    const numYear = Number(year);
    if (!brand.trim() || !model.trim() || !Number.isFinite(numPrice) || numPrice <= 0 || !topSpeed.trim() || !horsepower.trim()) {
      throw new Error('Brand, Model, Price, Top Speed, and Horsepower are required.');
    }

    const cleanImage = String(image || '').trim();
    const newCar = {
      id: `listing-${Math.random().toString(36).slice(2, 10)}`,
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
      image: cleanImage,
      images: cleanImage ? [cleanImage] : [],
      description: description.trim() || `${brand.trim()} ${model.trim()} listed by ${sellerName} on CAR-HUB.`,
      isCustomListing: true
    };

    const customCars = readJson(KEYS.customCars, []);
    writeJson(KEYS.customCars, [newCar, ...customCars]);
    return { message: 'Vehicle listed successfully!', car: newCar };
  },

  async createOrder(payload) {
    const { items = [], payment = {} } = payload || {};
    const { cardType = '', cardholderName = '', cardNumber = '', expiry = '', cvv = '' } = payment;
    const digits = String(cardNumber).replace(/\D/g, '');
    if (!cardType || !cardholderName.trim() || digits.length < 12 || !expiry.trim() || String(cvv).trim().length < 3) {
      throw new Error('Please complete all credit card payment fields.');
    }

    const customCars = readJson(KEYS.customCars, []);
    const all = [...customCars, ...CARS_FALLBACK];
    const verifiedItems = items.map((i) => all.find((c) => c.id === i.id)).filter(Boolean);
    if (verifiedItems.length === 0) {
      throw new Error('No valid vehicles found in order.');
    }

    const total = verifiedItems.reduce((sum, c) => sum + c.price, 0);
    const order = {
      orderId: `ORD-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
      customerName: cardholderName.trim(),
      items: verifiedItems.map((c) => ({
        id: c.id,
        brand: c.brand,
        model: c.model,
        year: c.year,
        price: c.price
      })),
      total,
      paymentMethod: `${cardType} •••• ${digits.slice(-4)}`,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    const orders = readJson(KEYS.orders, []);
    writeJson(KEYS.orders, [order, ...orders]);
    return { message: 'Payment successful! Your CAR-HUB order is confirmed.', order };
  }
};
