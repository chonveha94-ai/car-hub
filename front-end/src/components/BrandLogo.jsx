import React from 'react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const heights = {
    sm: 28,
    md: 34,
    lg: 46
  };
  const h = heights[size] || 34;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, userSelect: 'none' }}>
      <svg
        width={h}
        height={h}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 14L44 10L56 26L46 54L14 50L8 32L12 14Z"
          stroke="var(--logo-primary)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="14" stroke="var(--logo-accent)" strokeWidth="3.2" />
        <path
          d="M32 18V24M32 40V46M18 32H24M40 32H46"
          stroke="var(--logo-primary)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="32" cy="32" r="4.5" fill="var(--logo-accent)" />
        <path
          d="M4 26H15M2 34H11"
          stroke="var(--logo-accent)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <span
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 800,
            fontSize: size === 'lg' ? '1.55rem' : size === 'sm' ? '1.05rem' : '1.22rem',
            letterSpacing: '0.14em',
            color: 'var(--logo-primary)'
          }}
        >
          CAR<span style={{ color: 'var(--logo-accent)' }}>-</span>HUB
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
