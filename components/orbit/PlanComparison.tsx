import type { LedgerPlanSnapshot } from '@/lib/decisionVault';
import { formatUsdM } from '@/components/orbit/format';

const signed = (n: number | null, suffix = ''): string =>
  n === null ? '—' : `${n > 0 ? '+' : ''}${Math.round(n)}${suffix}`;

const signedUsdM = (n: number | null): string =>
  n === null ? '—' : `${n > 0 ? '+' : ''}${formatUsdM(n)}`;

function PlanMetrics({ plan, heading }: { plan: LedgerPlanSnapshot; heading: string }) {
  const metrics: Array<{ label: string; value: string }> = [
    {
      label: 'First Breach',
      value: plan.dtfb !== null ? `Day ${Math.round(plan.dtfb)}` : 'No breach in horizon',
    },
    {
      label: 'Supply Coverage',
      value: plan.coveragePct !== null ? `${plan.coveragePct.toFixed(1)}%` : '—',
    },
    {
      label: 'Incremental Cost',
      value: plan.incrementalCostUsd !== null ? formatUsdM(plan.incrementalCostUsd) : '—',
    },
    {
      label: 'Continuity Gain',
      value: plan.daysGained !== null ? signed(plan.daysGained, ' days') : '—',
    },
    {
      label: 'Confidence Rating',
      value: plan.confidenceLabel ?? 'Custom (Amended)',
    },
  ];

  return (
    <div className="border border-orbit-border bg-orbit-panel p-4 sm:p-5">
      <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-ink-faint border-b border-orbit-border pb-2">
        {heading}
      </h3>
      <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.label} className="border border-orbit-border/60 bg-orbit-bg/50 p-2.5 rounded-xs">
            <dt className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
              {m.label}
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-orbit-ink">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
      {plan.confidenceNote && (
        <p className="mt-3 text-[10px] text-orbit-ink-faint font-mono">{plan.confidenceNote}</p>
      )}
    </div>
  );
}

export default function PlanComparison({
  original,
  proposed,
}: {
  original: LedgerPlanSnapshot;
  proposed: LedgerPlanSnapshot;
}) {
  const dtfbDelta =
    original.dtfb !== null && proposed.dtfb !== null ? proposed.dtfb - original.dtfb : null;
  const coverageDelta =
    original.coveragePct !== null && proposed.coveragePct !== null
      ? proposed.coveragePct - original.coveragePct
      : null;
  const costDelta =
    original.incrementalCostUsd !== null && proposed.incrementalCostUsd !== null
      ? proposed.incrementalCostUsd - original.incrementalCostUsd
      : null;

  return (
    <section aria-labelledby="plan-comparison-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2
          id="plan-comparison-heading"
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          ORIGINAL SYSTEM PLAN VS AUTHORIZED AMENDMENT
        </h2>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-amber">
          Side-by-Side Audit
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PlanMetrics plan={original} heading="Original Recommendation" />
        <PlanMetrics plan={proposed} heading="Authorized Amended Plan" />
      </div>

      <div className="border-l-3 border-orbit-amber bg-orbit-panel-raised p-4 sm:p-5">
        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orbit-amber">
          AMENDMENT TRADE-OFF DELTA
        </h3>
        <p className="mt-1.5 text-xs sm:text-sm text-orbit-ink leading-relaxed">
          {signed(dtfbDelta ?? 0, ' days')} of physical continuity, {signed(coverageDelta ?? 0, ' pts')} of
          coverage and {signedUsdM(costDelta ?? 0)} incremental expenditure against the unamended baseline recommendation.
        </p>
      </div>
    </section>
  );
}
