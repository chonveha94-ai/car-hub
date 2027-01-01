import React, { useEffect, useState, useRef } from 'react';
import '@google/model-viewer';
import { Box, Images, RotateCw } from 'lucide-react';
import { CarImage } from './CarImage';
import { getCarModelPaths } from '../utils/modelRegistry';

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
  const [status, setStatus] = useState('checking'); // 'checking' | 'ready' | 'missing'
  const [glbSrc, setGlbSrc] = useState('');
  const [modelLoaded, setModelLoaded] = useState(false);

  const { modelSlug, primaryPath, candidates } = getCarModelPaths(car);
  const candidateKey = candidates.join('|');

  // Strictly check ONLY this exact car's own `.glb` paths — never substitute another car's model
  useEffect(() => {
    let cancelled = false;
    setStatus('checking');
    setGlbSrc('');
    setModelLoaded(false);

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
          `[CAR-HUB 3D Viewer] 3D model not yet added for "${car?.brand} ${car?.model} (${car?.year})". Checked: ${failures.join(', ')}`
        );
        setStatus('missing');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [car?.id, car?.brand, car?.model, car?.year, candidateKey]);

  // Attach load & error listeners to <model-viewer>
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || status !== 'ready' || !glbSrc) return;

    function handleLoad() {
      setModelLoaded(true);
    }

    function handleError(event) {
      console.error(
        `[CAR-HUB 3D Viewer] Failed to decode/render 3D model "${glbSrc}" for "${car?.brand} ${car?.model}"`,
        event?.detail || event
      );
      setStatus('missing');
    }

    el.addEventListener('load', handleLoad);
    el.addEventListener('error', handleError);
    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('error', handleError);
    };
  }, [status, glbSrc, car?.brand, car?.model]);

  if (status === 'checking') {
    return (
      <div className="viewer-3d-stage">
        <div className="viewer-3d-loading">
          <RotateCw size={24} className="spin" color="var(--gold)" />
          <span>Loading {car?.brand} {car?.model} 3D Model...</span>
        </div>
      </div>
    );
  }

  if (status === 'missing' || !glbSrc) {
    return (
      <div className="viewer-3d-fallback">
        <CarImage car={car} className="viewer-3d-fallback-img" />
        <div className="viewer-3d-fallback-overlay">
          <div className="viewer-3d-fallback-badge">
            <Box size={15} color="var(--gold)" />
            <span>
              3D model not yet added for this car{' '}
              <code>{primaryPath || `models/${modelSlug}.glb`}</code>
            </span>
          </div>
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
    );
  }

  return (
    <div className="viewer-3d-stage">
      <model-viewer
        ref={viewerRef}
        src={glbSrc}
        poster={car.image}
        alt={`Interactive 3D model of ${car.brand} ${car.model} (${car.year})`}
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
          {car.brand} {car.model} • Drag to rotate • Pinch or scroll to zoom
        </span>
      </div>
    </div>
  );
}
