import { staticBackend } from './staticBackend';
import { API_URL, HAS_REMOTE_API } from './config';

const API_BASE = API_URL;
const ALLOW_STATIC_FALLBACK = !HAS_REMOTE_API;
const FORCE_STATIC =
  ALLOW_STATIC_FALLBACK &&
  (import.meta.env.VITE_STATIC_MODE === 'true' ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')));

async function request(path, options = {}, staticFallbackFn = null) {
  if (FORCE_STATIC && staticFallbackFn) {
    return staticFallbackFn();
  }

  const token = localStorage.getItem('carhub_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });
  } catch {
    if (ALLOW_STATIC_FALLBACK && staticFallbackFn) return staticFallbackFn();
    throw new Error(
      HAS_REMOTE_API
        ? 'Unable to reach CAR-HUB live server (Render free tier may be waking up — please wait a few seconds and try again).'
        : 'Cannot reach CAR-HUB back-end server. Make sure back-end is running on port 5000.'
    );
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (ALLOW_STATIC_FALLBACK && !data && (res.status === 404 || res.status >= 500) && staticFallbackFn) {
      return staticFallbackFn();
    }
    const err = new Error(
      (data && data.error) ||
        (HAS_REMOTE_API && res.status >= 502
          ? 'CAR-HUB server is waking up on Render. Please try again in a few seconds.'
          : 'Request failed')
    );
    err.status = res.status;
    throw err;
  }
  return data || {};
}

export const api = {
  register(payload) {
    return request(
      '/auth/register',
      { method: 'POST', body: JSON.stringify(payload) },
      () => staticBackend.register(payload)
    );
  },
  login(identifier, password) {
    return request(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ identifier, password }) },
      () => staticBackend.login(identifier, password)
    );
  },
  googleLogin(credential) {
    return request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential })
    });
  },
  me() {
    return request('/auth/me', {}, () => staticBackend.me());
  },
  verifyPassword(password) {
    return request(
      '/auth/verify-password',
      { method: 'POST', body: JSON.stringify({ password }) },
      () => staticBackend.verifyPassword(password)
    );
  },
  logout() {
    return request('/auth/logout', { method: 'POST' }, () => staticBackend.logout());
  },
  getBrands() {
    return request('/brands', {}, () => staticBackend.getBrands());
  },
  getCars({ brand = 'All', q = '' } = {}) {
    const params = new URLSearchParams();
    if (brand) params.set('brand', brand);
    if (q) params.set('q', q);
    return request(`/cars?${params.toString()}`, {}, () => staticBackend.getCars({ brand, q }));
  },
  createCar(payload) {
    return request(
      '/cars',
      { method: 'POST', body: JSON.stringify(payload) },
      () => staticBackend.createCar(payload)
    );
  },
  createOrder(payload) {
    return request(
      '/orders',
      { method: 'POST', body: JSON.stringify(payload) },
      () => staticBackend.createOrder(payload)
    );
  },
  getPages() {
    return request('/pages', {}, async () => ({ pages: [] }));
  },

  // Protected Admin Back-end APIs (/api/admin/*)
  admin: {
    getAnalytics({ year, month, weekStart } = {}) {
      const params = new URLSearchParams();
      if (year) params.set('year', String(year));
      if (month) params.set('month', String(month));
      if (weekStart) params.set('weekStart', weekStart);
      return request(`/admin/analytics?${params.toString()}`);
    },
    getCars() {
      return request('/admin/cars');
    },
    createCar(payload) {
      return request('/admin/cars', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    updateCar(id, payload) {
      return request(`/admin/cars/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    deleteCar(id) {
      return request(`/admin/cars/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    },
    getOrders(status = '') {
      const q = status ? `?status=${encodeURIComponent(status)}` : '';
      return request(`/admin/orders${q}`);
    },
    updateOrderStatus(orderId, status) {
      return request(`/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
    },
    getPages() {
      return request('/admin/pages');
    },
    createPage(payload) {
      return request('/admin/pages', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    updatePage(id, payload) {
      return request(`/admin/pages/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    deletePage(id) {
      return request(`/admin/pages/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    }
  }
};
