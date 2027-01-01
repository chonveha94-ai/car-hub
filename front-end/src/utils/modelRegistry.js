const BASE_URL = import.meta.env.BASE_URL || '/';

/**
 * Exact `.glb` model slugs currently bundled in `front-end/public/models/`.
 * Add new slugs here as you upload additional per-car `.glb` files so the UI
 * can highlight 3D-ready vehicles without ever substituting another car's model.
 */
export const AVAILABLE_3D_MODEL_SLUGS = new Set(['458-speciale']);

export function getModelSlug(car) {
  if (!car) return '';
  return String(car.model || car.id || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getCarModelPaths(car) {
  const modelSlug = getModelSlug(car);
  const paths = [];
  if (car?.modelUrl) paths.push(car.modelUrl);
  if (modelSlug) paths.push(`${BASE_URL}models/${modelSlug}.glb`);
  if (car?.id && car.id !== modelSlug) paths.push(`${BASE_URL}models/${car.id}.glb`);
  return {
    modelSlug,
    primaryPath: modelSlug ? `${BASE_URL}models/${modelSlug}.glb` : '',
    candidates: paths
  };
}

export function hasBundled3DModel(car) {
  if (!car) return false;
  if (car.modelUrl) return true;
  const slug = getModelSlug(car);
  return AVAILABLE_3D_MODEL_SLUGS.has(slug) || AVAILABLE_3D_MODEL_SLUGS.has(car.id);
}
