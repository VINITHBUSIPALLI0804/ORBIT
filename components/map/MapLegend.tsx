'use client';

import { useState } from 'react';

export interface MapLayerToggle {
  id: string;
  label: string;
  description: string;
  defaultVisible: boolean;
}

const DEFAULT_LAYERS: MapLayerToggle[] = [
  { id: 'routes', label: 'Shipping routes', description: 'Active, disrupted, and replacement supply corridors', defaultVisible: true },
  { id: 'suppliers', label: 'Suppliers', description: 'Crude oil supply origins', defaultVisible: true },
  { id: 'ports', label: 'Ports', description: 'Loading and discharge terminals', defaultVisible: true },
  { id: 'facilities', label: 'Refineries', description: 'Processing facilities and their operating status', defaultVisible: true },
  { id: 'storage', label: 'Storage', description: 'Crude inventory holding locations', defaultVisible: true },
  { id: 'demand', label: 'Demand', description: 'Product offtake destinations', defaultVisible: false },
];

export default function MapLegend({
  visibleLayers,
  onToggleLayer,
}: {
  visibleLayers: Set<string>;
  onToggleLayer: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="absolute left-3 bottom-14 z-10">
      <div className="border border-orbit-border bg-orbit-glass backdrop-blur-md">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 px-3 py-2 text-[10px] text-orbit-ink-dim hover:text-orbit-ink transition-colors w-full"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          Layers
          <svg
            className={`w-2.5 h-2.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {expanded && (
          <div className="border-t border-orbit-border px-3 py-2 space-y-1.5">
            {DEFAULT_LAYERS.map((layer) => (
              <label
                key={layer.id}
                className="flex items-center gap-2 cursor-pointer group"
                title={layer.description}
              >
                <input
                  type="checkbox"
                  checked={visibleLayers.has(layer.id)}
                  onChange={() => onToggleLayer(layer.id)}
                  className="w-3 h-3 rounded border-orbit-border text-orbit-amber focus:ring-orbit-amber bg-orbit-bg"
                />
                <span className="text-[10px] text-orbit-ink-dim group-hover:text-orbit-ink transition-colors">
                  {layer.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function MapLegendBadge() {
  return (
    <div className="absolute left-3 bottom-3 z-10">
      <div className="border border-orbit-border bg-orbit-glass backdrop-blur-md px-3 py-2">
        <p className="text-[9px] text-orbit-ink-faint mb-1.5">Route status</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5 text-[9px] text-orbit-ink-dim">
            <span className="w-2.5 h-[2px] bg-orbit-green rounded-full" />
            Active
          </span>
          <span className="flex items-center gap-1.5 text-[9px] text-orbit-ink-dim">
            <span className="w-2.5 h-[2px] bg-orbit-red rounded-full" />
            Disrupted
          </span>
          <span className="flex items-center gap-1.5 text-[9px] text-orbit-ink-dim">
            <span className="w-2.5 h-[2px] bg-orbit-amber rounded-full" />
            Replacement
          </span>
          <span className="flex items-center gap-1.5 text-[9px] text-orbit-ink-dim">
            <span className="w-2.5 h-[2px] bg-orbit-ink-faint rounded-full" />
            Incompatible
          </span>
        </div>
      </div>
    </div>
  );
}
