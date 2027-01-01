import React, { useEffect, useState, useRef } from 'react';
import '@google/model-viewer';
import { Box, Images, RotateCw, Sparkles } from 'lucide-react';
import { CarImage } from './CarImage';

const BASE_URL = import.meta.env.BASE_URL || '/';
const DEMO_GLB_URL = `${BASE_URL}models/458-speciale.glb`;

export function getModelSlug(car) {
  if (!car) return '';
  return String(car.model || car.id || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function verifyGlbExists(url) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Vite dev server & SPA routers return 200 text/html for missing static files
    if (contentType.includes('text/html')) {
      return { ok: false, reason: 'Returned HTML (file not found in public/models/)' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err.message || 'Network error' };
  }
}

export default function Car3DViewer({ car, onSwitchToPhoto }) {
  const viewerRef = useRef(null);
  const [status, setStatus] = useState('checking'); // 'checking' | 'ready' | 'fallback'
  const [glbSrc, setGlbSrc] = useState('');
  const [isDemoModel, setIsDemoModel] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  const modelSlug = getModelSlug(car);
  const primaryModelUrl = `${BASE_URL}models/${modelSlug}.glb`;

  // Probe exact model URL using Vite BASE_URL (works on both localhost and /car-hub/ GitHub Pages)
  useEffect(() => {
    let cancelled = false;
    setStatus('checking');
    setGlbSrc('');
    setIsDemoModel(false);
    setModelLoaded(false);

    const candidates = [
      car?.modelUrl || null,
      modelSlug ? `${BASE_URL}models/${modelSlug}.glb` : null,
      car?.id ? `${BASE_URL}models/${car.id}.glb` : null
    ].filter(Boolean);

    (async () => {
      const failures = [];
      for (const candidate of candidates) {
        const result = await verifyGlbExists(candidate);
        if (cancelled) return;
        if (result.ok) {
          setGlbSrc(candidate);
          setStatus('ready');
          return;
        }
        failures.push(`${candidate} (${result.reason})`);
      }

      if (!cancelled) {
        console.error(
          `[CAR-HUB 3D Viewer] 3D model file not found for "${car?.brand} ${car?.model}". Checked: ${failures.join(', ')}`
        );
        setStatus('fallback');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [car?.id, car?.brand, car?.model, car?.modelUrl, modelSlug]);

  // Attach load & error listeners to <model-viewer>
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || status !== 'ready' || !glbSrc) return;

    function handleLoad() {
      setModelLoaded(true);
    }

    function handleError(event) {
      console.error(
        `[CAR-HUB 3D Viewer] Failed to decode/render 3D model at "${glbSrc}"`,
        event?.detail || event
      );
      setStatus('fallback');
    }

    el.addEventListener('load', handleLoad);
    el.addEventListener('error', handleError);
    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('error', handleError);
    };
  }, [status, glbSrc]);

  function handleLoadDemo3D() {
    setModelLoaded(false);
    setIsDemoModel(true);
    setGlbSrc(DEMO_GLB_URL);
    setStatus('ready');
  }

  if (status === 'checking') {
    return (
      <div className="viewer-3d-stage">
        <div className="viewer-3d-loading">
          <RotateCw size={24} className="spin" color="var(--gold)" />
          <span>Loading 3D Model...</span>
        </div>
      </div>
    );
  }

  if (status === 'fallback' || !glbSrc) {
    return (
      <div className="viewer-3d-fallback">
        <CarImage car={car} className="viewer-3d-fallback-img" />
        <div className="viewer-3d-fallback-overlay">
          <div className="viewer-3d-fallback-badge">
            <Box size={15} color="var(--gold)" />
            <span>
              3D model not available for this car — showing Photo View{' '}
              <code>{primaryModelUrl}</code>
            </span>
          </div>
          <div className="viewer-3d-fallback-actions">
            <button
              type="button"
              className="viewer-3d-demo-btn"
              onClick={handleLoadDemo3D}
            >
              <Sparkles size={13} />
              Try Interactive 3D Demo
            </button>
            {onSwitchToPhoto && (
              <button
                type="button"
                className="viewer-3d-photo-btn"
                onClick={onSwitchToPhoto}
              >
                <Images size={13} />
                Photo View
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="viewer-3d-stage">
      <model-viewer
        ref={viewerRef}
        src={glbSrc}
        poster={isDemoModel ? undefined : car.image}
        alt={`Interactive 3D model of ${isDemoModel ? 'Ferrari 458 Demo' : `${car.brand} ${car.model}`}`}
        camera-controls
        auto-rotate
        rotation-per-second="18deg"
        touch-action="pan-y"
        interaction-prompt="auto"
        shadow-intensity="1"
        exposure="1.05"
        environment-image="neutral"
        ar
        ar-modes="webxr scene-viewer quick-look"
        class="car-model-viewer"
        style={{
          width: '100%',
          height: '100%',
          minHeight: '400px',
          display: 'block',
          backgroundColor: 'transparent',
          pointerEvents: 'auto'
        }}
      />

      {!modelLoaded && (
        <div className="viewer-3d-loading-pill" aria-live="polite">
          <RotateCw size={14} className="spin" color="var(--gold)" />
          <span>Rendering 3D WebGL scene...</span>
        </div>
      )}

      <div className="viewer-3d-hint">
        <Box size={13} color="var(--gold)" />
        <span>
          {isDemoModel ? '3D Demo (Ferrari 458) • ' : ''}
          Drag to rotate • Pinch or scroll to zoom
        </span>
      </div>
    </div>
  );
}
