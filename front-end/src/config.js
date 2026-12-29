/**
 * CAR-HUB Front-End API Configuration
 *
 * Points GitHub Pages (and production builds) to the live Render back-end API.
 * Can still be overridden via `VITE_API_URL` in `front-end/.env` or GitHub Actions Variables.
 */
export const RENDER_API_URL = 'https://car-hub-api.onrender.com/api';

const rawUrl = (import.meta.env.VITE_API_URL || RENDER_API_URL || '/api').trim();

// Normalize trailing slash
export const API_URL = rawUrl.length > 1 ? rawUrl.replace(/\/+$/, '') : rawUrl;

export const HAS_REMOTE_API = /^https?:\/\//i.test(API_URL);
