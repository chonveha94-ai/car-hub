/**
 * Cross-platform IndexedDB storage for CAR-HUB custom image/video backgrounds.
 * Handles large .jpg/.png/.webp/.mp4/.webm/.mov blobs cleanly without hitting
 * localStorage's ~5MB quota, and safely degrades to session-only object URLs if
 * browser storage quota is exceeded or IndexedDB is disabled.
 */

const DB_NAME = 'carhub_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'backgrounds';
const RECORD_KEY = 'active_bg';

const VIDEO_EXTS = ['.mp4', '.webm', '.mov', '.m4v', '.ogv'];
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.bmp'];

export function detectMediaType(file) {
  if (!file) return null;
  const mime = String(file.type || '').toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';

  const name = String(file.name || '').toLowerCase();
  if (VIDEO_EXTS.some((ext) => name.endsWith(ext))) return 'video';
  if (IMAGE_EXTS.some((ext) => name.endsWith(ext))) return 'image';
  return null;
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveCustomBackground(file) {
  const mediaType = detectMediaType(file);
  if (!mediaType) {
    throw new Error('Unsupported file format. Please choose an image (.jpg, .png, .webp) or video (.mp4, .webm, .mov).');
  }

  const record = {
    blob: file,
    mediaType,
    mimeType: file.type || (mediaType === 'video' ? 'video/mp4' : 'image/jpeg'),
    fileName: file.name || `custom-${mediaType}`,
    size: file.size || 0,
    updatedAt: Date.now()
  };

  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    });
    db.close();
    return {
      persisted: true,
      mediaType,
      fileName: record.fileName,
      size: record.size
    };
  } catch {
    return {
      persisted: false,
      mediaType,
      fileName: record.fileName,
      size: record.size,
      warning: 'Applied for this session. The file was too large for browser offline storage.'
    };
  }
}

export async function loadCustomBackground() {
  try {
    const db = await openDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (!record || !record.blob) return null;
    const url = URL.createObjectURL(record.blob);
    return {
      url,
      mediaType: record.mediaType || 'image',
      fileName: record.fileName || 'Custom Background',
      size: record.size || 0
    };
  } catch {
    return null;
  }
}

export async function clearCustomBackground() {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore storage errors on clear
  }
}
