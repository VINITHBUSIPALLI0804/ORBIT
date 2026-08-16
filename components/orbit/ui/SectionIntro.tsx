'use client';

import { motion } from 'framer-motion';

interface SectionIntroProps {
  title: string;
  subtitle?: string;
  description?: string;
  metric?: { label: string; value: string; trend?: 'up' | 'down' | 'neutral' };
  className?: string;
}

export default function SectionIntro({
  title,
  subtitle,
  description,
  metric,
  className,
}: SectionIntroProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`border-b border-orbit-border pb-4 ${className ?? ''}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-orbit-ink-faint uppercase">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-lg font-semibold text-orbit-ink">{subtitle}</p>
          )}
        </div>
        {metric && (
          <div className="flex items-baseline gap-2 text-right sm:ml-auto">
            <p className="text-[10px] text-orbit-ink-faint">{metric.label}</p>
            <p className="font-display text-2xl tabular-nums text-orbit-ink">{metric.value}</p>
          </div>
        )}
      </div>
      {description && (
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-orbit-ink-dim">{description}</p>
      )}
    </motion.div>
  );
}