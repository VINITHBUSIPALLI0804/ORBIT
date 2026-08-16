'use client';

interface StatusLegendItem {
  key: string;
  label: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
  dotColor: string;
}

const FACILITY_STATUSES: StatusLegendItem[] = [
  {
    key: 'stable',
    label: 'Stable',
    description: 'Meets full planned throughput',
    color: 'text-orbit-green',
    bgColor: 'bg-orbit-green/10',
    borderColor: 'border-orbit-green/30',
    dotColor: 'bg-orbit-green',
  },
  {
    key: 'curtailing',
    label: 'Curtailing',
    description: 'Below plan but above minimum',
    color: 'text-orbit-amber',
    bgColor: 'bg-orbit-amber/10',
    borderColor: 'border-orbit-amber/30',
    dotColor: 'bg-orbit-amber',
  },
  {
    key: 'breached',
    label: 'Breached',
    description: 'Falls below minimum operating threshold',
    color: 'text-orbit-red',
    bgColor: 'bg-orbit-red/10',
    borderColor: 'border-orbit-red/30',
    dotColor: 'bg-orbit-red',
  },
];

const ALERT_SEVERITIES: StatusLegendItem[] = [
  {
    key: 'critical',
    label: 'Critical',
    description: 'Immediate action required — active impact',
    color: 'text-orbit-red',
    bgColor: 'bg-orbit-red/10',
    borderColor: 'border-orbit-red/30',
    dotColor: 'bg-orbit-red',
  },
  {
    key: 'high',
    label: 'High',
    description: 'Near-term risk — monitor closely',
    color: 'text-orbit-amber',
    bgColor: 'bg-orbit-amber/10',
    borderColor: 'border-orbit-amber/30',
    dotColor: 'bg-orbit-amber',
  },
  {
    key: 'medium',
    label: 'Medium',
    description: 'Elevated awareness — track trend',
    color: 'text-orbit-ink-dim',
    bgColor: 'bg-orbit-border/30',
    borderColor: 'border-orbit-border-strong',
    dotColor: 'bg-orbit-ink-faint',
  },
];

const DECISION_STATUSES: StatusLegendItem[] = [
  {
    key: 'recommended',
    label: 'Recommended',
    description: 'ORBIT solver recommendation',
    color: 'text-orbit-amber',
    bgColor: 'bg-orbit-amber/10',
    borderColor: 'border-orbit-amber/30',
    dotColor: 'bg-orbit-amber',
  },
  {
    key: 'amended',
    label: 'Amended',
    description: 'Modified by operator before approval',
    color: 'text-orbit-amber',
    bgColor: 'bg-orbit-amber/10',
    borderColor: 'border-orbit-amber/30',
    dotColor: 'bg-orbit-amber',
  },
  {
    key: 'approved',
    label: 'Approved',
    description: 'Authorized for execution',
    color: 'text-orbit-green',
    bgColor: 'bg-orbit-green/10',
    borderColor: 'border-orbit-green/30',
    dotColor: 'bg-orbit-green',
  },
  {
    key: 'rejected',
    label: 'Rejected',
    description: 'Not authorized — alternative needed',
    color: 'text-orbit-red',
    bgColor: 'bg-orbit-red/10',
    borderColor: 'border-orbit-red/30',
    dotColor: 'bg-orbit-red',
  },
];

interface StatusLegendProps {
  type: 'facility' | 'alert' | 'decision';
  className?: string;
  title?: string;
}

export default function StatusLegend({ type, className, title }: StatusLegendProps) {
  const items = type === 'facility' ? FACILITY_STATUSES : type === 'alert' ? ALERT_SEVERITIES : DECISION_STATUSES;

  return (
    <div className={`border border-orbit-border bg-orbit-glass backdrop-blur-md p-4 ${className ?? ''}`} role="region" aria-label={`${title ?? type} status legend`}>
      {title && <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-faint mb-3">{title}</h3>}
      <div className="space-y-2" role="list" aria-label={`${type} statuses`}>
        {items.map((item) => (
          <div key={item.key} className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${item.bgColor} ${item.borderColor}`} role="listitem">
            <span className={`h-2 w-2 rounded-full flex-shrink-0 ${item.dotColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold ${item.color}`}>{item.label}</p>
              <p className="text-[9px] text-orbit-ink-dim truncate">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}