import Link from 'next/link';
import type { Network, SlateCheck, SolvedState, Supplier, Facility } from '@/types/orbit';
import network, { baselineScenario } from '@/data/network';
import { solve } from '@/lib/solve';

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
 * The thesis homepage — the first thing a judge sees. Explains ORBIT in twenty
 * seconds: disruption → transit gap → inventory → slate → human decision. Every
 * number is solve()'s own output for the authored 90-day scenario; nothing is
 * hard-coded.
 */
export default function HomeThesis() {
  const solved = solve(network, baselineScenario);
  const blockedPair = selectBlockedPair(solved, network);

  const NAV = [
    { href: '/', label: 'Thesis' },
    { href: '/network', label: 'Network' },
    { href: '/command', label: 'Command Center' },
    { href: '/simulate', label: 'Scenario Lab' },
    { href: '/decide', label: 'Decision Engine' },
    { href: '/ledger', label: 'Continuity Ledger' },
  ];

  const navLinkClass =
    'font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-faint underline-offset-4 hover:text-orbit-amber hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber';

  return (
    <div className="flex min-h-screen flex-col bg-orbit-bg text-orbit-ink">
      <header className="sticky top-0 z-10 border-b border-orbit-border bg-orbit-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="font-mono text-xs font-semibold tracking-[0.2em] text-orbit-ink hover:text-orbit-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit-amber"
          >
            ORBIT
          </Link>
          <nav aria-label="Product" className="flex flex-wrap items-center gap-4">
            {NAV.map((item) =>
              item.href === '/' ? (
                <span key={item.href} aria-current="page" className="font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-amber">
                  {item.label}
                </span>
              ) : (
                <Link key={item.href} href={item.href} className={navLinkClass}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {/* HERO */}
        <section aria-labelledby="hero-heading" className="pb-16 pt-16 sm:pb-24 sm:pt-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-amber">
            ORBIT · Energy continuity decision system
          </p>
          <h1
            id="hero-heading"
            className="mt-6 max-w-4xl text-4xl font-medium leading-[1.05] tracking-tight text-orbit-ink sm:text-6xl"
          >
            When Hormuz closes,<br />the clock starts.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-orbit-ink-dim sm:text-lg">
            ORBIT models the physical gap between disrupted supply and
            replacement cargo, identifies the first point of failure, and lets
            decision-makers test the response before approving it.
          </p>
        </section>

        <ThesisDiagram />

        <SignatureMetric
          daysToFirstBreach={solved.daysToFirstBreach}
          bindingConstraint={solved.bindingConstraint}
        />

        <TransitGapBreakdown transitGap={solved.transitGap} />

        <SlateShowcase pair={blockedPair} />

        <ProductFlow />

        <WhyOrbit />

        <HumanLoop />
      </main>

      <footer className="mt-16 border-t border-orbit-border py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <p className="max-w-md text-xs leading-relaxed text-orbit-ink-faint">
            Illustrative synthetic dataset — not operational data. Deterministic
            constrained strategy scoring; no trained model, no external calls.
          </p>
          <nav aria-label="Product footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {NAV.filter((item) => item.href !== '/').map((item) => (
              <Link key={item.href} href={item.href} className={navLinkClass}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
