import React, { useState, useEffect, lazy, Suspense } from 'react';
import { RotateCw } from 'lucide-react';
import { getCarModelUrl } from '../utils/modelRegistry';

const GlbModelViewer = lazy(() => import('./GlbModelViewer'));
const ThreeCarShowroom = lazy(() => import('./ThreeCarShowroom'));

export default function Car3DViewer({ car }) {
  const glbSrc = getCarModelUrl(car);
  const [glbFailed, setGlbFailed] = useState(false);

  useEffect(() => {
    setGlbFailed(false);
  }, [car?.id, glbSrc]);

  const useGlb = Boolean(glbSrc && !glbFailed);

  return (
    <Suspense
      fallback={
        <div className="viewer-3d-stage">
          <div className="viewer-3d-loading">
            <RotateCw size={24} className="spin" color="var(--gold)" />
            <span>Loading {car?.brand} {car?.model} 3D Studio...</span>
          </div>
        </div>
      }
    >
      {useGlb ? (
        <GlbModelViewer car={car} glbSrc={glbSrc} onLoadError={() => setGlbFailed(true)} />
      ) : (
        <ThreeCarShowroom car={car} />
      )}
    </Suspense>
  );
}
