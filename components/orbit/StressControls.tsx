'use client';

import { useId, useState } from 'react';

export interface StressModifiers {
  freightIndex: number;
  warRiskPct: number;
  altSupplierAvailPct: number;
  demandDeltaPct: number;
}

/**
 * Secondary, collapsed by default. Ranges are derived from the existing
 * scenario model: `sc-reference` (100 / 0.1%) through the authored 180-day
 * case (210 / 1.3%) and the solver's own perturbation deltas in
 * lib/solve.ts (freight ±15, war-risk ±0.3, alt-supplier ±15, demand ±3).
 * These bound what the solver already treats as a plausible range — nothing
 * here is a new business assumption.
 */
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
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-dim">{label}</span>
        <span className="whitespace-nowrap font-mono text-xs text-orbit-ink">{hint}</span>
      </span>
      <input
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={bounds.step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-orbit-border accent-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
      />
    </label>
  );
}

/**
 * A controlled disclosure rather than native `<details>/<summary>`: the
 * reset control needs to live in the same header row as the toggle, and
 * nesting an interactive reset control inside `<summary>` is what Chrome's
 * accessibility audit flags ("interactive element within a <summary>
 * element") — a native `<summary>` is already exposed as an interactive
 * control, so a focusable descendant inside it produces ambiguous focus and
 * hit-testing behaviour. Two sibling `<button>`s avoid the nesting entirely.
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
    <section aria-label="Stress variables and secondary modifiers" className="border border-orbit-border">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex flex-1 items-center justify-between gap-3 py-0.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-orbit-ink-faint">
            Stress variables
          </span>
          <span
            className={`font-mono text-xs text-orbit-ink-faint transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            ⌄
          </span>
        </button>

        {isModified && (
          <button
            type="button"
            onClick={onReset}
            className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-amber underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            Reset to scenario defaults
          </button>
        )}
      </div>

      {open && (
        <div
          id={contentId}
          className="grid grid-cols-1 gap-x-8 gap-y-6 border-t border-orbit-border px-4 py-5 sm:grid-cols-2 sm:px-5"
        >
          <SliderField
            label="Freight index"
            hint={`${modifiers.freightIndex} · 100 = pre-disruption`}
            bounds={BOUNDS.freightIndex}
            value={modifiers.freightIndex}
            onChange={(v) => onChange({ freightIndex: v })}
          />
          <SliderField
            label="War-risk premium"
            hint={`${modifiers.warRiskPct.toFixed(1)}% of cargo value`}
            bounds={BOUNDS.warRiskPct}
            value={modifiers.warRiskPct}
            onChange={(v) => onChange({ warRiskPct: v })}
          />
          <SliderField
            label="Alternate supplier availability"
            hint={`${modifiers.altSupplierAvailPct}% of headroom`}
            bounds={BOUNDS.altSupplierAvailPct}
            value={modifiers.altSupplierAvailPct}
            onChange={(v) => onChange({ altSupplierAvailPct: v })}
          />
          <SliderField
            label="Demand delta"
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
