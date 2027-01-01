import React, { useState, useEffect, lazy, Suspense } from 'react';
import { RotateCw } from 'lucide-react';
import { getCarModelUrl } from '../utils/modelRegistry';
import Interactive360Stage from './Interactive360Stage';

const GlbModelViewer = lazy(() => import('./GlbModelViewer'));

export default function Car3DViewer({ car }) {
  const glbSrc = getCarModelUrl(car);
  const [glbFailed, setGlbFailed] = useState(false);

  useEffect(() => {
    setGlbFailed(false);
  }, [car?.id, glbSrc]);

  if (glbSrc && !glbFailed) {
    return (
      <Suspense
        fallback={
          <div className="viewer-3d-stage viewer-3d-stage--bright">
            <div className="viewer-3d-loading">
              <RotateCw size={24} className="spin" color="var(--gold)" />
              <span>Loading {car?.brand} {car?.model} 3D Model...</span>
            </div>
          </div>
        }
      >
        <GlbModelViewer car={car} glbSrc={glbSrc} onLoadError={() => setGlbFailed(true)} />
      </Suspense>
    );
  }

  return <Interactive360Stage car={car} />;
}
