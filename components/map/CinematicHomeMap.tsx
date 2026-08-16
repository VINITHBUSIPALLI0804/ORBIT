'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import type { SolvedState } from '@/types/orbit';
import network from '@/data/network';
import OrbitMap, { type OrbitMapCamera } from '@/components/map/OrbitMap';
import { HORMUZ } from '@/data/presentationCoords';

type Beat = 0 | 1 | 2 | 3 | 4 | 5;

const BEAT_MS = 1600;

/**
 * Cinematic home introduction on a real-world MapLibre surface.
 */
export default function CinematicHomeMap({ solved }: { solved: SolvedState }) {
  const reduce = useReducedMotion();
  const [beat, setBeat] = useState<Beat>(reduce ? 5 : 0);
  const [infoBarVisible, setInfoBarVisible] = useState(true);

  useEffect(() => {
    if (reduce) return;
    if (beat >= 5) return;
    const t = window.setTimeout(() => setBeat((b) => (b + 1) as Beat), BEAT_MS);
    return () => window.clearTimeout(t);
  }, [beat, reduce]);

  const camera: OrbitMapCamera = useMemo(() => {
    if (beat <= 0) return { center: [40, 15], zoom: 1.6, pitch: 0 };
    if (beat === 1) return { center: [HORMUZ.lng, HORMUZ.lat], zoom: 4.6, pitch: 20 };
    if (beat === 2) return { center: [HORMUZ.lng, HORMUZ.lat], zoom: 5.4, pitch: 30 };
    if (beat === 3) return { center: [62, 22], zoom: 3.8, pitch: 15 };
    return { center: [68, 20], zoom: 4.2, pitch: 10 };
  }, [beat]);

  const dtfb =
    solved.daysToFirstBreach !== null ? Math.round(solved.daysToFirstBreach) : null;

  return (
    <section className="relative h-[min(92vh,900px)] w-full overflow-hidden border border-orbit-border">
      <OrbitMap
        network={network}
        solved={solved}
        camera={camera}
        cameraKey={beat}
        interactive={beat >= 4}
        showParticles
        className="absolute inset-0 h-full w-full"
        onToggleInfoBar={() => setInfoBarVisible(v => !v)}
        infoBarVisible={infoBarVisible}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-orbit-bg/90 via-orbit-bg/35 to-transparent" />

      <div className="absolute inset-0 z-10 flex flex-col justify-end p-5 sm:justify-center sm:p-10 lg:p-14">
        <div className="pointer-events-auto max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-wrap gap-2">
              <span className="orbit-badge orbit-badge-red">Hormuz disrupted</span>
              <span className="orbit-badge orbit-badge-amber">
                {solved.scenario.durationDays}-day closure
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl leading-[1.05] text-orbit-ink sm:text-5xl lg:text-6xl">
              When Hormuz closes,
              <br />
              <span className="text-orbit-amber">the clock starts.</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-orbit-ink-dim sm:text-base">
              Existing cargoes keep moving. Replacement cargoes take longer. Inventory bridges the
              Transit Gap — until a facility hits minimum sustainable run.
            </p>
          </motion.div>

          <motion.div
            className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: beat >= 2 ? 1 : 0.35 }}
            transition={{ duration: 0.4 }}
          >
            <div className="border border-orbit-border bg-orbit-glass p-3 backdrop-blur-md">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
                Days to first breach
              </p>
              <p className="mt-1 font-display text-4xl tabular-nums text-orbit-ink">{dtfb ?? '—'}</p>
            </div>
            <div className="border border-orbit-border bg-orbit-glass p-3 backdrop-blur-md">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
                Transit gap
              </p>
              <p className="mt-1 font-display text-4xl tabular-nums text-orbit-amber">
                {solved.transitGap.transitGapDays.toFixed(1)}
              </p>
            </div>
            <div className="col-span-2 border border-orbit-border bg-orbit-glass p-3 backdrop-blur-md sm:col-span-1">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-orbit-ink-faint">
                Binding constraint
              </p>
              <p className="mt-1 text-xs font-medium leading-snug text-orbit-red sm:text-sm">
                {solved.bindingConstraint}
              </p>
            </div>
          </motion.div>

          <motion.div
            className="mt-6 flex flex-wrap gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: beat >= 4 ? 1 : 0.4 }}
          >
            <Link
              href="/command"
              className="border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--orbit-bg)]"
            >
              Enter Command →
            </Link>
            <Link
              href="/network"
              className="border border-orbit-border-strong px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-dim hover:text-orbit-ink"
            >
              Inspect Network
            </Link>
            {beat < 5 && !reduce && (
              <button
                type="button"
                onClick={() => setBeat(5)}
                className="border border-orbit-border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-faint hover:text-orbit-ink"
              >
                Skip
              </button>
            )}
          </motion.div>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-orbit-ink-faint">
            Command → Network → Scenario → Decide → Ledger
          </p>
        </div>
      </div>
    </section>
  );
}
