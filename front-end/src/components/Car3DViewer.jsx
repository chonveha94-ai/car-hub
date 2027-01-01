import React, { useEffect, useState, useRef } from 'react';
import '@google/model-viewer';
import { Box, Images, RotateCw } from 'lucide-react';
import { CarImage } from './CarImage';
import { getCarModelUrl, getExpectedModelFilename } from '../utils/modelRegistry';

export default function Car3DViewer({ car, onSwitchToPhoto }) {
  const viewerRef = useRef(null);
  const glbSrc = getCarModelUrl(car);
  const expectedFile = getExpectedModelFilename(car);

  const [loadFailed, setLoadFailed] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  useEffect(() => {
    setLoadFailed(false);
    setModelLoaded(false);
  }, [car?.id, glbSrc]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !glbSrc || loadFailed) return;

    function handleLoad() {
      setModelLoaded(true);
    }

    function handleError(event) {
      console.error(
        `[CAR-HUB 3D Viewer] Failed to load 3D model "${glbSrc}" for "${car?.brand} ${car?.model}"`,
        event?.detail || event
      );
      setLoadFailed(true);
    }

    el.addEventListener('load', handleLoad);
    el.addEventListener('error', handleError);
    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('error', handleError);
    };
  }, [glbSrc, loadFailed, car?.brand, car?.model]);

  if (!glbSrc || loadFailed) {
    return (
      <div className="viewer-3d-fallback">
        <CarImage car={car} className="viewer-3d-fallback-img" />
        <div className="viewer-3d-fallback-overlay">
          <div className="viewer-3d-fallback-badge">
            <Box size={15} color="var(--gold)" />
            <span>
              Unable to load 3D model <code>models/{expectedFile}</code> — showing Photo View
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
