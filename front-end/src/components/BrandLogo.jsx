import React from 'react';

const BASE = import.meta.env.BASE_URL || '/';

export function BrandLogo({ size = 'md', showTagline = false }) {
  if (size === 'lg') {
    return (
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          userSelect: 'none'
        }}
      >
        <img
          src={`${BASE}logo-full.png`}
          alt="CAR-HUB Logo"
          style={{
            width: 152,
            height: 152,
            objectFit: 'contain',
            display: 'block',
            filter: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.35))'
          }}
        />
        {showTagline && (
          <span
            style={{
              fontSize: '0.68rem',
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginTop: 6
            }}
          >
            APEX AUTOMOTIVE
          </span>
        )}
      </div>
    );
  }

  const iconSize = size === 'sm' ? 36 : 42;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9, userSelect: 'none' }}>
      <img
        src={`${BASE}logo-emblem.png`}
        alt="CAR-HUB Emblem"
        style={{
          width: iconSize,
          height: iconSize,
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.3))'
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 800,
            fontSize: size === 'sm' ? '1.08rem' : '1.24rem',
            letterSpacing: '0.14em',
            color: 'var(--logo-primary)'
          }}
        >
          CAR<span style={{ color: 'var(--gold)' }}>-</span>HUB
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.64rem',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginTop: 4
            }}
          >
            APEX AUTOMOTIVE
          </span>
        )}
      </div>
    </div>
  );
}
