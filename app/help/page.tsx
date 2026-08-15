import type { Metadata } from 'next';
import Link from 'next/link';
import OrbitShell from '@/components/orbit/OrbitShell';
import { METRICS } from '@/lib/explain/metrics';

export const metadata: Metadata = {
  title: 'ORBIT · Help Center',
  description: 'Plain-English explanations of ORBIT concepts, metrics, and workflow.',
};

const WORKFLOW = [
  {
    step: 1,
    title: 'Network',
    description: 'See the physical supply network: suppliers, routes, ports, storage, and refineries. Understand where the dependency sits.',
  },
  {
    step: 2,
    title: 'Command Center',
    description: 'Read the current operating picture: how many days until the first facility breaches its minimum threshold, and what is at risk.',
  },
  {
    step: 3,
    title: 'Scenario',
    description: 'Stress-test disruption length and market conditions. See how continuity and cost change across different durations.',
  },
  {
    step: 4,
    title: 'Decision',
    description: 'Review ORBIT\'s recommended response. Modify specific actions to see how the consequences change, then approve or reject.',
  },
  {
    step: 5,
    title: 'Ledger',
    description: 'The auditable record of what was decided, why, and under which assumptions.',
  },
];

const GLOSSARY = [
  {
    term: 'Strait of Hormuz',
    definition: 'A narrow waterway between Iran and Oman through which approximately 20% of the world\'s oil passes daily.',
    whyItMatters: 'A disruption here forces cargo onto longer alternative routes, creating delays that inventory must bridge.',
  },
  {
    term: 'Days to First Breach',
    definition: 'The number of days before a refinery\'s usable crude inventory falls below its minimum operating requirement.',
    whyItMatters: 'This is the earliest physical failure point. If no response is approved, operations must be curtailed on this day.',
  },
  {
    term: 'Transit Gap',
    definition: 'The time between the last disrupted cargo arrival and the first replacement cargo arrival.',
    whyItMatters: 'Inventory must cover this period. If working stock cannot bridge the gap, a facility crosses its minimum threshold.',
  },
  {
    term: 'Operational Continuity Index',
    definition: 'A 0-100 score summarizing network resilience based on supply diversity, route diversity, and inventory coverage.',
    whyItMatters: 'A single number that captures overall network health. Compare before and after a response — not as an absolute grade.',
  },
  {
    term: 'Crude compatibility',
    definition: 'Whether a specific crude grade can be processed by a given refinery based on API gravity and sulphur content.',
    whyItMatters: 'A cheaper or nearer cargo is useless if the refinery cannot run it. This constraint blocks some replacement options.',
  },
  {
    term: 'Supply coverage',
    definition: 'The percentage of planned crude demand that remains fulfilled under the current scenario.',
    whyItMatters: 'Shows how much of the system\'s planned supply still works after disruption and mitigation.',
  },
  {
    term: 'Daily shortfall',
    definition: 'The volume of crude per day that remains unmet after disruption and any selected response.',
    whyItMatters: 'Shortfall drives inventory drawdown and eventual facility risk.',
  },
  {
    term: 'Working stock',
    definition: 'Crude inventory available to sustain operations before strategic or locked reserves.',
    whyItMatters: 'This is the physical buffer that covers the transit gap between disrupted and replacement cargo.',
  },
  {
    term: 'Supplier concentration',
    definition: 'A measure of how集中 crude supply is across suppliers. Higher concentration means more dependency risk.',
    whyItMatters: 'A concentrated supplier base means one disruption can remove a large share of available supply.',
  },
  {
    term: 'Route concentration',
    definition: 'A measure of how集中 deliveries are across shipping corridors.',
    whyItMatters: 'Heavy reliance on one corridor (like Hormuz) creates structural exposure to disruption.',
  },
  {
    term: 'Strategy',
    definition: 'A set of actions (reroutes, inventory releases, demand prioritization) that ORBIT evaluates against physical constraints.',
    whyItMatters: 'Each strategy has a cost, a continuity gain, and trade-offs. The operator chooses which to approve.',
  },
  {
    term: 'Amendment',
    definition: 'A modification to ORBIT\'s recommended strategy, typically removing one or more actions.',
    whyItMatters: 'Allows the operator to test what happens when specific actions are excluded, then see the re-solved consequences.',
  },
];

