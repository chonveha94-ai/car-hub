import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  X,
  Plus,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Images,
  Gauge,
  Zap,
  Timer,
  ShieldCheck,
  Sparkles,
  Award,
  Layers
} from 'lucide-react';
import { CarImage } from './CarImage';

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
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'performance' | 'interior'
  const thumbRefs = useRef([]);
  const touchStartRef = useRef(null);

  const photos = useMemo(() => {
    if (!car) return [];
    const seen = new Set();
    const list = [];
    const raw =
      Array.isArray(car.images) && car.images.length > 0
        ? car.images
        : car.image
          ? [car.image]
          : [];
    for (const item of raw) {
      const url = typeof item === 'string' ? item.trim() : '';
      if (url && !seen.has(url)) {
        seen.add(url);
        list.push(url);
      }
    }
    if (list.length === 0 && car.image) {
      list.push(car.image);
    }
    return list;
  }, [car]);

  const safeIndex = photos.length > 0 ? Math.min(photoIndex, photos.length - 1) : 0;
  const activePhoto = photos[safeIndex] || car?.image;

  useEffect(() => {
    setPhotoIndex(0);
    setActiveTab('overview');
  }, [car?.id]);

  // Preload gallery photos for instant switching on mobile & desktop
  useEffect(() => {
    if (!photos.length) return;
    photos.forEach((url) => {
      const img = new window.Image();
      img.src = url;
    });
  }, [photos]);

  // Lock background page scroll while modal is open so touch scrolls stay inside the modal
  useEffect(() => {
    if (!car) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [car]);

  // Keep active thumbnail visible in horizontal strip
  useEffect(() => {
    const btn = thumbRefs.current[safeIndex];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [safeIndex]);

  const prevPhoto = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (photos.length <= 1) return;
      setPhotoIndex((i) => (i - 1 + photos.length) % photos.length);
    },
    [photos.length]
  );

  const nextPhoto = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      if (photos.length <= 1) return;
      setPhotoIndex((i) => (i + 1) % photos.length);
    },
    [photos.length]
  );

  // Close cleanly on Escape key & navigate slides with ArrowLeft/ArrowRight
  useEffect(() => {
    if (!car) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') prevPhoto();
      else if (e.key === 'ArrowRight') nextPhoto();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [car, onClose, prevPhoto, nextPhoto]);

  if (!car) return null;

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

  function handleTouchStart(e) {
    if (photos.length <= 1 || !e.touches || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
  }

  function handleTouchEnd(e) {
    if (!touchStartRef.current || !e.changedTouches || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0) nextPhoto();
      else prevPhoto();
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${car.brand} ${car.model} showcase`}
    >
      <div className="modal-card showcase-modal" onClick={(e) => e.stopPropagation()}>
        {/* Hero Photo Stage with Top Bar, Telemetry Callouts & Multi-Photo Gallery */}
        <div
          className="detail-hero showcase-hero"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Overlay Bar: Brand/Year Pill + Close Button */}
          <div className="detail-overlay-bar">
            <div className="showcase-top-left">
              <span className="showcase-brand-chip">
                {car.brand} • {car.year}
              </span>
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

          <div key={`${car.id}-slide-${safeIndex}`} className="showcase-media-frame">
            <CarImage car={{ ...car, image: activePhoto }} className="showcase-hero-img" eager />
          </div>

          <div className="showcase-hero-vignette" aria-hidden="true" />

          {/* Spec Callout Pills */}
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
              <div className="gallery-counter" aria-live="polite">
                <Images size={13} />
                {safeIndex + 1} / {photos.length}
              </div>
            </>
          )}
        </div>

        {photos.length > 1 && (
          <div className="gallery-strip no-scrollbar" role="group" aria-label="Vehicle photo gallery">
            {photos.map((url, idx) => (
              <button
                key={`${car.id}-g-${idx}`}
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                className={`gallery-thumb-btn ${idx === safeIndex ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoIndex(idx);
                }}
                aria-label={`Photo ${idx + 1} of ${photos.length}`}
                aria-current={idx === safeIndex ? 'true' : undefined}
              >
                <img src={url} alt={`${car.brand} ${car.model} angle ${idx + 1}`} loading="eager" />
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
          <div className="showcase-tabs no-scrollbar" role="tablist" aria-label="Vehicle details sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              className={`showcase-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <Sparkles size={14} />
              <span>Overview</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'performance'}
              className={`showcase-tab-btn ${activeTab === 'performance' ? 'active' : ''}`}
              onClick={() => setActiveTab('performance')}
            >
              <Gauge size={14} />
              <span>Performance</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'interior'}
              className={`showcase-tab-btn ${activeTab === 'interior' ? 'active' : ''}`}
              onClick={() => setActiveTab('interior')}
            >
              <Layers size={14} />
              <span>Interior &amp; Details</span>
            </button>
          </div>

          {/* Tab Panel Content */}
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
