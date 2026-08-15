'use client';

/**
 * Code-splits MapLibre so route shells / thesis chrome can hydrate
 * without parsing the full WebGL stack on the critical path.
 */

import dynamic from 'next/dynamic';
import type { OrbitMapProps } from '@/components/map/OrbitMap';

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

const OrbitMap = dynamic(() => import('@/components/map/OrbitMap'), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

export default function LazyOrbitMap(props: OrbitMapProps) {
  return <OrbitMap {...props} />;
}

export type { MapSelection, OrbitMapCamera, OrbitMapProps } from '@/components/map/OrbitMap';
