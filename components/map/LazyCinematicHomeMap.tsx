'use client';

/**
 * Defers MapLibre + framer-motion home hero until after first shell paint.
 */

import dynamic from 'next/dynamic';
import type { SolvedState } from '@/types/orbit';

function HeroPlaceholder() {
  return (
    <section
      className="relative flex h-[min(92vh,900px)] w-full items-end overflow-hidden border border-orbit-border bg-orbit-map-water sm:items-center"
      aria-busy="true"
      aria-label="Loading cinematic map"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-orbit-bg/90 via-orbit-bg/35 to-transparent" />
      <div className="relative z-10 max-w-xl p-5 sm:p-10 lg:p-14">
        <div className="flex flex-wrap gap-2">
          <span className="orbit-badge orbit-badge-red">Hormuz disrupted</span>
          <span className="orbit-badge orbit-badge-amber">Loading geography…</span>
        </div>
        <h1 className="mt-5 font-display text-4xl leading-[1.05] text-orbit-ink sm:text-5xl lg:text-6xl">
          When Hormuz closes,
          <br />
          <span className="text-orbit-amber">the clock starts.</span>
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-orbit-ink-dim sm:text-base">
          Preparing the local operations map…
        </p>
      </div>
    </section>
  );
}

const CinematicHomeMap = dynamic(() => import('@/components/map/CinematicHomeMap'), {
  ssr: false,
  loading: () => <HeroPlaceholder />,
});

export default function LazyCinematicHomeMap({ solved }: { solved: SolvedState }) {
  return <CinematicHomeMap solved={solved} />;
}
