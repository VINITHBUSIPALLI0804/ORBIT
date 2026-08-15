import type { SolvedState } from '@/types/orbit';
import ConsequenceMetrics from '@/components/orbit/ConsequenceMetrics';

/**
 * Compact network-health strip: executive view of supply coverage, shortfall,
 * incremental cost, facilities at risk, and OCI.
 */
export default function NetworkHealthStrip({ solved }: { solved: SolvedState }) {
  const atRisk = solved.facilityStates.filter((f) => f.atRisk);

  return (
    <section
      aria-label="Network health indicators"
      className="flex flex-1 flex-col justify-between"
    >
      <ConsequenceMetrics
        supplyCoveragePct={solved.supplyCoveragePct}
        volumeShortfallKbd={solved.volumeShortfallKbd}
        incrementalCostUsd={solved.incrementalCostUsd}
        oci={solved.oci}
        ociLabel="OCI CONTINUITY SCORE"
        atRiskCount={atRisk.length}
        totalFacilities={solved.facilityStates.length}
        atRiskNames={atRisk.map((f) => f.name)}
      />
      <p className="mt-2 text-[10px] leading-relaxed text-orbit-ink-faint">
        OCI is an authored product continuity metric. Illustrative synthetic calculation.
      </p>
    </section>
  );
}
