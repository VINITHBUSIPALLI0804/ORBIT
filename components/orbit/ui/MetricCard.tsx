'use client';

import { motion } from 'framer-motion';
import { useId } from 'react';
import ExplainTip from '@/components/explain/ExplainTip';
import type { MetricKey } from '@/lib/explain/metrics';

interface MetricCardProps {
  label: string;
  value: string | number;
  metric?: MetricKey;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendLabel?: string;
  severity?: 'normal' | 'warning' | 'critical' | 'positive';
  className?: string;
  explanation?: string;
}

export default function MetricCard({
  label,
  value,
  metric,
  unit,
  trend,
  trendLabel,
  severity = 'normal',
  className,
  explanation,
}: MetricCardProps) {
  const id = useId();
  const descId = `${id}-desc`;

  const severityColors = {
    normal: 'text-orbit-ink',
    warning: 'text-orbit-amber',
    critical: 'text-orbit-red',
    positive: 'text-orbit-green',
  };

  const bgColors = {
    normal: 'bg-orbit-glass border-orbit-border',
    warning: 'bg-orbit-amber-soft border-orbit-amber/30',
    critical: 'bg-orbit-red-soft border-orbit-red/30',
    positive: 'bg-orbit-green-soft border-orbit-green/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`border rounded-xl p-4 backdrop-blur-md transition-all duration-200 hover:border-orbit-border-strong ${bgColors[severity]} ${className ?? ''}`}
      role="group"
      aria-labelledby={`${id}-label`}
      aria-describedby={explanation ? descId : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p
            id={`${id}-label`}
            className="text-[10px] font-medium uppercase tracking-[0.12em] text-orbit-ink-faint"
          >
            {label}
          </p>
          {explanation && (
            <p id={descId} className="mt-0.5 text-[10px] text-orbit-ink-dim">
              {explanation}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {metric && <ExplainTip metric={metric} />}
          {trend && trendLabel && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-medium ${severityColors[severity]}`}
            >
              {trend === 'up' && '▲'}
              {trend === 'down' && '▼'}
              {trend === 'neutral' && '■'}
              {trendLabel}
            </span>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <p className={`font-display text-3xl sm:text-4xl tabular-nums leading-none ${severityColors[severity]}`}>
          {value}
        </p>
        {unit && (
          <p className="self-end mb-1 text-xs text-orbit-ink-dim">{unit}</p>
        )}
      </div>
    </motion.div>
  );
}