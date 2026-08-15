'use client';

/**
 * Signature Transit Gap visualization — the visual fingerprint of ORBIT.
 * Consumes TransitGap from SolvedState only.
 */

import type { TransitGap } from '@/types/orbit';

export interface BlockedLaneView {
  headroomKbd: number;
  supplierGrade: string;
  apiGravity: number;
  facilityName: string;
  apiMax: number;
}

export default function TransitGapPanel({
  transitGap,
  blocked,
}: {
  transitGap: TransitGap;
  blocked: BlockedLaneView | null;
}) {
  const {
    disruptedTransitDays,
    replacementTransitDays,
    transitGapDays,
    admissibleReplacementKbd,
    blockedByslateKbd,
  } = transitGap;

  const maxDay = Math.max(replacementTransitDays * 1.12, disruptedTransitDays + 1, 1);
  const originalPct = (disruptedTransitDays / maxDay) * 100;
  const replacementPct = (replacementTransitDays / maxDay) * 100;
  const gapPct = Math.max(0, replacementPct - originalPct);

  return (
    <section aria-labelledby="transit-gap-heading" className="border border-orbit-border bg-orbit-panel">
      <div className="border-b border-orbit-border px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="transit-gap-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
          >
            The Transit Gap
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
            Physical arrival differential
          </span>
        </div>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
          Replacement cargoes take longer sea routes. Working tank stock is the only buffer
          that can span the arrival differential.
        </p>
      </div>

      {/* Signature numeric fingerprint */}
      <div className="grid grid-cols-1 divide-y divide-orbit-border border-b border-orbit-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Original disrupted flow
          </p>
          <p className="mt-2 font-display text-4xl tabular-nums text-orbit-ink sm:text-5xl">
            {disruptedTransitDays.toFixed(1)}
            <span className="ml-1 font-mono text-xs tracking-[0.12em] text-orbit-ink-faint">
              DAYS
            </span>
          </p>
        </div>
        <div className="bg-orbit-amber-soft px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-amber">
            Inventory must bridge
          </p>
          <p className="mt-2 font-display text-4xl tabular-nums text-orbit-amber sm:text-5xl">
            {transitGapDays.toFixed(1)}
            <span className="ml-1 font-mono text-xs tracking-[0.12em] text-orbit-amber/80">
              DAY GAP
            </span>
          </p>
        </div>
        <div className="px-5 py-5 sm:px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            Replacement flow
          </p>
          <p className="mt-2 font-display text-4xl tabular-nums text-orbit-ink sm:text-5xl">
            {replacementTransitDays.toFixed(1)}
            <span className="ml-1 font-mono text-xs tracking-[0.12em] text-orbit-ink-faint">
              DAYS
            </span>
          </p>
        </div>
      </div>

      {/* Timeline graphic */}
      <div className="px-5 py-6 sm:px-8 sm:py-8">
        <svg
          viewBox="0 0 800 140"
          className="h-auto w-full"
          role="img"
          aria-label={`Transit gap of ${transitGapDays.toFixed(1)} days between disrupted and replacement arrivals`}
        >
          {/* Axis */}
          <line x1="40" y1="100" x2="760" y2="100" stroke="var(--orbit-border-strong)" strokeWidth="1" />

          {/* Original bar */}
          <rect
            x="40"
            y="36"
            width={(originalPct / 100) * 720}
            height="18"
            fill="var(--orbit-ink-dim)"
            opacity="0.35"
          />
          <text x="40" y="28" fill="var(--orbit-ink-faint)" fontSize="10" fontFamily="var(--font-orbit-mono)" letterSpacing="0.12em">
            ORIGINAL FLOW
          </text>
          <text
            x={40 + (originalPct / 100) * 720 - 4}
            y="50"
            textAnchor="end"
            fill="var(--orbit-ink)"
            fontSize="11"
            fontFamily="var(--font-orbit-mono)"
          >
            {disruptedTransitDays.toFixed(1)}d
          </text>

          {/* Gap band */}
          <rect
            x={40 + (originalPct / 100) * 720}
            y="68"
            width={(gapPct / 100) * 720}
            height="22"
            fill="var(--orbit-amber)"
            opacity="0.2"
          />
          <line
            x1={40 + (originalPct / 100) * 720}
            x2={40 + (replacementPct / 100) * 720}
            y1="79"
            y2="79"
            stroke="var(--orbit-amber)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <text
            x={40 + ((originalPct + replacementPct) / 200) * 720}
            y="84"
            textAnchor="middle"
            fill="var(--orbit-amber)"
            fontSize="11"
            fontFamily="var(--font-orbit-mono)"
            fontWeight="600"
          >
            GAP {transitGapDays.toFixed(1)}d
          </text>

          {/* Replacement bar */}
          <rect
            x="40"
            y="108"
            width={(replacementPct / 100) * 720}
            height="18"
            fill="var(--orbit-amber)"
            opacity="0.35"
          />
          <text x="40" y="130" fill="var(--orbit-ink-faint)" fontSize="10" fontFamily="var(--font-orbit-mono)" letterSpacing="0.12em">
            REPLACEMENT FLOW
          </text>
          <text
            x={40 + (replacementPct / 100) * 720 - 4}
            y="122"
            textAnchor="end"
            fill="var(--orbit-amber)"
            fontSize="11"
            fontFamily="var(--font-orbit-mono)"
          >
            {replacementTransitDays.toFixed(1)}d
          </text>
        </svg>

        <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
          Tank inventory must physically bridge this {transitGapDays.toFixed(1)}-day window
        </p>
      </div>

      {/* Slate volume split */}
      <div className="flex flex-col gap-4 border-t border-orbit-border px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <dl className="flex flex-wrap gap-8">
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Reachable replacement
            </dt>
            <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-orbit-green">
              {admissibleReplacementKbd.toFixed(1)} kbd
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Blocked on slate
            </dt>
            <dd className="mt-0.5 font-mono text-base font-semibold tabular-nums text-orbit-red">
              {blockedByslateKbd.toFixed(1)} kbd
            </dd>
          </div>
        </dl>

        {blocked && (
          <p className="max-w-md text-xs leading-relaxed text-orbit-ink-dim sm:text-right">
            <span className="font-semibold text-orbit-red">{blocked.headroomKbd.toFixed(1)} kbd</span> of{' '}
            {blocked.supplierGrade} ({blocked.apiGravity.toFixed(1)}° API) exceeds{' '}
            {blocked.facilityName}&apos;s ≤{blocked.apiMax.toFixed(1)}° API envelope.
          </p>
        )}
      </div>
    </section>
  );
}
