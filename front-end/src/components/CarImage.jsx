import React, { useState, useEffect } from 'react';

export function CarImage({ car, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [car?.image]);

  if (failed || !car?.image) {
    return (
      <div
        className={className}
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #131823 0%, #1e2638 60%, #2a1420 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 12,
          color: '#e2e8f0',
          textAlign: 'center'
        }}
      >
        <svg width="96" height="40" viewBox="0 0 120 48" fill="none" aria-hidden="true">
          <path
            d="M12 32C12 27 16 24 24 23L38 14C44 10 54 9 68 10L88 18C100 19 109 24 110 31V35H98M24 35H44M78 35H96"
            stroke="#e11d48"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="35" r="7" stroke="#f8fafc" strokeWidth="2.5" />
          <circle cx="88" cy="35" r="7" stroke="#f8fafc" strokeWidth="2.5" />
        </svg>
        <span style={{ fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.06em', marginTop: 4 }}>
          {car?.brand} {car?.model}
        </span>
      </div>
    );
  }

  return (
    <img
      src={car.image}
      alt={`${car.brand} ${car.model} (${car.year})`}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
