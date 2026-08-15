import Link from 'next/link';
import type { Network, SlateCheck, SolvedState, Supplier, Facility } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';

import OrbitShell from '@/components/orbit/OrbitShell';
import ThesisDiagram from '@/components/orbit/ThesisDiagram';
import SignatureMetric from '@/components/orbit/SignatureMetric';
import TransitGapBreakdown from '@/components/orbit/TransitGapBreakdown';
import SlateShowcase from '@/components/orbit/SlateShowcase';
import ProductFlow from '@/components/orbit/ProductFlow';
import WhyOrbit from '@/components/orbit/WhyOrbit';
import HumanLoop from '@/components/orbit/HumanLoop';

export interface BlockedPair {
  supplier: Supplier;
  facility: Facility;
  check: SlateCheck;
}

/**
 * The most illustrative blocked substitution: a replacement grade that would
 * reach the sea outside the corridor, refused by the receiving plant. The
 * largest-volume non-Hormuz candidate wins, so the choice is data-driven and
 * stable — never authored.
 */
const selectBlockedPair = (solved: SolvedState, n: Network): BlockedPair | null => {
  const blocked = solved.slateChecks
    .map((check) => ({
      check,
      supplier: n.suppliers.find((s) => s.id === check.supplierId),
      facility: n.facilities.find((f) => f.id === check.facilityId),
    }))
    .filter(
      (x): x is { check: SlateCheck; supplier: Supplier; facility: Facility } =>
        x.supplier !== undefined &&
        x.facility !== undefined &&
        !x.check.compatible,
    );

  const preferred =
    blocked
      .filter((x) => x.supplier.corridor !== 'hormuz')
      .sort((a, b) => b.supplier.nominalVolumeKbd - a.supplier.nominalVolumeKbd)[0] ??
    blocked[0];

  return preferred ?? null;
};

/**
 * The thesis homepage — explains ORBIT in twenty seconds:
 * disruption → transit gap → inventory → slate → human decision.
 * Every number is solve()'s own output for the authored 90-day scenario;
 * nothing is hard-coded.
 */
export default function HomeThesis() {
  const solved = solve(network, baselineScenario);
  const blockedPair = selectBlockedPair(solved, network);

  return (
    <OrbitShell
      title="Product Thesis"
      scenarioContext="Baseline · 90-Day Closure"
    >
      <div className="space-y-16 sm:space-y-20">
        {/* HERO SECTION */}
        <section aria-labelledby="hero-heading" className="pt-4 pb-6 border-b border-orbit-border">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orbit-amber" aria-hidden="true" />
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-amber">
                ORBIT · Energy Continuity Decision Intelligence
              </p>
            </div>
            <h1
              id="hero-heading"
              className="text-4xl font-semibold tracking-tight text-orbit-ink sm:text-6xl lg:text-7xl leading-[1.05]"
            >
              When Hormuz closes,<br />
              <span className="text-orbit-amber">the clock starts.</span>
            </h1>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-orbit-ink-dim sm:text-lg">
              ORBIT models the physical gap between disrupted supply and
              replacement cargo, identifies the first point of failure, and lets
              decision-makers test the response before approving it.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/command"
                className="border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-orbit-bg transition-colors hover:bg-orbit-amber/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
              >
                Open Command Center →
              </Link>
              <Link
                href="/network"
                className="border border-orbit-border-strong px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-orbit-ink-dim transition-colors hover:border-orbit-amber hover:text-orbit-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
              >
                Inspect Network Exposure
              </Link>
            </div>
          </div>
        </section>

        {/* THESIS SEQUENCE DIAGRAM */}
        <ThesisDiagram />

        {/* SIGNATURE PHYSICAL METRIC */}
        <SignatureMetric
          daysToFirstBreach={solved.daysToFirstBreach}
          bindingConstraint={solved.bindingConstraint}
        />

        {/* THE TRANSIT GAP */}
        <TransitGapBreakdown transitGap={solved.transitGap} />

        {/* SLATE COMPATIBILITY SHOWCASE */}
        <SlateShowcase pair={blockedPair} />

        {/* PRODUCT JOURNEY FLOW */}
        <ProductFlow />

        {/* SYSTEM PILLARS */}
        <WhyOrbit />

        {/* HUMAN-IN-THE-LOOP PHILOSOPHY */}
        <HumanLoop />

        {/* NEXT STEP JUMP */}
        <section aria-label="Begin analysis" className="border-t border-orbit-border pt-10 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 bg-orbit-panel p-6 sm:p-8 border border-orbit-border">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-amber">
                Operational Terminal
              </p>
              <h2 className="text-xl sm:text-2xl font-medium text-orbit-ink mt-1">
                Enter the live decision workspace
              </h2>
              <p className="text-sm text-orbit-ink-dim mt-1 max-w-xl">
                Begin with the Command Center to inspect the current state of the network,
                then progress through exposure, scenario simulation, and decision amendment.
              </p>
            </div>
            <Link
              href="/command"
              className="inline-flex items-center justify-center shrink-0 border border-orbit-amber bg-orbit-amber px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-orbit-bg hover:bg-orbit-amber/90 transition-colors"
            >
              Enter Command Center →
            </Link>
          </div>
        </section>

        {/* DATA HONESTY FOOTER */}
        <footer className="border-t border-orbit-border pt-6 pb-12 text-xs text-orbit-ink-faint space-y-2">
          <p className="max-w-3xl leading-relaxed">
            Illustrative synthetic dataset — not operational data. Place names represent real geography;
            volumes, inventories, prices, slate envelopes and contracts describe no actual company or facility.
            Deterministic constrained strategy scoring; no trained model, no external calls.
          </p>
          <div className="flex flex-wrap gap-4 pt-2 font-mono text-[10px] uppercase tracking-[0.12em]">
            <Link href="/command" className="hover:text-orbit-amber">Command</Link>
            <Link href="/network" className="hover:text-orbit-amber">Network</Link>
            <Link href="/simulate" className="hover:text-orbit-amber">Scenario</Link>
            <Link href="/decide" className="hover:text-orbit-amber">Decide</Link>
            <Link href="/ledger" className="hover:text-orbit-amber">Ledger</Link>
            <Link href="/dev" className="hover:text-orbit-amber">Verification (/dev)</Link>
          </div>
        </footer>
      </div>
    </OrbitShell>
  );
}
