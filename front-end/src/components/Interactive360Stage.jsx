import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight, Move } from 'lucide-react';
import { CarImage } from './CarImage';

/**
 * Photorealistic Interactive 3D Perspective Studio for vehicles that don't have
 * a custom `.glb` 3D mesh yet:
 * - Renders the car's REAL high-resolution exterior photo(s) on a bright,
 *   high-contrast studio stage (never blocky toy geometry or dark-on-dark).
 * - Mouse/touch drag smoothly applies 3D perspective tilt (and scrubs across
 *   multiple real exterior angles when available, or pans smoothly when zoomed).
 * - Scroll wheel, pinch gesture, and +/- buttons zoom smoothly from 1x to 2.5x.
 */
export default function Interactive360Stage({ car }) {
  const photos =
    Array.isArray(car?.images) && car.images.length > 0
      ? car.images
      : car?.image
        ? [car.image]
        : [];

  const [angleIndex, setAngleIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef(null);
  const dragStartRef = useRef(null);
  const pinchDistRef = useRef(null);

  useEffect(() => {
    setAngleIndex(0);
    setZoom(1);
    setTilt({ rx: 0, ry: 0 });
    setPan({ x: 0, y: 0 });
  }, [car?.id]);

  function clampZoom(z) {
    return Math.min(2.5, Math.max(1, Number(z.toFixed(2))));
  }

  function handleReset() {
    setZoom(1);
    setTilt({ rx: 0, ry: 0 });
    setPan({ x: 0, y: 0 });
  }

  function stepAngle(delta) {
    if (photos.length <= 1) return;
    setAngleIndex((prev) => (prev + delta + photos.length) % photos.length);
  }

  function handlePointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      accumX: 0
    };
  }

  function handlePointerMove(e) {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (zoom > 1.05) {
      // Smooth pan when zoomed in closely on details
      const limit = (zoom - 1) * 180;
      const nx = Math.max(-limit, Math.min(limit, dragStartRef.current.startPanX + dx));
      const ny = Math.max(-limit * 0.65, Math.min(limit * 0.65, dragStartRef.current.startPanY + dy));
      setPan({ x: nx, y: ny });
      return;
    }

    // 3D perspective studio tilt
    const ry = Math.max(-14, Math.min(14, dx * 0.08));
    const rx = Math.max(-8, Math.min(8, -dy * 0.06));
    setTilt({ rx, ry });

    // Scrub across multiple real exterior camera angles every 95px of horizontal drag
    if (photos.length > 1) {
      const stepDelta = dx - dragStartRef.current.accumX;
      if (Math.abs(stepDelta) >= 95) {
        stepAngle(stepDelta > 0 ? 1 : -1);
        dragStartRef.current.accumX = dx;
      }
    }
  }

  function handlePointerUp(e) {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setDragging(false);
    dragStartRef.current = null;
    setTilt({ rx: 0, ry: 0 });
  }

  function handleWheel(e) {
    e.preventDefault();
    const next = clampZoom(zoom + (e.deltaY < 0 ? 0.2 : -0.2));
    setZoom(next);
    if (next <= 1.05) setPan({ x: 0, y: 0 });
  }

  function handleTouchMove(e) {
    if (e.touches.length === 2) {
      const [t1, t2] = e.touches;
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      if (pinchDistRef.current) {
        const ratio = dist / pinchDistRef.current;
        const next = clampZoom(zoom * ratio);
        setZoom(next);
        if (next <= 1.05) setPan({ x: 0, y: 0 });
      }
      pinchDistRef.current = dist;
    }
  }

  function handleTouchEnd() {
    pinchDistRef.current = null;
  }

  const activePhoto = photos[angleIndex] || car?.image;

  return (
    <div
      ref={stageRef}
      className={`interactive-3d-stage ${dragging ? 'dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label={`Interactive studio inspection of ${car?.brand} ${car?.model}`}
    >
      <div
        className="interactive-3d-card"
        style={{
          transform: `perspective(1200px) translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
        }}
      >
        <CarImage
          car={{ ...car, image: activePhoto }}
          className="interactive-3d-photo"
        />
      </div>

      {/* Interactive Zoom / Angle Controls */}
      <div className="studio-3d-controls" onPointerDown={(e) => e.stopPropagation()}>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="studio-3d-btn"
              onClick={() => stepAngle(-1)}
              aria-label="Previous exterior angle"
              title="Previous angle"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="studio-3d-counter">
              {angleIndex + 1}/{photos.length}
            </span>
            <button
              type="button"
              className="studio-3d-btn"
              onClick={() => stepAngle(1)}
              aria-label="Next exterior angle"
              title="Next angle"
            >
              <ChevronRight size={14} />
            </button>
          </>
        )}

        <button
          type="button"
          className="studio-3d-btn"
          onClick={() => {
            const next = clampZoom(zoom - 0.35);
            setZoom(next);
            if (next <= 1.05) setPan({ x: 0, y: 0 });
          }}
          disabled={zoom <= 1}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomOut size={13} />
        </button>

        <button
          type="button"
          className="studio-3d-btn"
          onClick={() => setZoom((z) => clampZoom(z + 0.35))}
          disabled={zoom >= 2.5}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomIn size={13} />
        </button>

        {(zoom > 1 || angleIndex !== 0) && (
          <button
            type="button"
            className="studio-3d-btn active"
            onClick={handleReset}
            aria-label="Reset zoom"
            title="Reset view"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="viewer-3d-hint">
        <Move size={13} color="var(--gold)" />
        <span>
          {photos.length > 1
            ? `Drag to inspect ${photos.length} real angles • Scroll or pinch to zoom (${zoom.toFixed(1)}×)`
            : `Drag to tilt & pan • Scroll or pinch to zoom (${zoom.toFixed(1)}×)`}
        </span>
      </div>
    </div>
  );
}
