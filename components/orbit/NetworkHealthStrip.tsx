import type { SolvedState } from '@/types/orbit';
import ConsequenceMetrics from '@/components/orbit/ConsequenceMetrics';

/**
 * Compact network-health strip: the same solver values the Scenario Lab's
 * consequence strip shows (supply coverage, shortfall, incremental cost,
 * facilities at risk, OCI), with the mandatory OCI disclaimer alongside. No
 * new score is computed and OCI is never reinterpreted.
 */
export default function NetworkHealthStrip({ solved }: { solved: SolvedState }) {
  const atRisk = solved.facilityStates.filter((f) => f.atRisk);

  return (
    <section
      aria-label="Network health"
      className="flex flex-col justify-center border border-orbit-border bg-orbit-panel p-3 sm:p-4"
    >
      <ConsequenceMetrics
        supplyCoveragePct={solved.supplyCoveragePct}
        volumeShortfallKbd={solved.volumeShortfallKbd}
        incrementalCostUsd={solved.incrementalCostUsd}
        oci={solved.oci}
        ociLabel="ORBIT Continuity Index"
        atRiskCount={atRisk.length}
        totalFacilities={solved.facilityStates.length}
        atRiskNames={atRisk.map((f) => f.name)}
      />
      <p className="px-4 pb-1 pt-3 text-[11px] leading-relaxed text-orbit-ink-faint">
        OCI is a product metric proposed by ORBIT. Not an industry standard and
        not externally validated.
      </p>
    </section>
  );
}
