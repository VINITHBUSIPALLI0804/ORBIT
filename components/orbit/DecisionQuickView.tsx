'use client';

import { useDecisionRecord } from '@/lib/decisionVault';
import { formatUsdM } from '@/components/orbit/format';

type RecSummary = {
  daysGained?: number;
  incrementalCostUsd?: number;
  strategyName?: string;
};

export default function DecisionQuickView({ rec }: { rec?: RecSummary }) {
  const record = useDecisionRecord();

  return (
    <div className="border border-orbit-border bg-orbit-panel-raised p-3 rounded-md">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-orbit-ink-faint">Current Response</p>
        <span className="text-[10px] text-orbit-ink-faint">
          {record?.status === 'approved' ? 'Approved' : record?.status === 'rejected' ? 'Rejected' : 'Pending'}
        </span>
      </div>
      <p className="mt-1 text-sm font-semibold text-orbit-ink">
        {record?.proposed?.strategyName ?? rec?.strategyName ?? '—'}
      </p>
      {rec && (
        <p className="mt-1 text-[10px] text-orbit-ink-dim">+{rec.daysGained} days continuity · {formatUsdM(rec.incrementalCostUsd ?? 0)}</p>
      )}
    </div>
  );
}
