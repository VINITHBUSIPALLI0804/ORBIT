import type { LedgerPlanSnapshot } from '@/lib/decisionVault';
import { formatUsdM } from '@/components/orbit/format';

const signed = (n: number | null, suffix = ''): string =>
  n === null ? '—' : `${n > 0 ? '+' : ''}${Math.round(n)}${suffix}`;

const signedUsdM = (n: number | null): string =>
  n === null ? '—' : `${n > 0 ? '+' : ''}${formatUsdM(n)}`;

function PlanMetrics({ plan, heading }: { plan: LedgerPlanSnapshot; heading: string }) {
  const metrics: Array<{ label: string; value: string }> = [
    {
      label: 'First breach',
      value: plan.dtfb !== null ? `day ${Math.round(plan.dtfb)}` : 'No breach in horizon',
    },
    {
      label: 'Coverage',
      value: plan.coveragePct !== null ? `${plan.coveragePct.toFixed(1)}%` : '—',
    },
    {
      label: 'Incremental cost',
      value: plan.incrementalCostUsd !== null ? formatUsdM(plan.incrementalCostUsd) : '—',
    },
    {
      label: 'Days gained',
      value: plan.daysGained !== null ? signed(plan.daysGained) : '—',
    },
    {
      label: 'Confidence',
      value: plan.confidenceLabel ?? '—',
    },
  ];

  return (
    <div>
      <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint">
        {heading}
      </h3>
      <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.label} className="bg-orbit-panel px-4 py-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              {m.label}
            </dt>
            <dd className="mt-1 text-base font-medium tabular-nums tracking-tight text-orbit-ink">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
      {plan.confidenceNote && (
        <p className="mt-3 text-xs leading-relaxed text-orbit-ink-faint">{plan.confidenceNote}</p>
      )}
    </div>
  );
}

/**
 * ORIGINAL RECOMMENDATION vs APPROVED AMENDED PLAN, side by side, with the
 * real deltas between them. The original recommendation is never overwritten —
 * an amendment is a separate record on the same decision.
 */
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
    <section aria-labelledby="plan-comparison-heading">
      <h2
        id="plan-comparison-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Original vs approved
      </h2>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <PlanMetrics plan={original} heading="Original recommendation" />
        <PlanMetrics plan={proposed} heading="Approved amended plan" />
      </div>

      <div className="mt-6 border-l-2 border-orbit-amber pl-4">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
          Trade-off
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
          {signed(dtfbDelta ?? 0, ' days')} of continuity, {signed(coverageDelta ?? 0, ' pts')} of
          coverage and {signedUsdM(costDelta ?? 0)} of incremental cost against the untouched
          recommendation.
        </p>
      </div>
    </section>
  );
}
