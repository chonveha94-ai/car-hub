import React from 'react';
import { Trash2, ShoppingBag } from 'lucide-react';
import { CarImage } from './CarImage';

export function MiniCartDock({ items, onRemove, onBuyAll }) {
  if (!items || items.length === 0) return null;

  const total = items.reduce((sum, car) => sum + car.price, 0);
  const formattedTotal = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(total);

  return (
    <div className="mini-dock" role="region" aria-label="Selected vehicles tray">
      <div className="mini-dock-items no-scrollbar">
        {items.map((car) => (
          <div key={car.id} className="mini-dock-chip">
            <CarImage car={car} className="mini-dock-thumb" />
            <div className="mini-dock-meta">
              <span className="mini-dock-name">
                {car.brand} {car.model}
              </span>
              <span className="mini-dock-price">
                ${car.price.toLocaleString('en-US')}
              </span>
            </div>
            <button
              type="button"
              className="mini-dock-del"
              onClick={() => onRemove(car.id)}
              aria-label={`Delete ${car.brand} ${car.model}`}
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="mini-dock-actions">
        <div style={{ textAlign: 'right', display: 'none' }} className="dock-total-desktop">
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Total</div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{formattedTotal}</div>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto', padding: '9px 16px', fontSize: '0.86rem' }}
          onClick={onBuyAll}
        >
          <ShoppingBag size={15} />
          Buy ({items.length}) • {formattedTotal}
        </button>
      </div>
    </div>
  );
}
