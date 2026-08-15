import Link from 'next/link';
import { formatUsdM } from '@/components/orbit/format';
import type { SolvedState } from '@/types/orbit';
import type { PrototypeDecisionRecord } from '@/lib/decisionVault';

const labelClass = 'font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint';
const valueClass = 'mt-0.5 font-mono text-lg tabular-nums text-orbit-ink';
const primaryLink =
  'inline-block border border-orbit-amber bg-orbit-amber px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-orbit-bg hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

/**
 * Current response + decision status. A recommendation is always shown as a
 * recommendation; only a record written by /decide can be shown as approved.
 * When no session decision exists the panel offers the top recommendation and
 * points at the Decision Engine — it never implies that recommendation is
 * approved.
 */
export default function CommandResponse({
  record,
  solved,
}: {
  record: PrototypeDecisionRecord | null;
  solved: SolvedState;
}) {
  const top = solved.recommendations[0];
  const approved = record?.status === 'approved';
  const rejected = record?.status === 'rejected';
  const amended = !!record?.amended;
  const proposed = record?.proposed ?? null;

  const statusChips: Array<{ key: string; label: string; active: boolean }> = [
    { key: 'recommended', label: 'Recommended', active: true },
    { key: 'amended', label: 'Amended', active: amended },
    { key: 'approved', label: 'Approved', active: approved },
    { key: 'rejected', label: 'Rejected', active: rejected },
  ];

  return (
    <section
      aria-labelledby="current-response-heading"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <h2
          id="current-response-heading"
          className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
        >
          Current response
        </h2>
        <ul className="flex flex-wrap gap-1.5" aria-label="Decision status">
          {statusChips.map((c) => (
            <li
              key={c.key}
              className={[
                'rounded-sm border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em]',
                c.active
                  ? 'border-orbit-amber/50 bg-orbit-amber/10 text-orbit-amber'
                  : 'border-orbit-border text-orbit-ink-faint',
              ].join(' ')}
            >
              {c.label}
            </li>
          ))}
        </ul>
      </div>

      {approved && proposed ? (
        <div className="mt-4">
          <p className="font-mono text-lg uppercase tracking-[0.1em] text-orbit-amber">
            {proposed.strategyName}
          </p>
          {amended && (
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-faint">
              Approved as amended
            </p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-orbit-border pt-4 sm:grid-cols-3">
            <div>
              <dt className={labelClass}>Projected DTFB</dt>
              <dd className={valueClass}>
                {proposed.dtfb !== null ? `${Math.round(proposed.dtfb)} days` : '—'}
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Coverage</dt>
              <dd className={valueClass}>
                {proposed.coveragePct !== null ? `${proposed.coveragePct.toFixed(1)}%` : '—'}
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Cost</dt>
              <dd className={valueClass}>
                {proposed.incrementalCostUsd !== null ? formatUsdM(proposed.incrementalCostUsd) : '—'}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-3 border-t border-orbit-border pt-4">
            <Link href="/ledger" className={primaryLink}>
              View decision record →
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <p className="font-mono text-base uppercase tracking-[0.12em] text-orbit-red">
            No response approved
          </p>
          {rejected && (
            <p className="mt-1 text-xs text-orbit-ink-dim">
              Latest review this session: rejected.
            </p>
          )}

          {top && (
            <dl className="mt-4 border-t border-orbit-border pt-4">
              <dt className={labelClass}>ORBIT recommendation</dt>
              <dd className="mt-1 font-mono text-base uppercase tracking-[0.1em] text-orbit-ink">
                {top.strategyName}
              </dd>
              <dd className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                Recommended — not approved
              </dd>
            </dl>
          )}

          <div className="mt-5 flex flex-wrap gap-3 border-t border-orbit-border pt-4">
            <Link href="/decide" className={primaryLink}>
              Review response →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
