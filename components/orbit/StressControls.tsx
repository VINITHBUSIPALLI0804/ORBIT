'use client';

import { useId, useState } from 'react';

export interface StressModifiers {
  freightIndex: number;
  warRiskPct: number;
  altSupplierAvailPct: number;
  demandDeltaPct: number;
}

const BOUNDS = {
  freightIndex: { min: 100, max: 260, step: 5 },
  warRiskPct: { min: 0, max: 3, step: 0.1 },
  altSupplierAvailPct: { min: 0, max: 100, step: 5 },
  demandDeltaPct: { min: -15, max: 15, step: 1 },
} as const;

function SliderField({
  label,
  hint,
  bounds,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  bounds: { min: number; max: number; step: number };
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block border border-orbit-border/60 bg-orbit-bg/50 p-4 rounded-xs">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-dim">
          {label}
        </span>
        <span className="whitespace-nowrap font-mono text-xs font-medium tabular-nums text-orbit-amber">
          {hint}
        </span>
      </span>
      <input
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={bounds.step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-orbit-border accent-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
      />
    </label>
  );
}

/**
 * Secondary stress modifiers — controlled disclosure preventing summary nesting warnings.
 */
export default function StressControls({
  modifiers,
  onChange,
  isModified,
  onReset,
}: {
  modifiers: StressModifiers;
  onChange: (patch: Partial<StressModifiers>) => void;
  isModified: boolean;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <section aria-label="Stress variables and secondary modifiers" className="border border-orbit-border bg-orbit-panel">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex flex-1 items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
        >
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orbit-ink">
              SECONDARY STRESS VARIABLES
            </span>
            <p className="text-xs text-orbit-ink-dim mt-0.5">
              Freight index, war-risk surcharge, alternate supplier headroom, and demand delta.
            </p>
          </div>
          <span
            className={`font-mono text-xs text-orbit-amber transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            ▼
          </span>
        </button>

        {isModified && (
          <button
            type="button"
            onClick={onReset}
            className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-orbit-amber underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber cursor-pointer"
          >
            Reset to Scenario Defaults
          </button>
        )}
      </div>

      {open && (
        <div
          id={contentId}
          className="grid grid-cols-1 gap-4 border-t border-orbit-border p-5 sm:grid-cols-2"
        >
          <SliderField
            label="Freight Index Multiplier"
            hint={`${modifiers.freightIndex} (100 = Baseline)`}
            bounds={BOUNDS.freightIndex}
            value={modifiers.freightIndex}
            onChange={(v) => onChange({ freightIndex: v })}
          />
          <SliderField
            label="War-Risk Premium"
            hint={`${modifiers.warRiskPct.toFixed(1)}% of cargo value`}
            bounds={BOUNDS.warRiskPct}
            value={modifiers.warRiskPct}
            onChange={(v) => onChange({ warRiskPct: v })}
          />
          <SliderField
            label="Alternate Supplier Availability"
            hint={`${modifiers.altSupplierAvailPct}% of uncommitted capacity`}
            bounds={BOUNDS.altSupplierAvailPct}
            value={modifiers.altSupplierAvailPct}
            onChange={(v) => onChange({ altSupplierAvailPct: v })}
          />
          <SliderField
            label="Refined Product Demand Delta"
            hint={`${modifiers.demandDeltaPct >= 0 ? '+' : ''}${modifiers.demandDeltaPct}% vs plan`}
            bounds={BOUNDS.demandDeltaPct}
            value={modifiers.demandDeltaPct}
            onChange={(v) => onChange({ demandDeltaPct: v })}
          />
        </div>
      )}
    </section>
  );
}
