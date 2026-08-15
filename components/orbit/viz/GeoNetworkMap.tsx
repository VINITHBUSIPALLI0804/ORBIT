'use client';

import { useMemo, useState } from 'react';
import type { Corridor, Network, Route, RouteStatus, SolvedState } from '@/types/orbit';

type RouteVisualState = 'active' | 'disrupted' | 'replacement' | 'blocked';

/** Project lon/lat into a regional view focused on ME → India (+ replacement origins). */
function project(lng: number, lat: number): { x: number; y: number } {
  // View box 0..1000 × 0..560 covering roughly lng -100..80, lat -5..40
  const x = ((lng + 100) / 180) * 1000;
  const y = ((40 - lat) / 45) * 560;
  return { x, y };
}

function routeVisualState(
  route: Route,
  hormuzClosed: boolean,
): RouteVisualState {
  if (route.corridor === 'hormuz' && hormuzClosed) return 'disrupted';
  if (route.status === 'closed') return 'blocked';
  if (route.corridor === 'hormuz') return 'active';
  if (
    route.corridor === 'capeOfGoodHope' ||
    route.corridor === 'redSea' ||
    route.corridor === 'pipeline' ||
    route.corridor === 'suez'
  ) {
    return hormuzClosed ? 'replacement' : 'active';
  }
  return route.status === 'constrained' ? 'replacement' : 'active';
}

const STATE_STROKE: Record<RouteVisualState, string> = {
  active: 'var(--orbit-route-active)',
  disrupted: 'var(--orbit-route-disrupted)',
  replacement: 'var(--orbit-route-replacement)',
  blocked: 'var(--orbit-route-blocked)',
};

const CORRIDOR_SHORT: Record<Corridor, string> = {
  hormuz: 'Hormuz',
  redSea: 'Red Sea',
  capeOfGoodHope: 'Cape',
  suez: 'Suez',
  pipeline: 'Pipeline',
};

function curvePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  bend = 0.18,
): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

/**
 * Geographic network visualization — suppliers/routes/ports → Indian demand.
 * Uses Port.lat/lng from the dataset; route states derived from corridor + status.
 */
