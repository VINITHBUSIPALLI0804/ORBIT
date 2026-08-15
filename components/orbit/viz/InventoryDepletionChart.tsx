'use client';

import { useId, useMemo } from 'react';
import type { FacilityState, SolvedState } from '@/types/orbit';

/**
 * Inventory depletion curve from solver FacilityState.series.
 * Breach day is marked when present — no fabricated series.
 */
export default function InventoryDepletionChart({
  solved,
  facilityId,
  height = 220,
}: {
  solved: SolvedState;
  facilityId?: string | null;
  height?: number;
}) {
  const gradId = useId();

  const facility: FacilityState | undefined = useMemo(() => {
    if (facilityId) {
      return solved.facilityStates.find((f) => f.facilityId === facilityId);
    }
    return (
      solved.facilityStates.find((f) => f.facilityId === solved.bindingFacilityId) ??
      solved.facilityStates.find((f) => f.atRisk) ??
      solved.facilityStates[0]
    );
  }, [solved, facilityId]);

  const chart = useMemo(() => {
    if (!facility || facility.series.length === 0) return null;

    const series = facility.series;
    const w = 640;
    const h = height;
    const pad = { t: 16, r: 16, b: 28, l: 44 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;

    const maxDay = Math.max(...series.map((p) => p.day), 1);
    const maxInv = Math.max(...series.map((p) => p.usableInventoryKbbl), 1);

    const xOf = (day: number) => pad.l + (day / maxDay) * innerW;
    const yOf = (v: number) => pad.t + innerH - (v / maxInv) * innerH;

    const line = series
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.day).toFixed(1)} ${yOf(p.usableInventoryKbbl).toFixed(1)}`)
      .join(' ');

    const area =
      `${line} L ${xOf(series[series.length - 1].day).toFixed(1)} ${yOf(0).toFixed(1)} ` +
      `L ${xOf(series[0].day).toFixed(1)} ${yOf(0).toFixed(1)} Z`;

    const breachX =
      facility.breachDay !== null ? xOf(facility.breachDay) : null;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: yOf(maxInv * t),
      label: Math.round(maxInv * t),
    }));

    return { w, h, line, area, breachX, yTicks, maxDay, pad, xOf, facility };
  }, [facility, height]);

  if (!chart) {
    return (
      <div className="border border-orbit-border bg-orbit-panel p-5 text-sm text-orbit-ink-dim">
        No inventory series available for this solve.
      </div>
    );
  }

  return (
    <section
      aria-labelledby="inventory-chart-heading"
      className="border border-orbit-border bg-orbit-panel"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-orbit-border px-5 py-3">
        <div>
          <h3
            id="inventory-chart-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-amber"
          >
            Inventory Depletion
          </h3>
          <p className="mt-0.5 text-xs text-orbit-ink-dim">{chart.facility.name}</p>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Usable inventory · kbbl · solver series
        </p>
      </div>

      <div className="p-3 sm:p-4">
        <svg
          viewBox={`0 0 ${chart.w} ${chart.h}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Usable inventory over time for ${chart.facility.name}`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--orbit-amber)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--orbit-amber)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {chart.yTicks.map((t) => (
            <g key={t.label}>
              <line
                x1={chart.pad.l}
                x2={chart.w - chart.pad.r}
                y1={t.y}
                y2={t.y}
                stroke="var(--orbit-border)"
                strokeWidth="1"
              />
              <text
                x={chart.pad.l - 8}
                y={t.y + 3}
                textAnchor="end"
                fill="var(--orbit-ink-faint)"
                fontSize="10"
                fontFamily="var(--font-orbit-mono)"
              >
                {t.label}
              </text>
            </g>
          ))}

          <path d={chart.area} fill={`url(#${gradId})`} />
          <path
            d={chart.line}
            fill="none"
            stroke="var(--orbit-amber)"
            strokeWidth="2.25"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {chart.breachX !== null && (
            <g>
              <line
                x1={chart.breachX}
                x2={chart.breachX}
                y1={chart.pad.t}
                y2={chart.h - chart.pad.b}
                stroke="var(--orbit-red)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text
                x={chart.breachX + 6}
                y={chart.pad.t + 12}
                fill="var(--orbit-red)"
                fontSize="10"
                fontFamily="var(--font-orbit-mono)"
                letterSpacing="0.08em"
              >
                BREACH D{Math.round(chart.facility.breachDay!)}
              </text>
            </g>
          )}

          <text
            x={chart.pad.l}
            y={chart.h - 6}
            fill="var(--orbit-ink-faint)"
            fontSize="10"
            fontFamily="var(--font-orbit-mono)"
          >
            Day 0
          </text>
          <text
            x={chart.w - chart.pad.r}
            y={chart.h - 6}
            textAnchor="end"
            fill="var(--orbit-ink-faint)"
            fontSize="10"
            fontFamily="var(--font-orbit-mono)"
          >
            Day {chart.maxDay}
          </text>
        </svg>
      </div>
    </section>
  );
}
