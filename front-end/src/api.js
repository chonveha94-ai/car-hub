import { staticBackend } from './staticBackend';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const FORCE_STATIC =
  import.meta.env.VITE_STATIC_MODE === 'true' ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io'));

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
    if (staticFallbackFn) return staticFallbackFn();
    throw new Error('Cannot reach CAR-HUB back-end server. Make sure back-end is running on port 5000.');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // If no backend is present (HTML 404 or proxy 500/502/504 without JSON), fall back cleanly if allowed
    if (!data && (res.status === 404 || res.status >= 500) && staticFallbackFn) {
      return staticFallbackFn();
    }
    throw new Error((data && data.error) || 'Request failed');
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
  }
};
