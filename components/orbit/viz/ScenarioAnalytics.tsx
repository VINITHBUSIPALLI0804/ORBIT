'use client';

import type { Recommendation, SolvedState } from '@/types/orbit';
import { formatUsdM, formatPct } from '@/components/orbit/format';

/**
 * Minimal horizontal bar chart for scenario / strategy comparisons.
 * Values are pre-computed by the solver — this only scales for display.
 */
export function CompareBars({
  title,
  subtitle,
  items,
  formatValue,
  accent = 'amber',
}: {
  title: string;
  subtitle?: string;
  items: { id: string; label: string; value: number; highlight?: boolean }[];
  formatValue: (v: number) => string;
  accent?: 'amber' | 'red' | 'green' | 'ink';
}) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1);
  const color =
    accent === 'red'
      ? 'bg-orbit-red'
      : accent === 'green'
        ? 'bg-orbit-green'
        : accent === 'ink'
          ? 'bg-orbit-ink-dim'
          : 'bg-orbit-amber';

  return (
    <section className="border border-orbit-border bg-orbit-panel p-5">
      <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-amber">
        {title}
      </h3>
      {subtitle && <p className="mt-1 text-xs text-orbit-ink-dim">{subtitle}</p>}
      <ul className="mt-5 space-y-3">
        {items.map((item) => {
          const pct = (Math.abs(item.value) / max) * 100;
          return (
            <li key={item.id}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span
                  className={`text-xs ${item.highlight ? 'font-semibold text-orbit-ink' : 'text-orbit-ink-dim'}`}
                >
                  {item.label}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-orbit-ink">
                  {formatValue(item.value)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden bg-orbit-panel-subtle">
                <div
                  className={`h-full transition-[width] duration-500 ease-out ${color} ${
                    item.highlight ? 'opacity-100' : 'opacity-70'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ScenarioAnalytics({
  solved,
  sweep,
  allSolved,
}: {
  solved: SolvedState;
  sweep: { id: string; label: string; durationDays: number; dtfb: number | null }[];
  allSolved: {
    id: string;
    label: string;
    coverage: number;
    cost: number;
    dtfb: number | null;
  }[];
}) {
  const strategies = solved.recommendations;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <CompareBars
        title="DTFB by Scenario Duration"
        subtitle="Days to first breach across authored horizons"
        accent="red"
        formatValue={(v) => (Number.isFinite(v) ? `${Math.round(v)}d` : '—')}
        items={sweep.map((s) => ({
          id: s.id,
          label: `${s.durationDays}d · ${s.label}`,
          value: s.dtfb ?? 0,
          highlight: s.id === solved.scenario.id,
        }))}
      />
      <CompareBars
        title="Supply Coverage by Scenario"
        subtitle="Solver supplyCoveragePct"
        accent="green"
        formatValue={(v) => formatPct(v)}
        items={allSolved.map((s) => ({
          id: s.id,
          label: s.label,
          value: s.coverage,
          highlight: s.id === solved.scenario.id,
        }))}
      />
      <CompareBars
        title="Incremental Cost by Scenario"
        subtitle="Do-nothing stress cost from solve()"
        accent="amber"
        formatValue={(v) => formatUsdM(v)}
        items={allSolved.map((s) => ({
          id: s.id,
          label: s.label,
          value: s.cost,
          highlight: s.id === solved.scenario.id,
        }))}
      />
      <StrategyCostContinuity strategies={strategies} />
    </div>
  );
}

function StrategyCostContinuity({ strategies }: { strategies: Recommendation[] }) {
  const maxCost = Math.max(...strategies.map((s) => s.incrementalCostUsd), 1);
  const maxGain = Math.max(...strategies.map((s) => s.daysGained), 1);

  return (
    <section className="border border-orbit-border bg-orbit-panel p-5">
      <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-amber">
        Strategy · Continuity vs Cost
      </h3>
      <p className="mt-1 text-xs text-orbit-ink-dim">
        Bubble size ≈ days gained. Position from solver ranking outputs.
      </p>
      <div className="relative mt-4 h-52 border border-orbit-border-subtle bg-orbit-bg/40">
        <svg viewBox="0 0 400 200" className="h-full w-full" role="img" aria-label="Strategy cost versus continuity">
          <line x1="40" y1="170" x2="380" y2="170" stroke="var(--orbit-border)" />
          <line x1="40" y1="20" x2="40" y2="170" stroke="var(--orbit-border)" />
          <text x="210" y="192" textAnchor="middle" fill="var(--orbit-ink-faint)" fontSize="9" fontFamily="var(--font-orbit-mono)">
            INCREMENTAL COST →
          </text>
          <text
            x="14"
            y="100"
            textAnchor="middle"
            fill="var(--orbit-ink-faint)"
            fontSize="9"
            fontFamily="var(--font-orbit-mono)"
            transform="rotate(-90 14 100)"
          >
            DAYS GAINED →
          </text>
          {strategies.map((s) => {
            const x = 40 + (s.incrementalCostUsd / maxCost) * 320;
            const y = 170 - (s.daysGained / maxGain) * 140;
            const r = 6 + (s.daysGained / maxGain) * 14;
            return (
              <g key={s.id}>
                <circle
                  cx={x}
                  cy={y}
                  r={r}
                  fill={s.rank === 1 ? 'var(--orbit-amber)' : 'var(--orbit-ink-dim)'}
                  fillOpacity={s.rank === 1 ? 0.85 : 0.35}
                  stroke={s.rank === 1 ? 'var(--orbit-amber)' : 'var(--orbit-border-strong)'}
                  strokeWidth="1.25"
                />
                <text
                  x={x}
                  y={y - r - 4}
                  textAnchor="middle"
                  fill="var(--orbit-ink-dim)"
                  fontSize="8"
                  fontFamily="var(--font-orbit-mono)"
                >
                  #{s.rank}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="mt-3 space-y-1">
        {strategies.slice(0, 4).map((s) => (
          <li
            key={s.id}
            className="flex justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-orbit-ink-dim"
          >
            <span className={s.rank === 1 ? 'text-orbit-amber' : ''}>
              #{s.rank} {s.strategyName}
            </span>
            <span className="tabular-nums">
              +{s.daysGained}d · {formatUsdM(s.incrementalCostUsd)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
