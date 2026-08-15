'use client';

import type { ReactNode } from 'react';
import type { MapSelection } from '@/components/map/OrbitMap';
import type { Network, SolvedState } from '@/types/orbit';
import { formatKbd, formatPct } from '@/components/orbit/format';
import { corridorLabel } from '@/lib/map/routeState';

export default function MapInfoPanel({
  selection,
  network,
  solved,
  onClose,
  className,
}: {
  selection: MapSelection;
  network: Network;
  solved: SolvedState;
  onClose?: () => void;
  className?: string;
}) {
  if (!selection) {
    return (
      <aside
        className={`border border-orbit-border bg-orbit-glass p-4 backdrop-blur-md ${className ?? ''}`}
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
          Network inspector
        </p>
        <p className="mt-2 text-sm text-orbit-ink-dim">
          Select a route, port, supplier, or facility on the map. Metrics come from the live solve.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 font-mono text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">DTFB</dt>
            <dd className="mt-0.5 text-orbit-amber tabular-nums">
              {solved.daysToFirstBreach !== null
                ? `${Math.round(solved.daysToFirstBreach)}d`
                : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Transit gap</dt>
            <dd className="mt-0.5 text-orbit-ink tabular-nums">
              {solved.transitGap.transitGapDays.toFixed(1)}d
            </dd>
          </div>
        </dl>
      </aside>
    );
  }

  const { kind, id, props } = selection;

  let body: ReactNode = null;

  if (kind === 'route') {
    const route = network.routes.find((r) => r.id === id);
    const allocs = network.allocations.filter((a) => a.routeId === id);
    const suppliers = allocs
      .map((a) => network.suppliers.find((s) => s.id === a.supplierId)?.grade)
      .filter(Boolean);
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">
          {String(props.originName)} → {String(props.destName)}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 font-mono text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">State</dt>
            <dd className="mt-0.5 uppercase text-orbit-amber">{String(props.state)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Corridor</dt>
            <dd className="mt-0.5 text-orbit-ink">
              {route ? corridorLabel(route.corridor) : String(props.corridor)}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Transit</dt>
            <dd className="mt-0.5 tabular-nums">{Number(props.transitDays)}d</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Volume</dt>
            <dd className="mt-0.5 tabular-nums">{formatKbd(Number(props.volumeKbd) || 0)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Capacity</dt>
            <dd className="mt-0.5 tabular-nums">{formatKbd(Number(props.capacityKbd) || 0)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Status</dt>
            <dd className="mt-0.5 uppercase text-orbit-ink-dim">{String(props.status)}</dd>
          </div>
        </dl>
        {suppliers.length > 0 && (
          <p className="mt-3 text-xs text-orbit-ink-dim">Grades: {suppliers.join(', ')}</p>
        )}
      </>
    );
  } else if (kind === 'facility') {
    const state = solved.facilityStates.find((f) => f.facilityId === id);
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">{String(props.name)}</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          {String(props.location)} · {String(props.criticality)}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 font-mono text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Breach</dt>
            <dd className="mt-0.5 tabular-nums text-orbit-red">
              {state?.breachDay !== null && state?.breachDay !== undefined
                ? `Day ${Math.round(state.breachDay)}`
                : 'None'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Coverage</dt>
            <dd className="mt-0.5 tabular-nums">
              {state ? formatPct(state.coveragePct) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Cover</dt>
            <dd className="mt-0.5 tabular-nums">
              {state ? `${state.daysOfCover.toFixed(1)}d` : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">At risk</dt>
            <dd className="mt-0.5">{state?.atRisk ? 'YES' : 'NO'}</dd>
          </div>
        </dl>
      </>
    );
  } else if (kind === 'supplier') {
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">{String(props.name)}</p>
        <p className="mt-1 text-xs text-orbit-ink-dim">
          {String(props.grade)} · {String(props.country)}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 font-mono text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Nominal</dt>
            <dd className="mt-0.5 tabular-nums">{formatKbd(Number(props.volumeKbd) || 0)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Corridor</dt>
            <dd className="mt-0.5 uppercase">{String(props.corridor)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">API</dt>
            <dd className="mt-0.5 tabular-nums">{Number(props.api).toFixed(1)}°</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Sulphur</dt>
            <dd className="mt-0.5 tabular-nums">{Number(props.sulphur).toFixed(2)}%</dd>
          </div>
        </dl>
      </>
    );
  } else if (kind === 'hormuz') {
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">Strait of Hormuz</p>
        <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">
          Corridor {solved.scenario.durationDays > 0 ? 'DISRUPTED' : 'OPEN'} for the active{' '}
          {solved.scenario.durationDays}-day scenario. Transit gap{' '}
          {solved.transitGap.transitGapDays.toFixed(1)} days.
        </p>
      </>
    );
  } else {
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">{String(props.name ?? id)}</p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          {kind}
        </p>
      </>
    );
  }

  return (
    <aside
      className={`border border-orbit-border bg-orbit-glass p-4 backdrop-blur-md ${className ?? ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-amber">
          {kind}
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint hover:text-orbit-ink"
          >
            Close
          </button>
        )}
      </div>
      <div className="mt-2">{body}</div>
    </aside>
  );
}
