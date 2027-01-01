import React, { useEffect, useState, useRef } from 'react';
import { Box, Images, RotateCw } from 'lucide-react';
import { CarImage } from './CarImage';

export function getModelSlug(car) {
  if (!car) return '';
  return String(car.model || car.id || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function probeGlbUrl(url) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Vite dev server & SPA routers return 200 text/html for missing static files
    if (contentType.includes('text/html')) return false;
    return true;
  } catch {
    return false;
  }
}

export default function Car3DViewer({ car, onSwitchToPhoto }) {
  const viewerRef = useRef(null);
  const [viewerReady, setViewerReady] = useState(false);
  const [status, setStatus] = useState('checking'); // 'checking' | 'ready' | 'fallback'
  const [glbSrc, setGlbSrc] = useState('');

  const modelSlug = getModelSlug(car);
  const expectedPath = `/models/${modelSlug}.glb`;

  // Dynamically register the <model-viewer> custom element only when 3D view mounts
  useEffect(() => {
    let active = true;
    import('@google/model-viewer')
      .then(() => {
        if (active) setViewerReady(true);
      })
      .catch(() => {
        if (active) setStatus('fallback');
      });
    return () => {
      active = false;
    };
  }, []);

  // Probe candidate GLB paths: custom car.modelUrl, ./models/<model-slug>.glb, ./models/<car.id>.glb
  useEffect(() => {
    let cancelled = false;
    setStatus('checking');
    setGlbSrc('');

    const candidates = [
      car?.modelUrl,
      modelSlug ? `./models/${modelSlug}.glb` : null,
      car?.id ? `./models/${car.id}.glb` : null
    ].filter(Boolean);

    (async () => {
      for (const candidate of candidates) {
        const exists = await probeGlbUrl(candidate);
        if (cancelled) return;
        if (exists) {
          setGlbSrc(candidate);
          setStatus('ready');
          return;
        }
      }
      if (!cancelled) {
        setStatus('fallback');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [car?.id, car?.modelUrl, modelSlug]);

  // Listen for runtime GLB decode/load errors on the <model-viewer> element
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || status !== 'ready') return;

    function handleError() {
      setStatus('fallback');
    }

    el.addEventListener('error', handleError);
    return () => {
      el.removeEventListener('error', handleError);
    };
  }, [status, viewerReady, glbSrc]);

  if (status === 'checking' || (status === 'ready' && !viewerReady)) {
    return (
      <div className="viewer-3d-stage">
        <div className="viewer-3d-loading">
          <RotateCw size={24} className="spin" color="var(--gold)" />
          <span>Loading 3D Inspection View...</span>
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
            <Box size={14} color="var(--gold)" />
            <span>
              3D model <code>{expectedPath}</code> not added yet — showing 2D photo
            </span>
          </div>
          {onSwitchToPhoto && (
            <button
              type="button"
              className="viewer-3d-photo-btn"
              onClick={onSwitchToPhoto}
            >
              <Images size={14} />
              Back to Photo Gallery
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
        alt={`3D model of ${car.brand} ${car.model} (${car.year})`}
        camera-controls
        touch-action="pan-y"
        auto-rotate
        rotation-per-second="18deg"
        shadow-intensity="1"
        exposure="1.05"
        interaction-prompt="auto"
        ar
        ar-modes="webxr scene-viewer quick-look"
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: 'transparent',
          display: 'block'
        }}
      />
      <div className="viewer-3d-hint">
        <Box size={13} />
        <span>Drag to rotate • Pinch or scroll to zoom</span>
      </div>
    </div>
  );
}
