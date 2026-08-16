'use client';

import type { Corridor } from '@/types/orbit';
import { corridorLabel } from '@/lib/map/routeState';

interface MapLegendProps {
  className?: string;
  onToggleLayer?: (layer: string, visible: boolean) => void;
  activeLayers?: Record<string, boolean> | {
    routes?: Record<string, boolean>;
    points?: Record<string, boolean>;
  };
}

const ROUTE_LEGEND = [
  { key: 'active', label: 'Active supply', color: 'var(--orbit-route-active)', description: 'Normal crude flow on open corridors' },
  { key: 'disrupted', label: 'Disrupted', color: 'var(--orbit-route-disrupted)', description: 'Blocked by Hormuz closure' },
  { key: 'replacement', label: 'Replacement', color: 'var(--orbit-route-replacement)', description: 'Alternative corridors (Cape, Red Sea, Pipeline)' },
  { key: 'blocked', label: 'Incompatible', color: 'var(--orbit-route-blocked)', description: 'Crude grade exceeds facility envelope' },
];

const POINT_LEGEND = [
  { key: 'suppliers', label: 'Suppliers', icon: '◆', color: 'var(--orbit-ink-dim)', description: 'Crude sources with grade & volume' },
  { key: 'ports', label: 'Ports', icon: '●', color: 'var(--orbit-ink)', description: 'Loading & discharge terminals' },
  { key: 'facilities', label: 'Refineries', icon: '▲', color: 'var(--orbit-amber)', description: 'Processing facilities with risk status' },
  { key: 'storage', label: 'Storage', icon: '■', color: 'var(--orbit-green)', description: 'Tank farms & strategic reserves' },
  { key: 'hormuz', label: 'Hormuz Strait', icon: '⬤', color: 'var(--orbit-red)', description: 'Critical chokepoint — disrupted in scenario' },
];

export default function MapLegend({
  className,
  onToggleLayer,
  activeLayers = { routes: true, points: true },
}: MapLegendProps) {
  const routesActive = typeof activeLayers.routes === 'object' ? activeLayers.routes : { active: true, disrupted: true, replacement: true, blocked: true };
  const pointsActive = typeof activeLayers.points === 'object' ? activeLayers.points : { suppliers: true, ports: true, facilities: true, storage: true, hormuz: true };

  return (
    <div className={`border border-orbit-border bg-orbit-glass backdrop-blur-md p-4 ${className ?? ''}`} role="region" aria-label="Map legend">
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-orbit-ink-faint mb-3">Map Layers</h3>

      <div className="space-y-3">
        <fieldset className="border-t border-orbit-border pt-3">
          <legend className="text-[10px] font-medium text-orbit-ink-faint mb-2">Routes</legend>
          <div className="space-y-2" role="group" aria-label="Route status layers">
            {ROUTE_LEGEND.map((item) => {
              const isActive = routesActive[item.key] !== false;
              return (
                <label
                  key={item.key}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    defaultChecked={isActive}
                    onChange={(e) => onToggleLayer?.(`routes-${item.key}`, e.target.checked)}
                    className="h-3 w-3 rounded border-orbit-border text-orbit-amber focus:ring-orbit-amber"
                    aria-label={item.label}
                  />
                  <span
                    className="h-1.5 w-8 rounded flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-orbit-ink truncate">{item.label}</p>
                    <p className="text-[9px] text-orbit-ink-dim truncate">{item.description}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="border-t border-orbit-border pt-3">
          <legend className="text-[10px] font-medium text-orbit-ink-faint mb-2">Features</legend>
          <div className="space-y-2" role="group" aria-label="Point feature layers">
            {POINT_LEGEND.map((item) => {
              const isActive = pointsActive[item.key] !== false;
              return (
                <label
                  key={item.key}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    defaultChecked={isActive}
                    onChange={(e) => onToggleLayer?.(`points-${item.key}`, e.target.checked)}
                    className="h-3 w-3 rounded border-orbit-border text-orbit-amber focus:ring-orbit-amber"
                    aria-label={item.label}
                  />
                  <span className="text-sm font-mono text-orbit-ink" aria-hidden="true">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-orbit-ink truncate">{item.label}</p>
                    <p className="text-[9px] text-orbit-ink-dim truncate">{item.description}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="border-t border-orbit-border pt-3">
          <legend className="text-[10px] font-medium text-orbit-ink-faint mb-2">Corridors</legend>
          <div className="grid grid-cols-2 gap-2 text-[9px]">
            {(['hormuz', 'redSea', 'capeOfGoodHope', 'suez', 'pipeline'] as Corridor[]).map((c) => (
              <span key={c} className="flex items-center gap-1.5 text-orbit-ink-dim">
                <span className="h-1.5 w-1.5 rounded bg-orbit-border" aria-hidden="true" />
                {corridorLabel(c)}
              </span>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}