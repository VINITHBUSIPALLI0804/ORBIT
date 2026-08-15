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
        <p className="text-xs font-medium text-orbit-ink-faint">
          Network inspector
        </p>
        <p className="mt-2 text-sm text-orbit-ink-dim">
          Select a route, port, supplier, or facility on the map to see details.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint">Days to first breach</dt>
            <dd className="mt-0.5 text-orbit-amber tabular-nums">
              {solved.daysToFirstBreach !== null
                ? `${Math.round(solved.daysToFirstBreach)} days`
                : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Transit gap</dt>
            <dd className="mt-0.5 text-orbit-ink tabular-nums">
              {solved.transitGap.transitGapDays.toFixed(1)} days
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
          {String(props.originName)} to {String(props.destName)}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint">Status</dt>
            <dd className="mt-0.5 text-orbit-amber capitalize">{String(props.state)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Corridor</dt>
            <dd className="mt-0.5 text-orbit-ink">
              {route ? corridorLabel(route.corridor) : String(props.corridor)}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Transit time</dt>
            <dd className="mt-0.5 tabular-nums">{Number(props.transitDays)} days</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Volume</dt>
            <dd className="mt-0.5 tabular-nums">{formatKbd(Number(props.volumeKbd) || 0)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Capacity</dt>
            <dd className="mt-0.5 tabular-nums">{formatKbd(Number(props.capacityKbd) || 0)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Route status</dt>
            <dd className="mt-0.5 capitalize text-orbit-ink-dim">{String(props.status)}</dd>
          </div>
        </dl>
        {suppliers.length > 0 && (
          <p className="mt-3 text-xs text-orbit-ink-dim">Crude grades: {suppliers.join(', ')}</p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-orbit-ink-dim">
          {String(props.state) === 'disrupted'
            ? 'This route is currently unavailable due to the Hormuz disruption.'
            : String(props.state) === 'replacement'
              ? 'This route serves as an alternative supply path during the disruption.'
              : String(props.state) === 'blocked'
                ? 'This route cannot be used due to crude compatibility constraints.'
                : 'This route is actively carrying crude supply.'}
        </p>
      </>
    );
  } else if (kind === 'facility') {
    const state = solved.facilityStates.find((f) => f.facilityId === id);
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">{String(props.name)}</p>
        <p className="mt-1 text-[10px] text-orbit-ink-faint">
          {String(props.location)} · {String(props.criticality)}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint">First breach</dt>
            <dd className="mt-0.5 tabular-nums text-orbit-red">
              {state?.breachDay !== null && state?.breachDay !== undefined
                ? `Day ${Math.round(state.breachDay)}`
                : 'None projected'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Supply coverage</dt>
            <dd className="mt-0.5 tabular-nums">
              {state ? formatPct(state.coveragePct) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Days of cover</dt>
            <dd className="mt-0.5 tabular-nums">
              {state ? `${state.daysOfCover.toFixed(1)} days` : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">At risk</dt>
            <dd className="mt-0.5">{state?.atRisk ? 'Yes' : 'No'}</dd>
          </div>
        </dl>
        {state?.atRisk && (
          <p className="mt-3 text-xs leading-relaxed text-orbit-ink-dim">
            This facility is projected to cross its minimum operating threshold within the scenario horizon.
          </p>
        )}
      </>
    );
  } else if (kind === 'supplier') {
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">{String(props.name)}</p>
        <p className="mt-1 text-xs text-orbit-ink-dim">
          {String(props.grade)} · {String(props.country)}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <dt className="text-orbit-ink-faint">Available supply</dt>
            <dd className="mt-0.5 tabular-nums">{formatKbd(Number(props.volumeKbd) || 0)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Corridor</dt>
            <dd className="mt-0.5 capitalize">{String(props.corridor)}</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">API gravity</dt>
            <dd className="mt-0.5 tabular-nums">{Number(props.api).toFixed(1)}°</dd>
          </div>
          <div>
            <dt className="text-orbit-ink-faint">Sulphur content</dt>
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
          Corridor {solved.scenario.durationDays > 0 ? 'unavailable' : 'open'} for the active{' '}
          {solved.scenario.durationDays}-day scenario. Transit gap:{' '}
          {solved.transitGap.transitGapDays.toFixed(1)} days.
        </p>
      </>
    );
  } else {
    body = (
      <>
        <p className="text-sm font-medium text-orbit-ink">{String(props.name ?? id)}</p>
        <p className="mt-2 text-[10px] text-orbit-ink-faint capitalize">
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
        <p className="text-xs font-medium text-orbit-amber capitalize">
          {kind}
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[10px] text-orbit-ink-faint hover:text-orbit-ink"
          >
            Close
          </button>
        )}
      </div>
      <div className="mt-2">{body}</div>
    </aside>
  );
}
