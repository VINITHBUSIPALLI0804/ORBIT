'use client';

import MapInfoPanel from '@/components/map/MapInfoPanel';
import StatusLegend from '@/components/orbit/ui/StatusLegend';
import CommandAlerts from '@/components/orbit/CommandAlerts';
import DecisionQuickView from '@/components/orbit/DecisionQuickView';
import type { MapSelection } from '@/components/map/OrbitMap';
import type { Network, SolvedState } from '@/types/orbit';

type RightPanelProps = {
  selection: MapSelection;
  network: Network;
  solved: SolvedState;
  record?: unknown;
  className?: string;
};

export default function RightPanel({ selection, network, solved, record, className = '' }: RightPanelProps) {
  return (
    <aside className={`flex flex-col gap-4 border-t border-orbit-border bg-orbit-panel p-3 lg:border-l lg:border-t-0 lg:p-4 overflow-y-auto ${className}`}>
      <MapInfoPanel selection={selection} network={network} solved={solved} onClose={() => {}} className="flex-1 min-h-0" />

      <div className="grid gap-3">
        <StatusLegend type="facility" title="Facility Status" />
        <StatusLegend type="alert" title="Alert Severity" />
        <StatusLegend type="decision" title="Decision Lifecycle" />
      </div>

      <div className="pt-1">
        <DecisionQuickView rec={solved.recommendations?.[0]} />
      </div>

      <div className="max-h-48 overflow-y-auto">
        <CommandAlerts network={network} solved={solved} />
      </div>
    </aside>
  );
}
