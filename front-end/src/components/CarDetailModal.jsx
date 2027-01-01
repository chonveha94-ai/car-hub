import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  X,
  Plus,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Images,
  Box,
  RotateCw,
  Gauge,
  Zap,
  Timer,
  Cpu,
  ShieldCheck,
  Sparkles,
  Award,
  Layers
} from 'lucide-react';
import { CarImage } from './CarImage';
import { hasBundled3DModel } from '../utils/modelRegistry';

// Lazy-load the 3D viewer chunk ONLY when a user activates 3D View
const Car3DViewer = lazy(() => import('./Car3DViewer'));

function extractFirstNumber(str) {
  const match = String(str || '').replace(/,/g, '').match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

function getCategoryHighlights(car) {
  const cat = String(car?.category || 'Supercar').toLowerCase();
  if (cat.includes('track')) {
    return [
      'Motorsport Aerodynamic Package',
      'Carbon-Ceramic Braking System',
      'Lightweight Bucket Cockpit',
      'Track Telemetry Instrumentation'
    ];
  }
  if (cat.includes('luxury')) {
    return [
      'Bespoke Hand-Stitched Leather Cabin',
      'Acoustic-Insulated Touring Glass',
      'Adaptive Air / Magic-Carpet Ride',
      'Executive Rear & Ambient Lighting'
    ];
  }
  if (cat.includes('electric')) {
    return [
      'Instant Electric Torque Vectoring',
      '800V Rapid Charging Architecture',
      'Regenerative Carbon Braking',
      'Panoramic Digital Driver Cockpit'
    ];
  }
  if (cat.includes('hypercar')) {
    return [
      'Exposed Carbon-Fiber Monocoque',
      'Active Aero Downforce Control',
      'Bespoke Collector Provenance',
      'Race-Derived Suspension Geometry'
    ];
  }
  if (cat.includes('grand tourer')) {
    return [
      'Long-Distance Grand Touring Ergonomics',
      'Hand-Finished Leather & Carbon Trim',
      'Adaptive Dampers & Launch Control',
      'Precision Dual-Zone Climate & Audio'
    ];
  }
  return [
    'Carbon-Fiber Structural Chassis',
    'Carbon-Ceramic Performance Brakes',
    'Driver-Focused Alcantara Cockpit',
    'Selectable Track & Road Drive Modes'
  ];
}

export function CarDetailModal({ car, onClose, onBuy, onAddMore }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [viewMode, setViewMode] = useState('photo'); // 'photo' | '3d'
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'performance' | 'interior' | '3d'

  useEffect(() => {
    setPhotoIndex(0);
    setViewMode('photo');
    setActiveTab('overview');
  }, [car?.id]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!car) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [car, onClose]);

  if (!car) return null;

  const hasExactGlb = hasBundled3DModel(car);
  const activeViewMode = viewMode;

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

  const speedVal = extractFirstNumber(car.topSpeed);
  const hpVal = extractFirstNumber(car.horsepower);
  const speedPct = Math.min(100, Math.max(18, Math.round((speedVal / 500) * 100)));
  const hpPct = Math.min(100, Math.max(16, Math.round((hpVal / 1850) * 100)));
  const cabinHighlights = getCategoryHighlights(car);

  function prevPhoto() {
    if (photos.length <= 1) return;
    setPhotoIndex((i) => (i - 1 + photos.length) % photos.length);
  }

  function nextPhoto() {
    if (photos.length <= 1) return;
    setPhotoIndex((i) => (i + 1) % photos.length);
  }

  function handleSelectTab(tabId) {
    setActiveTab(tabId);
    if (tabId === '3d') {
      setViewMode('3d');
    } else if (viewMode === '3d') {
      setViewMode('photo');
    }
  }

  function handleSwitchMediaMode(mode) {
    setViewMode(mode);
    if (mode === '3d') {
      setActiveTab('3d');
    } else if (activeTab === '3d') {
      setActiveTab('overview');
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${car.brand} ${car.model} showcase`}>
      <div className="modal-card showcase-modal" onClick={(e) => e.stopPropagation()}>
        {/* Non-blocking top controls wrapper: pointer-events: none on bar, auto ONLY on buttons */}
        <div className="detail-overlay-bar">
          <div className="showcase-top-left">
            <span className="showcase-brand-chip">
              {car.brand} • {car.year}
            </span>

            <div className="view-mode-toggle" role="tablist" aria-label="Vehicle media mode">
              <button
                type="button"
                role="tab"
                aria-selected={activeViewMode === 'photo'}
                className={`view-mode-btn ${activeViewMode === 'photo' ? 'active' : ''}`}
                onClick={() => handleSwitchMediaMode('photo')}
              >
                <Images size={13} />
                <span>Photo View</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeViewMode === '3d'}
                className={`view-mode-btn ${activeViewMode === '3d' ? 'active' : ''}`}
                onClick={() => handleSwitchMediaMode('3d')}
              >
                <Box size={13} />
                <span>3D View</span>
              </button>
            </div>
          </div>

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
        <div className={`detail-hero showcase-hero ${activeViewMode === '3d' ? 'detail-hero--3d' : ''}`}>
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
              <Car3DViewer car={car} onSwitchToPhoto={() => handleSwitchMediaMode('photo')} />
            </Suspense>
          ) : (
            <div key={`${car.id}-photo-${photoIndex}`} className="showcase-media-frame">
              <CarImage car={{ ...car, image: activePhoto }} />
              <div className="showcase-hero-vignette" aria-hidden="true" />

              {/* Spec Callout Pills over Hero Bottom-Left */}
              <div className="showcase-callouts" aria-label="Headline performance specs">
                <span className="showcase-callout-pill">
                  <Gauge size={13} color="var(--gold)" />
                  <span>{car.topSpeed}</span>
                </span>
                <span className="showcase-callout-pill">
                  <Zap size={13} color="var(--gold)" />
                  <span>{car.horsepower}</span>
                </span>
                {car.acceleration && (
                  <span className="showcase-callout-pill">
                    <Timer size={13} color="var(--gold)" />
                    <span>{car.acceleration}</span>
                  </span>
                )}
              </div>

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
            </div>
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

        {/* Showcase Body */}
        <div className="detail-body showcase-body">
          {/* Header Row: Title, Badges & Price */}
          <div className="showcase-header">
            <div style={{ minWidth: 0 }}>
              <div className="showcase-meta-row">
                {car.category && <span className="showcase-tag accent">{car.category}</span>}
                {car.origin && <span className="showcase-tag">{car.origin}</span>}
                {car.condition && <span className="showcase-tag gold">{car.condition}</span>}
              </div>
              <h2 className="detail-title showcase-title">
                {car.brand} {car.model} ({car.year})
              </h2>
            </div>

            <div className="showcase-price-box">
              <span className="showcase-price-label">Acquisition Price</span>
              <div className="detail-price showcase-price">{formattedPrice}</div>
            </div>
          </div>

          {/* Interactive Showcase Tabs */}
          <div className="showcase-tabs" role="tablist" aria-label="Vehicle details sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              className={`showcase-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => handleSelectTab('overview')}
            >
              <Sparkles size={14} />
              <span>Overview</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'performance'}
              className={`showcase-tab-btn ${activeTab === 'performance' ? 'active' : ''}`}
              onClick={() => handleSelectTab('performance')}
            >
              <Gauge size={14} />
              <span>Performance</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'interior'}
              className={`showcase-tab-btn ${activeTab === 'interior' ? 'active' : ''}`}
              onClick={() => handleSelectTab('interior')}
            >
              <Layers size={14} />
              <span>Interior &amp; Details</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === '3d'}
              className={`showcase-tab-btn gold ${activeTab === '3d' ? 'active' : ''}`}
              onClick={() => handleSelectTab('3d')}
            >
              <Box size={14} />
              <span>3D Model</span>
            </button>
          </div>

          {/* Tab Panel Content with Smooth Transition */}
          <div key={activeTab} className="showcase-tab-panel">
            {activeTab === 'overview' && (
              <>
                <p className="detail-desc showcase-desc">{car.description}</p>
                <div className="showcase-kpi-strip">
                  <div className="detail-spec-box showcase-stat-card">
                    <div className="spec-label">Top Speed</div>
                    <div className="spec-value">{car.topSpeed}</div>
                  </div>
                  <div className="detail-spec-box showcase-stat-card">
                    <div className="spec-label">Horsepower</div>
                    <div className="spec-value">{car.horsepower}</div>
                  </div>
                  <div className="detail-spec-box showcase-stat-card">
                    <div className="spec-label">Price</div>
                    <div className="spec-value" style={{ color: 'var(--gold)' }}>{formattedPrice}</div>
                  </div>
                  <div className="detail-spec-box showcase-stat-card">
                    <div className="spec-label">Year Car</div>
                    <div className="spec-value">{car.year}</div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'performance' && (
              <div className="showcase-perf-wrap">
                <div className="showcase-bars-grid">
                  <div className="showcase-bar-card">
                    <div className="showcase-bar-head">
                      <span><Gauge size={14} color="var(--gold)" /> Top Speed</span>
                      <strong>{car.topSpeed}</strong>
                    </div>
                    <div className="showcase-bar-track">
                      <div className="showcase-bar-fill gold" style={{ width: `${speedPct}%` }} />
                    </div>
                  </div>

                  <div className="showcase-bar-card">
                    <div className="showcase-bar-head">
                      <span><Zap size={14} color="var(--accent)" /> Output</span>
                      <strong>{car.horsepower}</strong>
                    </div>
                    <div className="showcase-bar-track">
                      <div className="showcase-bar-fill red" style={{ width: `${hpPct}%` }} />
                    </div>
                  </div>
                </div>

                <div className="detail-specs-grid" style={{ marginBottom: 0 }}>
                  <div className="detail-spec-box">
                    <div className="spec-label">Powertrain</div>
                    <div className="spec-value">{car.engine || 'Performance Powertrain'}</div>
                  </div>
                  <div className="detail-spec-box">
                    <div className="spec-label">Acceleration</div>
                    <div className="spec-value">{car.acceleration || 'Track-Calibrated'}</div>
                  </div>
                  <div className="detail-spec-box">
                    <div className="spec-label">Transmission</div>
                    <div className="spec-value">{car.transmission || 'Dual-Clutch'}</div>
                  </div>
                  <div className="detail-spec-box">
                    <div className="spec-label">Drivetrain</div>
                    <div className="spec-value">{car.drivetrain || 'Performance Drive'}</div>
                  </div>
                  {car.weight && (
                    <div className="detail-spec-box">
                      <div className="spec-label">Curb Weight</div>
                      <div className="spec-value">{car.weight}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'interior' && (
              <div className="showcase-interior-wrap">
                <div className="detail-specs-grid" style={{ marginBottom: 14 }}>
                  <div className="detail-spec-box">
                    <div className="spec-label">Origin</div>
                    <div className="spec-value">{car.origin || 'Europe'}</div>
                  </div>
                  <div className="detail-spec-box">
                    <div className="spec-label">Production</div>
                    <div className="spec-value">{car.production || 'Limited Allocation'}</div>
                  </div>
                  <div className="detail-spec-box">
                    <div className="spec-label">Mileage</div>
                    <div className="spec-value">{car.mileage || 'Delivery Miles'}</div>
                  </div>
                  <div className="detail-spec-box">
                    <div className="spec-label">Condition</div>
                    <div className="spec-value">{car.condition || 'Certified'}</div>
                  </div>
                </div>

                <div className="showcase-highlights-label">
                  <Award size={14} color="var(--gold)" />
                  <span>Craftsmanship &amp; Cabin Highlights</span>
                </div>
                <div className="showcase-highlights-pills">
                  {cabinHighlights.map((item) => (
                    <span key={item} className="showcase-highlight-chip">
                      <ShieldCheck size={13} color="var(--gold)" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeTab === '3d' && (
              <div className="showcase-3d-info">
                <div className="detail-spec-box" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Cpu size={18} color="var(--gold)" style={{ flexShrink: 0 }} />
                  <div>
                    <div className="spec-label">
                      {hasExactGlb ? 'Interactive 360° 3D GLB Studio' : 'Interactive Studio Inspector'}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {hasExactGlb ? (
                        <>
                          Drag with mouse or finger to orbit 360° around the real 3D{' '}
                          <strong>{car.brand} {car.model}</strong>, pinch or scroll to zoom, or launch AR view.
                        </>
                      ) : (
                        <>
                          Drag across the <strong>{car.brand} {car.model}</strong> to tilt &amp; inspect exterior angles,
                          or scroll / pinch / tap <strong>+/−</strong> to zoom up to 2.5× on real bodywork details.
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Primary Purchase Actions (Add-More + Buy) */}
          <div className="detail-actions showcase-actions">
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
