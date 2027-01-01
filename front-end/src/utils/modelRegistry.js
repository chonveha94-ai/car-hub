const BASE_URL = import.meta.env.BASE_URL || '/';

/**
 * Automatically populated by Vite from `front-end/public/models/*.glb`.
 * Whenever you drop a new `<model-slug>.glb` into `front-end/public/models/`
 * and rebuild, it is detected automatically with exact filename casing.
 */
/* global __AVAILABLE_GLB_FILES__ */
const RAW_GLB_FILES =
  typeof __AVAILABLE_GLB_FILES__ !== 'undefined' && Array.isArray(__AVAILABLE_GLB_FILES__)
    ? __AVAILABLE_GLB_FILES__
    : ['458-speciale.glb'];

// Map lowercase base slug -> exact filename in `public/models/`
const GLB_SLUG_TO_FILENAME = new Map(
  RAW_GLB_FILES.map((fileName) => [
    fileName.replace(/\.glb$/i, '').toLowerCase(),
    fileName
  ])
);

export const AVAILABLE_3D_MODEL_SLUGS = new Set(GLB_SLUG_TO_FILENAME.keys());

export function getModelSlug(car) {
  if (!car) return '';
  return String(car.model || car.id || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Returns the exact `${import.meta.env.BASE_URL}models/<file>.glb` URL if this
 * specific car has a matching `.glb` file in `front-end/public/models/` (or an
 * explicit `car.modelUrl`). Returns `null` if no matching 3D asset exists.
 */
export function getCarModelUrl(car) {
  if (!car) return null;
  if (car.modelUrl) return car.modelUrl;

  const modelSlug = getModelSlug(car);
  const idSlug = String(car.id || '').toLowerCase();

  const exactFile =
    GLB_SLUG_TO_FILENAME.get(modelSlug) ||
    GLB_SLUG_TO_FILENAME.get(idSlug) ||
    null;

  return exactFile ? `${BASE_URL}models/${exactFile}` : null;
}

export function getExpectedModelFilename(car) {
  const slug = getModelSlug(car);
  return slug ? `${slug}.glb` : '';
}

export function hasBundled3DModel(car) {
  return Boolean(getCarModelUrl(car));
}
