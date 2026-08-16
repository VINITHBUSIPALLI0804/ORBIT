import Link from 'next/link';
import type { Network, SlateCheck, SolvedState, Supplier, Facility } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';

import OrbitShell from '@/components/orbit/OrbitShell';
import LazyCinematicHomeMap from '@/components/map/LazyCinematicHomeMap';
import ThesisDiagram from '@/components/orbit/ThesisDiagram';
import SignatureMetric from '@/components/orbit/SignatureMetric';
import TransitGapPanel from '@/components/orbit/TransitGap';
import SlateShowcase from '@/components/orbit/SlateShowcase';
import ProductFlow from '@/components/orbit/ProductFlow';
import WhyOrbit from '@/components/orbit/WhyOrbit';
import HumanLoop from '@/components/orbit/HumanLoop';

export interface BlockedPair {
  supplier: Supplier;
  facility: Facility;
  check: SlateCheck;
}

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

export default function HomeThesis() {
  const solved = solve(network, baselineScenario);
  const blockedPair = selectBlockedPair(solved, network);

  return (
    <OrbitShell title="Product Thesis" scenarioContext="Baseline · 90-Day Closure" atmosphere={false}>
      <div className="-mx-4 -mt-8 space-y-14 sm:-mx-6 sm:-mt-10 lg:-mx-8 sm:space-y-16">
        <LazyCinematicHomeMap solved={solved} />

        <div className="mx-auto max-w-[1600px] space-y-14 px-4 sm:space-y-16 sm:px-6 lg:px-8">
          <section aria-label="How ORBIT works">
            <p className="text-xs font-medium tracking-wide text-orbit-ink-faint">How ORBIT works</p>
            <h2 className="mt-2 max-w-3xl font-display text-3xl text-orbit-ink sm:text-4xl">
              From disruption to an auditable human decision
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
              ORBIT follows physical timing: disruption, transit gap, inventory pressure, facility
              risk, mitigation options, recommendation, human approval, and ledger record.
            </p>
          </section>

          <ThesisDiagram />

          <SignatureMetric
            daysToFirstBreach={solved.daysToFirstBreach}
            bindingConstraint={solved.bindingConstraint}
          />

          <TransitGapPanel transitGap={solved.transitGap} blocked={null} />

          <SlateShowcase pair={blockedPair} />

          <ProductFlow />
          <WhyOrbit />
          <HumanLoop />

          <section aria-label="Product explanation video" className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-orbit-ink-faint">Understand ORBIT</p>
            <h3 className="mt-1 max-w-3xl font-display text-2xl text-orbit-ink">Understand ORBIT</h3>
            <p className="max-w-2xl text-sm leading-relaxed text-orbit-ink-dim">
              See how ORBIT turns supply disruption into an explainable operational decision.
            </p>

            <div className="mt-4 max-w-4xl overflow-hidden rounded-xl border border-orbit-border bg-orbit-panel">
              <video
                controls
                playsInline
                preload="metadata"
                className="w-full h-auto max-h-[65vh] bg-black"
              >
                <source
                  src="https://res.cloudinary.com/owdogn7e/video/upload/v1786888146/video.mp4"
                  type="video/mp4"
                />
                Your browser does not support HTML5 video.
              </video>
            </div>
          </section>

          <footer className="space-y-2 border-t border-orbit-border pt-6 pb-12 text-xs text-orbit-ink-faint">
            <p className="max-w-3xl leading-relaxed">
              Illustrative synthetic dataset — not operational data. Geography uses real coastlines
              and coordinates; volumes, inventories, prices, and contracts describe
              no actual company.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-[10px]">
              <Link href="/command" className="hover:text-orbit-amber">
                Command
              </Link>
              <Link href="/network" className="hover:text-orbit-amber">
                Network
              </Link>
              <Link href="/simulate" className="hover:text-orbit-amber">
                Scenario
              </Link>
              <Link href="/decide" className="hover:text-orbit-amber">
                Decide
              </Link>
              <Link href="/ledger" className="hover:text-orbit-amber">
                Ledger
              </Link>
              <Link href="/dev" className="hover:text-orbit-amber">
                Verification
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </OrbitShell>
  );
}
