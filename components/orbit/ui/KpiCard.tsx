'use client';

export default function KpiCard({
  title,
  value,
  hint,
  trend,
  severity,
}: {
  title: string;
  value: React.ReactNode;
  hint?: string;
  trend?: 'up' | 'down' | null;
  severity?: 'green' | 'amber' | 'red' | undefined;
}) {
  const trendClass = trend === 'up' ? 'kpi-trend-up' : trend === 'down' ? 'kpi-trend-down' : '';
  const severityClass = severity ? `kpi-severity-${severity}` : '';

  return (
    <div className={`kpi-card ${severityClass}`}>
      <div className="kpi-title">{title}</div>
      <div className="flex items-center gap-3">
        <div className="kpi-value">{value}</div>
        {trend && (
          <div className={`kpi-trend ${trendClass}`} aria-hidden>
            {trend === 'up' ? '▲' : '▼'}
          </div>
        )}
      </div>
      {hint && <div className="text-xs text-orbit-ink-dim mt-1">{hint}</div>}
    </div>
  );
}
