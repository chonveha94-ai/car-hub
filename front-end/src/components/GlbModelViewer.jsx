import React, { useEffect, useState, useRef } from 'react';
import '@google/model-viewer';
import { Box, RotateCw } from 'lucide-react';

export default function GlbModelViewer({ car, glbSrc, onLoadError }) {
  const viewerRef = useRef(null);
  const [modelLoaded, setModelLoaded] = useState(false);

  useEffect(() => {
    setModelLoaded(false);
  }, [car?.id, glbSrc]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !glbSrc) return;

    function handleLoad() {
      setModelLoaded(true);
    }

    function handleError(event) {
      console.error(
        `[CAR-HUB 3D Viewer] Failed to load GLB "${glbSrc}" for "${car?.brand} ${car?.model}"`,
        event?.detail || event
      );
      if (onLoadError) onLoadError();
    }

    el.addEventListener('load', handleLoad);
    el.addEventListener('error', handleError);
    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('error', handleError);
    };
  }, [glbSrc, car?.brand, car?.model, onLoadError]);

  return (
    <div className="viewer-3d-stage viewer-3d-stage--bright">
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
        shadow-intensity="1.2"
        shadow-softness="0.8"
        exposure="1.4"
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
          {car.brand} {car.model} 3D Model • Drag to rotate • Pinch or scroll to zoom
        </span>
      </div>
    </div>
  );
}