export default function GeoNetworkMap({
  network,
  solved,
}: {
  network: Network;
  solved: SolvedState;
}) {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const hormuzClosed = solved.scenario.durationDays > 0;

  const portsById = useMemo(() => {
    const m = new Map(network.ports.map((p) => [p.id, p]));
    return m;
  }, [network.ports]);

  const routeViews = useMemo(() => {
    return network.routes
      .map((route) => {
        const origin = portsById.get(route.originPortId);
        const dest = portsById.get(route.destPortId);
        if (!origin || !dest) return null;
        const a = project(origin.lng, origin.lat);
        const b = project(dest.lng, dest.lat);
        const state = routeVisualState(route, hormuzClosed);
        return {
          route,
          origin,
          dest,
          path: curvePath(a.x, a.y, b.x, b.y, route.corridor === 'capeOfGoodHope' ? 0.28 : 0.14),
          state,
          o: a,
          d: b,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [network.routes, portsById, hormuzClosed]);

  const selected = routeViews.find((r) => r.route.id === selectedRouteId) ?? null;

  const hormuz = project(56.5, 26.5);

  const facilityPorts = useMemo(() => {
    return network.facilities.map((f) => {
      const port = portsById.get(f.inboundPortId);
      const state = solved.facilityStates.find((s) => s.facilityId === f.id);
      return { facility: f, port, state };
    });
  }, [network.facilities, portsById, solved.facilityStates]);

  return (
    <section aria-labelledby="geo-network-heading" className="border border-orbit-border bg-orbit-panel">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-orbit-border px-5 py-4 sm:px-6">
        <div>
          <h2
            id="geo-network-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-orbit-amber"
          >
            Geographic Network
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-orbit-ink-dim">
            Suppliers → routes → ports/storage → refineries. Hormuz is the binding chokepoint;
            replacement lanes carry longer transit.
          </p>
        </div>
        <ul className="flex flex-wrap gap-3 font-mono text-[9px] uppercase tracking-[0.12em]">
          {(
            [
              ['active', 'Active'],
              ['disrupted', 'Disrupted'],
              ['replacement', 'Replacement'],
              ['blocked', 'Blocked'],
            ] as const
          ).map(([key, label]) => (
            <li key={key} className="flex items-center gap-1.5 text-orbit-ink-dim">
              <span
                className="h-0.5 w-4"
                style={{ background: STATE_STROKE[key] }}
                aria-hidden="true"
              />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid lg:grid-cols-[1fr_280px]">
        <div className="relative min-h-[320px] bg-orbit-map-water sm:min-h-[420px]">
          <svg
            viewBox="0 0 1000 560"
            className="h-full w-full"
            role="img"
            aria-label="Regional energy network map from Middle East and replacement origins to India"
          >
            <defs>
              <pattern id="orbit-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="var(--orbit-map-grid)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="1000" height="560" fill="url(#orbit-grid)" />

            {/* Abstract land silhouettes */}
            <path
              d="M480 40 L620 60 L640 160 L580 220 L500 180 Z"
              fill="var(--orbit-map-land)"
              opacity="0.55"
            />
            <path
              d="M700 180 L820 160 L900 260 L860 360 L740 340 Z"
              fill="var(--orbit-map-land)"
              opacity="0.7"
            />
            <path
              d="M520 280 L620 300 L640 380 L560 420 L500 360 Z"
              fill="var(--orbit-map-land)"
              opacity="0.65"
            />
            <path
              d="M120 200 L280 180 L320 280 L220 340 L100 300 Z"
              fill="var(--orbit-map-land)"
              opacity="0.4"
            />
            <path
              d="M40 380 L180 360 L200 460 L80 480 Z"
              fill="var(--orbit-map-land)"
              opacity="0.35"
            />

            {/* Hormuz marker */}
            <circle
              cx={hormuz.x}
              cy={hormuz.y}
              r="22"
              fill="none"
              stroke="var(--orbit-amber)"
              strokeWidth="1.25"
              opacity="0.85"
            />
            <circle cx={hormuz.x} cy={hormuz.y} r="4" fill="var(--orbit-red)" />
            <text
              x={hormuz.x}
              y={hormuz.y - 28}
              textAnchor="middle"
              fill="var(--orbit-amber)"
              fontSize="11"
              fontFamily="var(--font-orbit-mono)"
              letterSpacing="0.14em"
            >
              STRAIT OF HORMUZ
            </text>

            {routeViews.map((rv) => {
              const selectedThis = selectedRouteId === rv.route.id;
              return (
                <g key={rv.route.id}>
                  <path
                    d={rv.path}
                    fill="none"
                    stroke={STATE_STROKE[rv.state]}
                    strokeWidth={selectedThis ? 3.5 : rv.state === 'disrupted' ? 2.75 : 2}
                    strokeOpacity={selectedThis ? 1 : 0.75}
                    strokeDasharray={
                      rv.state === 'disrupted'
                        ? '8 5'
                        : rv.state === 'replacement'
                          ? '5 4'
                          : rv.state === 'blocked'
                            ? '2 4'
                            : undefined
                    }
                    className={
                      rv.state === 'replacement' || rv.state === 'disrupted'
                        ? 'orbit-route-flow'
                        : undefined
                    }
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      setSelectedRouteId((id) => (id === rv.route.id ? null : rv.route.id))
                    }
                  />
                  {/* Invisible wider hit target */}
                  <path
                    d={rv.path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="14"
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      setSelectedRouteId((id) => (id === rv.route.id ? null : rv.route.id))
                    }
                  />
                </g>
              );
            })}

            {network.ports.map((port) => {
              const { x, y } = project(port.lng, port.lat);
              const isIndia = port.country === 'India';
              return (
                <g key={port.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isIndia ? 5 : 3.5}
                    fill={port.corridor === 'hormuz' && hormuzClosed ? 'var(--orbit-red)' : 'var(--orbit-ink)'}
                    stroke="var(--orbit-panel)"
                    strokeWidth="1"
                  />
                  <text
                    x={x + 8}
                    y={y + 3}
                    fill="var(--orbit-ink-dim)"
                    fontSize="9"
                    fontFamily="var(--font-orbit-mono)"
                  >
                    {port.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="border-t border-orbit-border bg-orbit-panel-subtle p-4 lg:border-l lg:border-t-0 sm:p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
            {selected ? 'Selected route' : 'Network readout'}
          </p>
          {selected ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm font-medium text-orbit-ink">
                {selected.origin.name} → {selected.dest.name}
              </p>
              <dl className="grid grid-cols-2 gap-3 font-mono text-[11px]">
                <div>
                  <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">State</dt>
                  <dd className="mt-0.5 uppercase text-orbit-amber">{selected.state}</dd>
                </div>
                <div>
                  <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Corridor</dt>
                  <dd className="mt-0.5 text-orbit-ink">
                    {CORRIDOR_SHORT[selected.route.corridor]}
                  </dd>
                </div>
                <div>
                  <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Transit</dt>
                  <dd className="mt-0.5 tabular-nums text-orbit-ink">
                    {selected.route.transitDays}d
                  </dd>
                </div>
                <div>
                  <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Capacity</dt>
                  <dd className="mt-0.5 tabular-nums text-orbit-ink">
                    {selected.route.capacityKbd.toFixed(0)} kbd
                  </dd>
                </div>
                <div>
                  <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Status</dt>
                  <dd className="mt-0.5 uppercase text-orbit-ink-dim">
                    {selected.route.status as RouteStatus}
                  </dd>
                </div>
                <div>
                  <dt className="text-orbit-ink-faint uppercase tracking-[0.1em]">Utilisation</dt>
                  <dd className="mt-0.5 tabular-nums text-orbit-ink">
                    {selected.route.utilisationPct.toFixed(1)}%
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="mt-3 space-y-4">
              <p className="text-sm leading-relaxed text-orbit-ink-dim">
                Select a route to inspect transit, capacity, and disruption state. Hormuz lanes
                are marked disrupted for the active {solved.scenario.durationDays}-day scenario.
              </p>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                  Facility exposure
                </p>
                <ul className="mt-2 space-y-2">
                  {facilityPorts.map(({ facility, state }) => (
                    <li
                      key={facility.id}
                      className="flex items-center justify-between gap-2 border-b border-orbit-border-subtle pb-2 text-xs"
                    >
                      <span className="truncate text-orbit-ink">{facility.name}</span>
                      <span
                        className={`shrink-0 font-mono tabular-nums ${
                          state?.atRisk ? 'text-orbit-red' : 'text-orbit-green'
                        }`}
                      >
                        {state?.breachDay !== null && state?.breachDay !== undefined
                          ? `D${Math.round(state.breachDay)}`
                          : 'OK'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
