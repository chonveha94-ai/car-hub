import React, { useState, useEffect, lazy, Suspense } from 'react';
import { X, Plus, ShoppingBag, ChevronLeft, ChevronRight, Images, Box, RotateCw } from 'lucide-react';
import { CarImage } from './CarImage';
import { hasBundled3DModel } from '../utils/modelRegistry';

// Lazy-load the 3D viewer chunk ONLY when a user switches to 3D View inside the modal
const Car3DViewer = lazy(() => import('./Car3DViewer'));

export function CarDetailModal({ car, onClose, onBuy, onAddMore }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [viewMode, setViewMode] = useState('photo'); // 'photo' | '3d'

  useEffect(() => {
    setPhotoIndex(0);
    setViewMode('photo');
  }, [car?.id]);

  if (!car) return null;

  const has3DModel = hasBundled3DModel(car);
  const activeViewMode = has3DModel ? viewMode : 'photo';

  const photos =
    Array.isArray(car.images) && car.images.length > 0
      ? car.images
      : car.image
        ? [car.image]
        : [];
  const activePhoto = photos[photoIndex] || car.image;

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(car.price);

  function prevPhoto() {
    if (photos.length <= 1) return;
    setPhotoIndex((i) => (i - 1 + photos.length) % photos.length);
  }

  function nextPhoto() {
    if (photos.length <= 1) return;
    setPhotoIndex((i) => (i + 1) % photos.length);
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Non-blocking top controls wrapper: pointer-events: none on bar, auto ONLY on buttons */}
        <div className="detail-overlay-bar">
          {has3DModel && (
            <div className="view-mode-toggle" role="tablist" aria-label="Vehicle inspection mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeViewMode === 'photo'}
                className={`view-mode-btn ${activeViewMode === 'photo' ? 'active' : ''}`}
                onClick={() => setViewMode('photo')}
              >
                <Images size={14} />
                <span>Photo View</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeViewMode === '3d'}
                className={`view-mode-btn ${activeViewMode === '3d' ? 'active' : ''}`}
                onClick={() => setViewMode('3d')}
              >
                <Box size={14} />
                <span>3D View</span>
              </button>
            </div>
          )}

          <button
            type="button"
            className="modal-close-btn detail-overlay-close"
            onClick={onClose}
            aria-label="Close vehicle details"
          >
            <X size={18} />
          </button>
        </div>

        {/* Hero Stage: Photo View or Lazy-Loaded Interactive 3D Car Viewer */}
        <div className={`detail-hero ${activeViewMode === '3d' ? 'detail-hero--3d' : ''}`}>
          {activeViewMode === '3d' ? (
            <Suspense
              fallback={
                <div className="viewer-3d-stage">
                  <div className="viewer-3d-loading">
                    <RotateCw size={24} className="spin" color="var(--gold)" />
                    <span>Initializing 3D Viewer...</span>
                  </div>
                </div>
              }
            >
              <Car3DViewer car={car} onSwitchToPhoto={() => setViewMode('photo')} />
            </Suspense>
          ) : (
            <>
              <CarImage car={{ ...car, image: activePhoto }} />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-nav-btn left"
                    onClick={prevPhoto}
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav-btn right"
                    onClick={nextPhoto}
                    aria-label="Next photo"
                  >
                    <ChevronRight size={20} />
                  </button>
                  <div className="gallery-counter">
                    <Images size={13} />
                    {photoIndex + 1} / {photos.length}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {activeViewMode === 'photo' && photos.length > 1 && (
          <div className="gallery-strip no-scrollbar">
            {photos.map((url, idx) => (
              <button
                key={`${car.id}-g-${idx}`}
                type="button"
                className={`gallery-thumb-btn ${idx === photoIndex ? 'active' : ''}`}
                onClick={() => setPhotoIndex(idx)}
                aria-label={`Photo ${idx + 1}`}
              >
                <img src={url} alt={`${car.brand} ${car.model} angle ${idx + 1}`} />
              </button>
            ))}
          </div>
        )}

        <div className="detail-body">
          <div className="detail-title-row">
            <div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--text-muted)'
                }}
              >
                {car.brand} • {car.year} {car.category ? `• ${car.category}` : ''}
              </span>
              <h2 className="detail-title">
                {car.brand} {car.model} ({car.year})
              </h2>
            </div>
            <div className="detail-price">{formattedPrice}</div>
          </div>

          <p className="detail-desc">{car.description}</p>

          <div className="detail-specs-grid">
            <div className="detail-spec-box">
              <div className="spec-label">Top Speed</div>
              <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.topSpeed}</div>
            </div>
            <div className="detail-spec-box">
              <div className="spec-label">Horsepower</div>
              <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.horsepower}</div>
            </div>
            <div className="detail-spec-box">
              <div className="spec-label">Powertrain</div>
              <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.engine}</div>
            </div>
            <div className="detail-spec-box">
              <div className="spec-label">Acceleration</div>
              <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.acceleration}</div>
            </div>
            {car.transmission && (
              <div className="detail-spec-box">
                <div className="spec-label">Transmission</div>
                <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.transmission}</div>
              </div>
            )}
            {car.drivetrain && (
              <div className="detail-spec-box">
                <div className="spec-label">Drivetrain</div>
                <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.drivetrain}</div>
              </div>
            )}
            {car.weight && (
              <div className="detail-spec-box">
                <div className="spec-label">Curb Weight</div>
                <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.weight}</div>
              </div>
            )}
            {car.mileage && (
              <div className="detail-spec-box">
                <div className="spec-label">Mileage</div>
                <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.mileage}</div>
              </div>
            )}
            {car.origin && (
              <div className="detail-spec-box">
                <div className="spec-label">Origin</div>
                <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.origin}</div>
              </div>
            )}
            {car.production && (
              <div className="detail-spec-box">
                <div className="spec-label">Production</div>
                <div className="spec-value" style={{ fontSize: '0.9rem' }}>{car.production}</div>
              </div>
            )}
          </div>

          <div className="detail-actions">
            <button type="button" className="btn-secondary" onClick={() => onAddMore(car)}>
              <Plus size={17} />
              Add-More
            </button>
            <button type="button" className="btn-primary" onClick={() => onBuy(car)}>
              <ShoppingBag size={17} />
              Buy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
