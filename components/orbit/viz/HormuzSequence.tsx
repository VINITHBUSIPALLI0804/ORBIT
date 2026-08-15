'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { SolvedState } from '@/types/orbit';

type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const PHASE_MS = 1100;
const TOTAL_PHASES = 6;

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerReducedMotion() {
  return false;
}

/**
 * Skippable cinematic opening: World → Hormuz → Disruption → Transit Gap → DTFB.
 * SVG/CSS only; respects prefers-reduced-motion.
 */
export default function HormuzSequence({
  solved,
  onComplete,
}: {
  solved: SolvedState;
  onComplete?: () => void;
}) {
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );

  const [phase, setPhase] = useState<Phase>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? (TOTAL_PHASES as Phase)
      : 0,
  );

  const dtfb =
    solved.daysToFirstBreach !== null ? Math.round(solved.daysToFirstBreach) : null;
  const gap = solved.transitGap.transitGapDays;
  const disrupted = solved.transitGap.disruptedTransitDays;
  const replacement = solved.transitGap.replacementTransitDays;

  // Jump to end when reduced-motion becomes preferred.
  const effectivePhase = reduced ? (TOTAL_PHASES as Phase) : phase;

  useEffect(() => {
    if (reduced || phase >= TOTAL_PHASES) return;
    const t = window.setTimeout(() => {
      setPhase((p) => (p < TOTAL_PHASES ? ((p + 1) as Phase) : p));
    }, PHASE_MS);
    return () => window.clearTimeout(t);
  }, [phase, reduced]);

  useEffect(() => {
    if (effectivePhase >= TOTAL_PHASES) onComplete?.();
  }, [effectivePhase, onComplete]);

  const skip = useCallback(() => {
    setPhase(TOTAL_PHASES as Phase);
  }, []);

  const labels = useMemo(
    () => [
      'World view',
      'Strait of Hormuz',
      'Corridor disrupted',
      'Routes divert',
      'Transit Gap opens',
      'First breach clock',
      'Ready',
    ],
    [],
  );

  const showSkip = effectivePhase < TOTAL_PHASES && !reduced;
  const viewPhase = effectivePhase;

  return (
    <section
      aria-label="ORBIT opening sequence"
      className="relative overflow-hidden border border-orbit-border bg-orbit-panel orbit-animate-fade-up"
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,var(--orbit-amber-soft),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(var(--orbit-map-grid) 1px, transparent 1px), linear-gradient(90deg, var(--orbit-map-grid) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:p-10">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-orbit-border bg-orbit-map-water">
          <svg
            viewBox="0 0 800 500"
            className="h-full w-full"
            role="img"
            aria-label="Regional map sequence around the Strait of Hormuz"
          >
            <path
              d="M40 80 L220 60 L280 120 L260 220 L180 280 L60 240 Z"
              fill="var(--orbit-map-land)"
              opacity={viewPhase >= 0 ? 0.9 : 0.3}
            />
            <path
              d="M300 40 L520 30 L580 100 L540 200 L420 240 L320 160 Z"
              fill="var(--orbit-map-land)"
              opacity={viewPhase >= 0 ? 0.85 : 0.3}
            />
            <path
              d="M560 220 L760 200 L780 320 L700 420 L540 380 Z"
              fill="var(--orbit-map-land)"
              opacity={viewPhase >= 0 ? 0.9 : 0.3}
            />
            <path
              d="M120 300 L280 280 L340 360 L300 450 L140 430 Z"
              fill="var(--orbit-map-land)"
              opacity={0.7}
            />

            <circle
              cx="390"
              cy="210"
              r={viewPhase >= 1 ? 28 : 8}
              fill="none"
              stroke="var(--orbit-amber)"
              strokeWidth={viewPhase >= 1 ? 1.5 : 0}
              opacity={viewPhase >= 1 ? 0.9 : 0}
              className="transition-all duration-700"
            />
            <circle
              cx="390"
              cy="210"
              r="5"
              fill="var(--orbit-red)"
              opacity={viewPhase >= 2 ? 1 : 0.2}
              className="transition-opacity duration-500"
            />
            <text
              x="390"
              y="185"
              textAnchor="middle"
              fill="var(--orbit-amber)"
              fontSize="11"
              fontFamily="var(--font-orbit-mono)"
              letterSpacing="0.12em"
              opacity={viewPhase >= 1 ? 1 : 0}
            >
              HORMUZ
            </text>

            <path
              d="M280 200 C320 190, 360 200, 390 210 C430 225, 480 240, 560 280"
              fill="none"
              stroke="var(--orbit-route-disrupted)"
              strokeWidth={viewPhase >= 2 ? 3 : 1.5}
              strokeDasharray={viewPhase >= 2 ? '8 6' : '0'}
              opacity={viewPhase >= 0 ? (viewPhase >= 2 ? 0.95 : 0.35) : 0}
              className={viewPhase >= 2 && viewPhase < 4 ? 'orbit-route-flow' : ''}
            />

            <path
              d="M160 360 C260 340, 380 300, 560 300 C620 310, 680 340, 720 360"
              fill="none"
              stroke="var(--orbit-route-replacement)"
              strokeWidth="2.5"
              strokeDasharray="6 5"
              opacity={viewPhase >= 3 ? 0.95 : 0}
              className={viewPhase >= 3 ? 'orbit-route-flow' : ''}
            />
            <path
              d="M80 380 C200 400, 360 360, 560 320"
              fill="none"
              stroke="var(--orbit-route-replacement)"
              strokeWidth="2"
              strokeDasharray="4 6"
              opacity={viewPhase >= 3 ? 0.7 : 0}
              className={viewPhase >= 3 ? 'orbit-route-flow' : ''}
            />

            {viewPhase >= 4 && (
              <g>
                <line
                  x1="300"
                  y1="430"
                  x2="520"
                  y2="430"
                  stroke="var(--orbit-amber)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <line x1="300" y1="420" x2="300" y2="440" stroke="var(--orbit-amber)" strokeWidth="2" />
                <line x1="520" y1="420" x2="520" y2="440" stroke="var(--orbit-amber)" strokeWidth="2" />
                <text
                  x="410"
                  y="455"
                  textAnchor="middle"
                  fill="var(--orbit-amber)"
                  fontSize="12"
                  fontFamily="var(--font-orbit-mono)"
                >
                  TRANSIT GAP · {gap.toFixed(1)}d
                </text>
                <text
                  x="300"
                  y="415"
                  textAnchor="middle"
                  fill="var(--orbit-ink-dim)"
                  fontSize="10"
                  fontFamily="var(--font-orbit-mono)"
                >
                  {disrupted.toFixed(1)}d
                </text>
                <text
                  x="520"
                  y="415"
                  textAnchor="middle"
                  fill="var(--orbit-ink-dim)"
                  fontSize="10"
                  fontFamily="var(--font-orbit-mono)"
                >
                  {replacement.toFixed(1)}d
                </text>
              </g>
            )}

            <circle cx="620" cy="300" r="4" fill="var(--orbit-ink)" opacity={0.8} />
            <text
              x="635"
              y="304"
              fill="var(--orbit-ink-dim)"
              fontSize="10"
              fontFamily="var(--font-orbit-mono)"
            >
              INDIA DEMAND
            </text>
          </svg>
        </div>

        <div className="flex flex-col justify-center gap-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-amber">
              Opening · {labels[Math.min(viewPhase, labels.length - 1)]}
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.1] text-orbit-ink sm:text-4xl lg:text-5xl">
              When Hormuz closes,
              <br />
              <span className="text-orbit-amber">the clock starts.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-orbit-ink-dim sm:text-base">
              Existing cargoes keep moving. Replacement cargoes take longer. Inventory bridges
              the Transit Gap — until a facility hits minimum run.
            </p>
          </div>

          <div
            className={`border border-orbit-border bg-orbit-panel-raised p-4 transition-opacity duration-500 ${
              viewPhase >= 5 ? 'opacity-100' : 'opacity-40'
            }`}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
              Days to First Breach
            </p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-5xl tabular-nums text-orbit-ink sm:text-6xl">
                {dtfb ?? '—'}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-orbit-ink-dim">
                DAYS
              </span>
            </p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-red">
              {solved.bindingConstraint}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/command"
              className="border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--orbit-bg)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
            >
              Enter Command →
            </Link>
            {showSkip && (
              <button
                type="button"
                onClick={skip}
                className="border border-orbit-border-strong px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-dim transition-colors hover:border-orbit-amber hover:text-orbit-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
              >
                Skip sequence
              </button>
            )}
          </div>

          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: TOTAL_PHASES + 1 }).map((_, i) => (
              <span
                key={i}
                className={`h-0.5 flex-1 transition-colors ${
                  i <= viewPhase ? 'bg-orbit-amber' : 'bg-orbit-border'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
