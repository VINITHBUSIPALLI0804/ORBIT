'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { useTheme } from '@/components/theme/ThemeProvider';
import type { FacilityState, Recommendation, SolvedState } from '@/types/orbit';

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false });

function useChartTheme() {
  const { resolved } = useTheme();
  const dark = resolved === 'dark';
  return {
    dark,
    text: dark ? '#9aa2b1' : '#5c6474',
    ink: dark ? '#f0ece1' : '#1a1d24',
    amber: dark ? '#e5a138' : '#c4841d',
    red: dark ? '#e05252' : '#c43c3c',
    green: dark ? '#4eaa7a' : '#2f8a5b',
    border: dark ? '#1c2333' : '#d9d2c3',
    panel: dark ? '#0e121b' : '#faf7f0',
  };
}

export function InventoryEChart({
  facility,
  height = 260,
}: {
  facility: FacilityState | undefined;
  height?: number;
}) {
  const t = useChartTheme();
  const option = useMemo(() => {
    if (!facility || facility.series.length === 0) return {};
    const days = facility.series.map((p) => p.day);
    const inv = facility.series.map((p) => p.usableInventoryKbbl);
    const breach = facility.breachDay;
    return {
      backgroundColor: 'transparent',
      grid: { left: 48, right: 16, top: 28, bottom: 32 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: days,
        name: 'Day',
        axisLabel: { color: t.text },
        axisLine: { lineStyle: { color: t.border } },
      },
      yAxis: {
        type: 'value',
        name: 'kbbl',
        axisLabel: { color: t.text },
        splitLine: { lineStyle: { color: t.border, opacity: 0.5 } },
      },
      series: [
        {
          type: 'line',
          data: inv,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: t.amber, width: 2 },
          areaStyle: { color: t.amber, opacity: 0.15 },
          markLine: breach
            ? {
                symbol: 'none',
                label: { color: t.red, formatter: `Breach D${Math.round(breach)}` },
                lineStyle: { color: t.red, type: 'dashed' },
                data: [{ xAxis: String(Math.round(breach)) }],
              }
            : undefined,
        },
      ],
      animationDuration: 600,
    };
  }, [facility, t]);

  if (!facility) {
    return (
      <div className="border border-orbit-border bg-orbit-panel p-4 text-sm text-orbit-ink-dim">
        No inventory series.
      </div>
    );
  }

  return (
    <div className="border border-orbit-border bg-orbit-panel">
      <div className="border-b border-orbit-border px-4 py-3">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
          Inventory depletion
        </h3>
        <p className="text-xs text-orbit-ink-dim">{facility.name} · solver series</p>
      </div>
      <ReactECharts
        key={t.dark ? 'dark' : 'light'}
        option={option}
        style={{ height }}
        opts={{ renderer: 'canvas' }}
        notMerge
      />
    </div>
  );
}

export function ScenarioCompareEChart({
  rows,
  activeId,
  height = 240,
}: {
  rows: { id: string; label: string; dtfb: number | null; coverage: number; cost: number }[];
  activeId: string;
  height?: number;
}) {
  const t = useChartTheme();
  const option = useMemo(
    () => ({
      backgroundColor: 'transparent',
      grid: { left: 48, right: 16, top: 40, bottom: 40 },
      legend: { textStyle: { color: t.text }, top: 4 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: rows.map((r) => r.label),
        axisLabel: { color: t.text, fontSize: 10 },
        axisLine: { lineStyle: { color: t.border } },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Days / %',
          axisLabel: { color: t.text },
          splitLine: { lineStyle: { color: t.border, opacity: 0.4 } },
        },
        {
          type: 'value',
          name: '$M',
          axisLabel: { color: t.text },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: 'DTFB',
          type: 'bar',
          data: rows.map((r) => ({
            value: r.dtfb ?? 0,
            itemStyle: { color: r.id === activeId ? t.red : t.red + '88' },
          })),
        },
        {
          name: 'Coverage %',
          type: 'line',
          data: rows.map((r) => r.coverage),
          itemStyle: { color: t.green },
        },
        {
          name: 'Cost $M',
          type: 'line',
          yAxisIndex: 1,
          data: rows.map((r) => r.cost / 1e6),
          itemStyle: { color: t.amber },
        },
      ],
      animationDuration: 700,
    }),
    [rows, activeId, t],
  );

  return (
    <div className="border border-orbit-border bg-orbit-panel">
      <div className="border-b border-orbit-border px-4 py-3">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
          Scenario comparison
        </h3>
      </div>
      <ReactECharts
        key={t.dark ? 'dark' : 'light'}
        option={option}
        style={{ height }}
        opts={{ renderer: 'canvas' }}
        notMerge
      />
    </div>
  );
}

