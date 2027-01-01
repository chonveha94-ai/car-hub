import React from 'react';
import { Images, Box } from 'lucide-react';
import { CarImage } from './CarImage';
import { hasBundled3DModel } from '../utils/modelRegistry';

export function CarCard({ car, onSelect }) {
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(car.price);

  const photoCount = Array.isArray(car.images) && car.images.length > 0 ? car.images.length : 1;
  const has3D = hasBundled3DModel(car);

  return (
    <button type="button" className="car-card" onClick={() => onSelect(car)}>
      <div className="car-card-media">
        <CarImage car={car} className="car-card-img" />
        <span className="car-year-badge">{car.year}</span>
        {photoCount > 1 && (
          <span className="car-photo-count-badge" title={`${photoCount} photos`}>
            <Images size={11} />
            {photoCount}
          </span>
        )}
        {has3D && (
          <span className="car-3d-badge" title="Interactive 3D model available">
            <Box size={11} />
            3D
          </span>
        )}
        {car.isNewArrival && (
          <span className="car-new-badge">NEW</span>
        )}
      </div>

      <div className="car-card-body">
        <h3 className="car-card-title">
          {car.brand} {car.model} ({car.year})
        </h3>

        <div className="car-card-price">{formattedPrice}</div>

        <div className="car-specs-grid">
          <div className="spec-item">
            <span className="spec-label">Top Speed</span>
            <span className="spec-value">{car.topSpeed}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Horsepower</span>
            <span className="spec-value">{car.horsepower}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Year Car</span>
            <span className="spec-value">{car.year}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Category</span>
            <span className="spec-value">{car.category || car.brand}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
