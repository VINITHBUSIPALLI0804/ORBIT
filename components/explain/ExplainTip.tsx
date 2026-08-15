'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { METRICS, type MetricKey } from '@/lib/explain/metrics';

/**
 * Compact "Explain" control — popover with plain-English metric context.
 */
export default function ExplainTip({
  metric,
  className,
}: {
  metric: MetricKey;
  className?: string;
}) {
  const m = METRICS[metric];
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative inline-flex ${className ?? ''}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        title={`Explain ${m.label}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-orbit-border text-[10px] text-orbit-ink-faint transition-colors hover:border-orbit-amber hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber"
      >
        i
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={m.label}
          className="absolute left-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] border border-orbit-border bg-orbit-panel-raised p-4 shadow-[var(--orbit-shadow)]"
        >
          <p className="text-sm font-medium text-orbit-ink">{m.label}</p>
          {m.alias && (
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
              Also called {m.alias}
            </p>
          )}
          <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">{m.summary}</p>
          <dl className="mt-3 space-y-2 text-xs leading-relaxed">
            <div>
              <dt className="font-medium text-orbit-ink">What it is</dt>
              <dd className="text-orbit-ink-dim">{m.what}</dd>
            </div>
            <div>
              <dt className="font-medium text-orbit-ink">Why it matters</dt>
              <dd className="text-orbit-ink-dim">{m.why}</dd>
            </div>
            <div>
              <dt className="font-medium text-orbit-ink">How ORBIT uses it</dt>
              <dd className="text-orbit-ink-dim">{m.how}</dd>
            </div>
            {m.interpret && (
              <div>
                <dt className="font-medium text-orbit-ink">How to read it</dt>
                <dd className="text-orbit-ink-dim">{m.interpret}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}
