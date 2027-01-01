import React, { useState } from 'react';
import { Sparkles, ShoppingBag, Plus, Gauge, Zap, Calendar, Images } from 'lucide-react';
import { CarImage } from './CarImage';
import { CarCard } from './CarCard';

export function ExploreNewCarView({ cars, onSelectCar, onBuy, onAddMore }) {
  const newCars = cars.filter((c) => c.isNewArrival || c.year >= 2024);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const spotlight = newCars[spotlightIndex] || newCars[0] || cars[0];

  const [galleryIndex, setGalleryIndex] = useState(0);
  const spotlightImages =
    spotlight?.images && spotlight.images.length > 0
      ? spotlight.images
      : spotlight?.image
        ? [spotlight.image]
        : [];
  const activeImg = spotlightImages[galleryIndex] || spotlight?.image;

  function pickSpotlight(idx) {
    setSpotlightIndex(idx);
    setGalleryIndex(0);
  }

  if (!spotlight) {
    return (
      <main className="catalog-main">
        <div
          style={{
            textAlign: 'center',
            padding: '56px 16px',
            background: 'var(--bg-secondary)',
            borderRadius: 16,
            border: '1px solid var(--border-subtle)'
          }}
        >
          <h3 style={{ margin: '0 0 8px 0' }}>No new arrivals match your filter</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Select &ldquo;All&rdquo; brands or clear the search query to explore all 2024–2025 launches.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="catalog-main">
      {/* Spotlight Hero for Newest Releases */}
      <section className="explore-hero">
        <div className="explore-hero-media">
          <CarImage
            car={{ ...spotlight, image: activeImg }}
            className="explore-hero-img"
            eager
          />
          <div className="explore-hero-badge">
            <Sparkles size={13} />
            New Release Spotlight
          </div>

          {spotlightImages.length > 1 && (
            <div className="explore-thumbs">
              {spotlightImages.slice(0, 4).map((url, idx) => (
                <button
                  key={`${spotlight.id}-thumb-${idx}`}
                  type="button"
                  className={`explore-thumb-btn ${galleryIndex === idx ? 'active' : ''}`}
                  onClick={() => setGalleryIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${spotlight.model}`}
                >
                  <img src={url} alt={`${spotlight.model} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="explore-hero-body">
          <div className="explore-meta-pills">
            <span className="meta-pill accent">{spotlight.category || 'Hypercar'}</span>
            <span className="meta-pill">{spotlight.origin || 'Europe'}</span>
            <span className="meta-pill">
              <Images size={12} /> {spotlightImages.length} photos
            </span>
          </div>

          <h1 className="explore-hero-title">
            {spotlight.brand} {spotlight.model} ({spotlight.year})
          </h1>
          <div className="explore-hero-price">
            ${spotlight.price.toLocaleString('en-US')}
          </div>
          <p className="explore-hero-desc">{spotlight.description}</p>

          <div className="explore-stat-row">
            <div className="explore-stat">
              <Gauge size={16} />
              <div>
                <span className="spec-label">Top Speed</span>
                <div className="spec-value">{spotlight.topSpeed}</div>
              </div>
            </div>
            <div className="explore-stat">
              <Zap size={16} />
              <div>
                <span className="spec-label">Horsepower</span>
                <div className="spec-value">{spotlight.horsepower}</div>
              </div>
            </div>
            <div className="explore-stat">
              <Calendar size={16} />
              <div>
                <span className="spec-label">0-100 km/h</span>
                <div className="spec-value">{spotlight.acceleration}</div>
              </div>
            </div>
          </div>

          <div className="detail-actions" style={{ marginTop: 'auto' }}>
            <button type="button" className="btn-secondary" onClick={() => onAddMore(spotlight)}>
              <Plus size={17} />
              Add-More
            </button>
            <button type="button" className="btn-primary" onClick={() => onBuy(spotlight)}>
              <ShoppingBag size={17} />
              Buy Now
            </button>
          </div>
        </div>
      </section>

      {/* Quick Switcher Strip for Featured New Cars */}
      <div className="explore-switcher no-scrollbar">
        {newCars.slice(0, 8).map((car, idx) => (
          <button
            key={car.id}
            type="button"
            className={`explore-switch-pill ${spotlight.id === car.id ? 'active' : ''}`}
            onClick={() => pickSpotlight(idx)}
          >
            <span>{car.brand} {car.model}</span>
            <small>{car.year}</small>
          </button>
        ))}
      </div>

      {/* Full Grid of New Cars */}
      <div className="catalog-toolbar" style={{ marginTop: 22 }}>
        <h2 className="catalog-title">Explore New Cars (2024–2025)</h2>
        <span className="catalog-count">
          {newCars.length} new arrival{newCars.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="car-grid">
        {newCars.map((car) => (
          <CarCard key={car.id} car={car} onSelect={onSelectCar} />
        ))}
      </div>
    </main>
  );
}