const MAP_COLORS = [
  { color: 'bg-orbit-green', label: 'Active route', description: 'Currently carrying crude supply.' },
  { color: 'bg-orbit-red', label: 'Disrupted route', description: 'Unavailable due to the Hormuz closure.' },
  { color: 'bg-orbit-amber', label: 'Replacement route', description: 'Alternative supply path during the disruption.' },
  { color: 'bg-orbit-ink-faint', label: 'Incompatible route', description: 'Cannot be used due to crude compatibility constraints.' },
];

export default function HelpPage() {
  const metrics = Object.values(METRICS);

  return (
    <OrbitShell title="Help Center" atmosphere={false}>
      <div className="mx-auto max-w-3xl space-y-12">
        <header className="space-y-3">
          <h1 className="font-display text-3xl text-orbit-ink sm:text-4xl">Help Center</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-orbit-ink-dim sm:text-base">
            ORBIT is decision intelligence for physical energy continuity. It models what happens when
            a corridor like Hormuz is unavailable, how long inventory can bridge the wait for
            replacement cargo, and which response options buy more time — while a human remains the
            final decision-maker.
          </p>
          <p className="text-xs text-orbit-ink-faint">
            Illustrative synthetic operational data on real geography — not a live operations feed.
          </p>
        </header>

        {/* What is ORBIT */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">What is ORBIT?</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              Energy networks do not fail when a route disappears. They fail when the replacement arrives too late.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              ORBIT follows the physical chain of events: disruption creates a transit gap, the gap creates
              inventory pressure, inventory pressure creates facility risk, and facility risk demands a decision.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              At every step, ORBIT provides analysis. The human operator makes the decision.
            </p>
          </div>
        </section>

        {/* How ORBIT works */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">How ORBIT works</h2>
          <p className="text-sm text-orbit-ink-dim">
            ORBIT follows a clear chain: disruption, physical impact, transit gap, inventory pressure,
            facility risk, mitigation options, recommendation, human decision, auditable record.
          </p>
        </section>

        {/* Workflow */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">The ORBIT workflow</h2>
          <ol className="space-y-3">
            {WORKFLOW.map((step) => (
              <li key={step.step} className="flex gap-4 border border-orbit-border bg-orbit-panel p-4">
                <span className="text-xs font-semibold text-orbit-amber shrink-0 w-5">
                  {step.step}.
                </span>
                <div>
                  <p className="text-sm font-medium text-orbit-ink">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Map legend */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Reading the map</h2>
          <p className="text-sm text-orbit-ink-dim">
            The map shows the physical supply network. Click any element to see details.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {MAP_COLORS.map((item) => (
              <div key={item.label} className="flex items-start gap-3 border border-orbit-border bg-orbit-panel p-3">
                <span className={`w-3 h-3 rounded-full shrink-0 mt-0.5 ${item.color}`} />
                <div>
                  <p className="text-xs font-medium text-orbit-ink">{item.label}</p>
                  <p className="text-[10px] text-orbit-ink-dim">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Understanding disruptions */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Understanding disruptions</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              When the Strait of Hormuz is unavailable, cargo that would normally transit through it must
              take longer alternative routes (Cape of Good Hope, Red Sea). This creates a gap between
              when disrupted cargo stops arriving and when replacement cargo can land.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              Working refinery inventory is the only buffer that can bridge this delay. If inventory
              is insufficient, facilities must reduce their operating rate or shut down units.
            </p>
          </div>
        </section>

        {/* Understanding the transit gap */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Understanding the transit gap</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              The transit gap is the number of days between the last disrupted cargo arrival and the first
              viable replacement cargo arrival. This is not just about distance — it includes port congestion,
              draft limitations, and crude compatibility checks.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              ORBIT compares cargo arrival timing with usable inventory and refinery requirements to
              determine whether the gap can be bridged.
            </p>
          </div>
        </section>

        {/* Understanding facility risk */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Understanding facility risk</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              Each refinery has a minimum sustainable operating rate. Below this threshold, units must
              begin shutting down. ORBIT calculates the day when usable inventory at each facility
              falls below this minimum.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              The first breach is the earliest day any facility crosses its threshold. This is the
              critical decision point.
            </p>
          </div>
        </section>

        {/* Understanding strategies */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Understanding strategies</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              ORBIT evaluates multiple response strategies. Each strategy is a set of actions:
              rerouting cargo, releasing inventory, substituting crude grades, or prioritizing demand.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              Strategies are ranked by continuity gain per incremental cost. The operator can
              modify any strategy by removing specific actions and seeing the re-solved consequences.
            </p>
          </div>
        </section>

        {/* Understanding the decision engine */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Understanding the decision engine</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              The Decision Engine presents ORBIT&apos;s recommendation, the action plan, and the trade-offs.
              You can modify the plan, see how the physical consequences change, and then approve or reject.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              Every approved decision is recorded in the Ledger with frozen assumptions, creating
              an auditable trail.
            </p>
          </div>
        </section>

        {/* Understanding the Ledger */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Understanding the Ledger</h2>
          <div className="border border-orbit-border bg-orbit-panel p-5 space-y-3">
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              The Ledger is the accountability layer. It records what was decided, why, under which
              assumptions, and what the projected outcome was. This creates a complete audit trail
              for regulatory and operational review.
            </p>
          </div>
        </section>

        {/* Glossary */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Glossary</h2>
          <div className="space-y-3">
            {GLOSSARY.map((item) => (
              <article key={item.term} className="border border-orbit-border bg-orbit-panel p-4">
                <h3 className="text-sm font-medium text-orbit-ink">{item.term}</h3>
                <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{item.definition}</p>
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
                  <span className="font-medium text-orbit-ink">Why it matters: </span>
                  {item.whyItMatters}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Metric glossary */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Metric definitions</h2>
          <div className="space-y-3">
            {metrics.map((m) => (
              <article key={m.key} className="border border-orbit-border bg-orbit-panel p-4">
                <h3 className="text-sm font-medium text-orbit-ink">{m.label}</h3>
                {m.alias && (
                  <p className="mt-0.5 text-[10px] text-orbit-ink-faint">
                    Also called: {m.alias}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">{m.what}</p>
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
                  <span className="font-medium text-orbit-ink">Why it matters: </span>
                  {m.why}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
                  <span className="font-medium text-orbit-ink">How ORBIT uses it: </span>
                  {m.how}
                </p>
                {m.interpret && (
                  <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
                    <span className="font-medium text-orbit-ink">How to read it: </span>
                    {m.interpret}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Quick links */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Continue exploring</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/command" className="border border-orbit-border bg-orbit-panel p-4 hover:border-orbit-amber transition-colors">
              <p className="text-sm font-medium text-orbit-ink">Command Center</p>
              <p className="mt-1 text-xs text-orbit-ink-dim">See what is happening now</p>
            </Link>
            <Link href="/network" className="border border-orbit-border bg-orbit-panel p-4 hover:border-orbit-amber transition-colors">
              <p className="text-sm font-medium text-orbit-ink">Network</p>
              <p className="mt-1 text-xs text-orbit-ink-dim">Explore the supply network</p>
            </Link>
            <Link href="/simulate" className="border border-orbit-border bg-orbit-panel p-4 hover:border-orbit-amber transition-colors">
              <p className="text-sm font-medium text-orbit-ink">Scenario</p>
              <p className="mt-1 text-xs text-orbit-ink-dim">Stress-test disruption durations</p>
            </Link>
            <Link href="/decide" className="border border-orbit-border bg-orbit-panel p-4 hover:border-orbit-amber transition-colors">
              <p className="text-sm font-medium text-orbit-ink">Decision</p>
              <p className="mt-1 text-xs text-orbit-ink-dim">Review and approve responses</p>
            </Link>
          </div>
        </section>

        <footer className="border-t border-orbit-border pt-6 pb-8 text-xs text-orbit-ink-faint">
          Illustrative synthetic dataset — not operational data.
        </footer>
      </div>
    </OrbitShell>
  );
}
