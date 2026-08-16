'use client';

import { useRef, useImperativeHandle, forwardRef } from 'react';
import dynamic from 'next/dynamic';
import type { OrbitMapProps, MapSelection, OrbitMapCamera, OrbitMapRef } from '@/components/map/OrbitMap';

function MapPlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center bg-orbit-map-water ${className ?? 'absolute inset-0'}`}
      aria-busy="true"
      aria-label="Loading map"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
        Loading map…
      </p>
    </div>
  );
}

const OrbitMap = dynamic(() => import('@/components/map/OrbitMap').then(mod => mod.default), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

const LazyOrbitMap = forwardRef<OrbitMapRef, OrbitMapProps>((props, ref) => {
  const mapRef = useRef<OrbitMapRef>(null);

  useImperativeHandle(ref, () => ({
    flyToHormuz: () => {
      mapRef.current?.flyToHormuz?.();
    },
    refreshMap: () => {
      mapRef.current?.refreshMap?.();
    },
  }), []);

  return <OrbitMap {...props} ref={mapRef} />;
});

LazyOrbitMap.displayName = 'LazyOrbitMap';

export default LazyOrbitMap;

export type { MapSelection, OrbitMapCamera, OrbitMapProps } from '@/components/map/OrbitMap';
