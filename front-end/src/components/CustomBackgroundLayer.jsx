import React, { useEffect, useRef } from 'react';

export function CustomBackgroundLayer({ background }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (background?.mediaType === 'video' && videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {
        // Autoplay policy fallback handled gracefully by muted + playsInline
      });
    }
  }, [background?.url, background?.mediaType]);

  if (!background?.url) return null;

  return (
    <div className="custom-bg-layer" aria-hidden="true">
      {background.mediaType === 'video' ? (
        <video
          ref={videoRef}
          key={background.url}
          src={background.url}
          className="custom-bg-media"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
      ) : (
        <img
          src={background.url}
          alt=""
          className="custom-bg-media"
        />
      )}
      <div className="custom-bg-scrim" />
    </div>
  );
}
