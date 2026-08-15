'use client';

/**
 * Route-level chart entry points — keep echarts off pages that never chart,
 * and off the first map-dominant paint on command/network/simulate.
 */

import dynamic from 'next/dynamic';

function ChartSkeleton({ height = 260 }: { height?: number }) {
  return (
    <div
      className="border border-orbit-border bg-orbit-panel"
      style={{ minHeight: height }}
      aria-busy="true"
      aria-label="Loading chart"
    >
      <div className="border-b border-orbit-border px-4 py-3">
        <div className="h-3 w-40 bg-orbit-border-subtle" />
      </div>
    </div>
  );
}

export const BindingFacilityChart = dynamic(
  () =>
    import('@/components/charts/OrbitCharts').then((m) => m.BindingFacilityChart),
  { ssr: false, loading: () => <ChartSkeleton height={280} /> },
);

export const ConcentrationEChart = dynamic(
  () =>
    import('@/components/charts/OrbitCharts').then((m) => m.ConcentrationEChart),
  { ssr: false, loading: () => <ChartSkeleton height={260} /> },
);

export const ScenarioCompareEChart = dynamic(
  () =>
    import('@/components/charts/OrbitCharts').then((m) => m.ScenarioCompareEChart),
  { ssr: false, loading: () => <ChartSkeleton height={280} /> },
);

export const StrategyFrontierEChart = dynamic(
  () =>
    import('@/components/charts/OrbitCharts').then((m) => m.StrategyFrontierEChart),
  { ssr: false, loading: () => <ChartSkeleton height={280} /> },
);

export const InventoryEChart = dynamic(
  () => import('@/components/charts/OrbitCharts').then((m) => m.InventoryEChart),
  { ssr: false, loading: () => <ChartSkeleton height={260} /> },
);