export function StrategyFrontierEChart({
  strategies,
  height = 260,
}: {
  strategies: Recommendation[];
  height?: number;
}) {
  const t = useChartTheme();
  const option = useMemo(
    () => ({
      backgroundColor: 'transparent',
      grid: { left: 48, right: 24, top: 24, bottom: 40 },
      tooltip: {
        formatter: (p: { data: { name: string; value: number[] } }) =>
          `${p.data.name}<br/>Cost $${(p.data.value[0] / 1e6).toFixed(1)}M · +${p.data.value[1]}d`,
      },
      xAxis: {
        name: 'Incremental cost ($)',
        type: 'value',
        axisLabel: {
          color: t.text,
          formatter: (v: number) => `$${(v / 1e6).toFixed(0)}M`,
        },
        splitLine: { lineStyle: { color: t.border, opacity: 0.4 } },
      },
      yAxis: {
        name: 'Days gained',
        type: 'value',
        axisLabel: { color: t.text },
        splitLine: { lineStyle: { color: t.border, opacity: 0.4 } },
      },
      series: [
        {
          type: 'scatter',
          symbolSize: (val: number[]) => 12 + val[1] * 1.2,
          data: strategies.map((s) => ({
            name: s.strategyName,
            value: [s.incrementalCostUsd, s.daysGained],
            itemStyle: {
              color: s.rank === 1 ? t.amber : t.text,
              opacity: s.rank === 1 ? 0.95 : 0.45,
            },
          })),
        },
      ],
      animationDuration: 650,
    }),
    [strategies, t],
  );

  return (
    <div className="border border-orbit-border bg-orbit-panel">
      <div className="border-b border-orbit-border px-4 py-3">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
          Strategy · cost vs continuity
        </h3>
      </div>
      <ReactECharts
        key={t.dark ? 'dark' : 'light'}
        option={option}
        style={{ height }}
        opts={{ renderer: 'canvas' }}
        notMerge
      />
    </div>
  );
}

export function ConcentrationEChart({
  title,
  items,
  height = 220,
}: {
  title: string;
  items: { name: string; value: number }[];
  height?: number;
}) {
  const t = useChartTheme();
  const option = useMemo(
    () => ({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['42%', '68%'],
          data: items.map((i, idx) => ({
            name: i.name,
            value: i.value,
            itemStyle: {
              color: [t.amber, t.red, t.green, t.text, '#2b354c', '#b87b20'][idx % 6],
            },
          })),
          label: { color: t.text, fontSize: 10 },
        },
      ],
      animationDuration: 600,
    }),
    [items, t],
  );

  return (
    <div className="border border-orbit-border bg-orbit-panel">
      <div className="border-b border-orbit-border px-4 py-3">
        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-orbit-amber">
          {title}
        </h3>
      </div>
      <ReactECharts
        key={t.dark ? 'dark' : 'light'}
        option={option}
        style={{ height }}
        opts={{ renderer: 'canvas' }}
        notMerge
      />
    </div>
  );
}

export function BindingFacilityChart({ solved }: { solved: SolvedState }) {
  const facility =
    solved.facilityStates.find((f) => f.facilityId === solved.bindingFacilityId) ??
    solved.facilityStates.find((f) => f.atRisk) ??
    solved.facilityStates[0];
  return <InventoryEChart facility={facility} />;
}
