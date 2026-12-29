/**
 * CAR-HUB Front-End API Configuration
 *
 * Once your backend is deployed on Render, paste your live Render API URL below
 * (ending with `/api`), for example:
 *   export const RENDER_API_URL = 'https://car-hub-api.onrender.com/api';
 *
 * Or set `VITE_API_URL` in `front-end/.env` or GitHub Actions Repository Variables.
 */
export const RENDER_API_URL = '';

const rawUrl = (import.meta.env.VITE_API_URL || RENDER_API_URL || '/api').trim();

// Normalize trailing slash
export const API_URL = rawUrl.length > 1 ? rawUrl.replace(/\/+$/, '') : rawUrl;

export const HAS_REMOTE_API = /^https?:\/\//i.test(API_URL);
