'use client';

import { motion } from 'framer-motion';
import { useId } from 'react';

interface InsightCalloutProps {
  variant: 'situation' | 'risk' | 'recommendation' | 'constraint' | 'info';
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void; href?: string };
  className?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

const variantStyles = {
  situation: {
    border: 'border-orbit-amber/30',
    bg: 'bg-orbit-amber/5',
    text: 'text-orbit-amber',
    iconBg: 'bg-orbit-amber/10',
    iconColor: 'text-orbit-amber',
    defaultIcon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    ),
  },
  risk: {
    border: 'border-orbit-red/30',
    bg: 'bg-orbit-red/5',
    text: 'text-orbit-red',
    iconBg: 'bg-orbit-red/10',
    iconColor: 'text-orbit-red',
    defaultIcon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  recommendation: {
    border: 'border-orbit-green/30',
    bg: 'bg-orbit-green/5',
    text: 'text-orbit-green',
    iconBg: 'bg-orbit-green/10',
    iconColor: 'text-orbit-green',
    defaultIcon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  constraint: {
    border: 'border-orbit-ink-faint/30',
    bg: 'bg-orbit-panel',
    text: 'text-orbit-ink',
    iconBg: 'bg-orbit-ink-faint/10',
    iconColor: 'text-orbit-ink-faint',
    defaultIcon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <rect x="2" y="2" width="20" height="20" rx="2" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  info: {
    border: 'border-orbit-border',
    bg: 'bg-orbit-glass',
    text: 'text-orbit-ink-dim',
    iconBg: 'bg-orbit-ink-faint/10',
    iconColor: 'text-orbit-ink-dim',
    defaultIcon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
  },
};

export default function InsightCallout({
  variant = 'info',
  title,
  children,
  icon,
  action,
  className,
  dismissible = false,
  onDismiss,
}: InsightCalloutProps) {
  const id = useId();
  const styles = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      className={`border rounded-xl p-4 backdrop-blur-md transition-all duration-200 ${styles.border} ${styles.bg} ${className ?? ''}`}
      role="region"
      aria-labelledby={`${id}-title`}
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 p-2 rounded-lg ${styles.iconBg} ${styles.iconColor}`} aria-hidden="true">
          {icon ?? styles.defaultIcon}
        </div>
        <div className="flex-1 min-w-0">
          <h4 id={`${id}-title`} className={`text-sm font-semibold ${styles.text}`}>
            {title}
          </h4>
          <div className="mt-1.5 text-sm leading-relaxed text-orbit-ink-dim">
            {children}
          </div>
          {action && (
            <div className="mt-3">
              {action.href ? (
                <a
                  href={action.href}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-orbit-amber hover:underline"
                >
                  {action.label}
                  <span aria-hidden="true">→</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={action.onClick}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-orbit-amber hover:underline"
                >
                  {action.label}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          )}
        </div>
        {dismissible && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="flex-shrink-0 p-1 text-orbit-ink-faint hover:text-orbit-ink transition-colors"
            aria-label="Dismiss"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </motion.div>
  );
}