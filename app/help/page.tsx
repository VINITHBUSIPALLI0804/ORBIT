import type { Metadata } from 'next';
import Link from 'next/link';
import OrbitShell from '@/components/orbit/OrbitShell';
import { METRICS } from '@/lib/explain/metrics';
import Walkthrough from '@/components/explain/Walkthrough';

export const metadata: Metadata = {
  title: 'ORBIT · Help Center',
  description: 'Plain-English explanations of ORBIT concepts, metrics, and workflow.',
};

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
      <Walkthrough />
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
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              <strong>The Hormuz problem:</strong> The Strait of Hormuz handles ~20% of global oil flow. A closure forces cargo
              onto longer routes (Cape of Good Hope, Red Sea), creating a transit gap of days to weeks. Working inventory
              must bridge this gap until replacement cargo arrives. If inventory is insufficient, refineries breach their
              minimum operating thresholds.
            </p>
            <p className="text-sm leading-relaxed text-orbit-ink-dim">
              <strong>How ORBIT converts disruption into a decision:</strong> ORBIT models the physical supply chain
              (suppliers → routes → ports → storage → refineries → demand), calculates day-by-day inventory drawdown
              under disruption, identifies the first facility to breach its minimum operating threshold (Days Until First Breach),
              evaluates response strategies (reroutes, inventory releases, grade substitutions), and presents a ranked
              recommendation. The human operator reviews, optionally amends, re-solves, and decides — creating an auditable
              record in the Continuity Ledger.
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

        {/* Core Terms */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Core Terms</h2>
          <p className="text-sm text-orbit-ink-dim">
            Primary labels use full terms. Abbreviations are shown as secondary metadata.
          </p>
          <div className="space-y-3">
            {[
              {
                term: 'Days Until First Breach (DTFB)',
                definition: 'The projected number of days until usable crude inventory at a binding facility falls below its minimum sustainable operating requirement.',
                why: 'This is the earliest physical continuity failure under the current disruption and response plan.',
              },
              {
                term: 'Transit Gap',
                definition: 'The number of days between the last disrupted cargo arrival and the first viable replacement cargo arrival.',
                why: 'Inventory must physically cover this window. If it cannot, facilities risk crossing minimum run thresholds.',
              },
              {
                term: 'Inventory Bridge',
                definition: 'The physical buffer of working crude inventory that covers the transit gap between disrupted and replacement cargo arrivals.',
                why: 'This is the only physical buffer that can span the arrival differential until new cargoes land.',
              },
              {
                term: 'Replacement Supply',
                definition: 'Crude cargoes sourced from alternative corridors (e.g., Cape of Good Hope, Red Sea, Pipeline) when the primary corridor is disrupted.',
                why: 'Replacement supply has longer transit times, creating the transit gap that inventory must bridge.',
              },
              {
                term: 'Refinery Run Rate',
                definition: 'The daily crude processing rate of a refinery, bounded by a minimum sustainable operating threshold and a nameplate maximum.',
                why: 'When inventory falls below the minimum run rate, the refinery must curtail or shut down units.',
              },
              {
                term: 'Shortfall',
                definition: 'The daily crude volume (thousand barrels per day) that remains unmet after disruption and any selected response.',
                why: 'Shortfall drives inventory drawdown and eventual facility risk.',
              },
              {
                term: 'Coverage',
                definition: 'The percentage of planned crude demand that remains fulfilled under the current scenario and response.',
                why: 'Shows how much of the system\'s planned supply still works after disruption and mitigation.',
              },
              {
                term: 'Cost',
                definition: 'The incremental response cost — estimated additional USD cost of mitigation actions such as reroutes and inventory release relative to doing nothing.',
                why: 'Continuity gains must be weighed against cost. The operator decides if the cost is justified.',
              },
              {
                term: 'Operational Continuity Index (OCI)',
                definition: 'A 0–100 composite resilience score from supply diversity, route diversity, and inventory cover.',
                why: 'It gives leaders a single continuity signal without hiding the underlying drivers. Compare before/after a response.',
              },
              {
                term: 'Supplier Concentration (HHI)',
                definition: 'Herfindahl–Hirschman Index of supplier volume shares. Higher means more dependency on fewer suppliers.',
                why: 'A concentrated supplier base means one disruption can remove a large share of available supply.',
              },
              {
                term: 'Route Concentration (HHI)',
                definition: 'Concentration index of route/corridor volume shares. Heavy reliance on one corridor creates structural exposure.',
                why: 'A concentrated corridor base (e.g., Hormuz) means one disruption can sever most supply.',
              },
              {
                term: 'Slate Compatibility',
                definition: 'Whether a crude grade fits a refinery\'s operating envelope (API gravity, sulphur content). A cheaper or nearer cargo is useless if the refinery cannot run it.',
                why: 'Metallurgical constraints block incompatible supplier–facility pairs, reducing effective replacement supply.',
              },
              {
                term: 'Metallurgical Constraint',
                definition: 'Physical property limits (API gravity range, max sulphur) that define which crude grades a refinery can process.',
                why: 'These hard physical bounds determine which replacement grades are actually usable at each facility.',
              },
              {
                term: 'Binding Constraint',
                definition: 'The specific facility and limitation (inventory, slate, throughput) that drives the first breach in the current solve.',
                why: 'Identifies exactly where and why continuity fails first, focusing the response where it matters most.',
              },
            ].map((item, idx) => (
              <article key={idx} className="border border-orbit-border bg-orbit-panel p-4">
                <h3 className="text-sm font-medium text-orbit-ink">{item.term}</h3>
                <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{item.definition}</p>
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
                  <span className="font-medium text-orbit-ink">Why it matters: </span>
                  {item.why}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Workflow */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">The ORBIT Workflow</h2>
          <p className="text-sm text-orbit-ink-dim">
            A linear chain from disruption to auditable decision:
          </p>
          <ol className="space-y-3">
            {[
              { step: 1, title: 'Disruption', desc: 'A corridor (e.g., Hormuz) becomes unavailable for a defined duration.' },
              { step: 2, title: 'Network Impact', desc: 'Routes through the disrupted corridor are severed. Active supply is cut.' },
              { step: 3, title: 'Exposure', desc: 'Facilities losing supply begin drawing down inventory. First breach is projected.' },
              { step: 4, title: 'Scenario', desc: 'The operator adjusts disruption duration, market conditions, and replacement availability.' },
              { step: 5, title: 'Consequence', desc: 'ORBIT re-solves: DTFB, transit gap, coverage, shortfall, cost, and affected facilities update.' },
              { step: 6, title: 'Recommendation', desc: 'ORBIT ranks strategies by continuity gain per incremental cost. Top strategy is presented.' },
              { step: 7, title: 'Amend', desc: 'The operator may remove specific actions (reroutes, releases, substitutions) from the plan.' },
              { step: 8, title: 'Re-solve', desc: 'ORBIT recalculates physical consequences of the amended plan (DTFB, coverage, cost update).' },
              { step: 9, title: 'Human Decision', desc: 'The operator Approves (authorizes execution) or Rejects (sends back for alternatives).' },
              { step: 10, title: 'Continuity Ledger', desc: 'The decision — original plan, amendments, rationale, frozen assumptions, timestamp — is frozen in the Ledger.' },
            ].map((step) => (
              <li key={step.step} className="flex gap-4 border border-orbit-border bg-orbit-panel p-4">
                <span className="text-xs font-semibold text-orbit-amber shrink-0 w-5">
                  {step.step}.
                </span>
                <div>
                  <p className="text-sm font-medium text-orbit-ink">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{step.desc}</p>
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

        {/* Map Guide */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Map Guide</h2>
          <p className="text-sm text-orbit-ink-dim">
            The map shows the physical crude supply network from suppliers through shipping routes to refineries.
            Click any element to see details in the inspector panel.
          </p>
          <div className="space-y-3">
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Map Layers</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0 mt-0.5 bg-orbit-green" />
                  <div>
                    <p className="font-medium text-orbit-ink">Active route</p>
                    <p className="text-xs text-orbit-ink-dim">Currently carrying crude supply on open corridors.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0 mt-0.5 bg-orbit-red" />
                  <div>
                    <p className="font-medium text-orbit-ink">Disrupted route</p>
                    <p className="text-xs text-orbit-ink-dim">Unavailable due to the Hormuz corridor closure.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0 mt-0.5 bg-orbit-amber" />
                  <div>
                    <p className="font-medium text-orbit-ink">Replacement route</p>
                    <p className="text-xs text-orbit-ink-dim">Alternative supply path (Cape of Good Hope, Red Sea, Pipeline).</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0 mt-0.5 bg-orbit-ink-faint" />
                  <div>
                    <p className="font-medium text-orbit-ink">Incompatible route</p>
                    <p className="text-xs text-orbit-ink-dim">Cannot be used due to crude compatibility constraints.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Map Markers</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <span className="text-orbit-ink-dim">◆</span>
                  <div>
                    <p className="font-medium text-orbit-ink">Supplier</p>
                    <p className="text-xs text-orbit-ink-dim">Crude source with grade, volume, API gravity, sulphur.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-orbit-ink">●</span>
                  <div>
                    <p className="font-medium text-orbit-ink">Port</p>
                    <p className="text-xs text-orbit-ink-dim">Loading or discharge terminal with throughput capacity.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-orbit-amber">▲</span>
                  <div>
                    <p className="font-medium text-orbit-ink">Refinery</p>
                    <p className="text-xs text-orbit-ink-dim">Processing facility with risk status and minimum run rate.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-orbit-green">■</span>
                  <div>
                    <p className="font-medium text-orbit-ink">Storage</p>
                    <p className="text-xs text-orbit-ink-dim">Tank farm with usable inventory and minimum operating level.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-orbit-red">⬤</span>
                  <div>
                    <p className="font-medium text-orbit-ink">Hormuz Strait</p>
                    <p className="text-xs text-orbit-ink-dim">Critical chokepoint — disrupted in active scenario.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-orbit-ink-faint">○</span>
                  <div>
                    <p className="font-medium text-orbit-ink">Demand</p>
                    <p className="text-xs text-orbit-ink-dim">Refinery demand center location.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Route Particles</h3>
              <p className="mt-2 text-sm text-orbit-ink-dim">
                Animated dots moving along routes indicate flow direction and volume. Disrupted routes show fewer, slower particles.
                Red particles = disrupted flow. Amber particles = replacement flow. Green particles = active flow.
              </p>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Corridors</h3>
              <p className="mt-2 text-sm text-orbit-ink-dim">
                Shipping corridors group routes by geographic path: Hormuz (disrupted), Red Sea, Cape of Good Hope, Suez, Pipeline/Fujairah.
                Filter by corridor using the map controls.
              </p>
            </div>
          </div>
        </section>

        {/* Chart Guide */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Chart Guide</h2>
          <p className="text-sm text-orbit-ink-dim">
            Each chart supports a specific decision. Below: what it shows, why it matters, and how to read it.
          </p>
          <div className="space-y-3">
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Transit Gap Timeline</h3>
              <div className="mt-2 space-y-2 text-sm text-orbit-ink-dim">
                <p><span className="font-medium text-orbit-ink">What it shows: </span>The physical arrival differential — original disrupted flow (gray), the gap (amber), and replacement flow (amber). The gap is the number of days inventory must bridge.</p>
                <p><span className="font-medium text-orbit-ink">Why it matters: </span>This is the physical window that working inventory must cover. If the gap exceeds usable inventory, a facility breaches.</p>
                <p><span className="font-medium text-orbit-ink">How to read it: </span>Original flow ends at disrupted transit days. Replacement flow starts at replacement transit days. The amber band between them is the gap — inventory must cover this many days.</p>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Binding Facility Inventory Trajectory</h3>
              <div className="mt-2 space-y-2 text-sm text-orbit-ink-dim">
                <p><span className="font-medium text-orbit-ink">What it shows: </span>Projected usable inventory at the facility driving the first breach, day by day.</p>
                <p><span className="font-medium text-orbit-ink">Why it matters: </span>Shows exactly when and why the first breach occurs. The horizontal line marks the minimum operating threshold.</p>
                <p><span className="font-medium text-orbit-ink">How to read it: </span>Green = above planned throughput. Amber = curtailing (below plan, above minimum). Red = breached (below minimum). The intersection with the red line is the first breach day (DTFB).</p>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Scenario Comparison</h3>
              <div className="mt-2 space-y-2 text-sm text-orbit-ink-dim">
                <p><span className="font-medium text-orbit-ink">What it shows: </span>Days Until First Breach, Supply Coverage, and Response Cost across disruption durations.</p>
                <p><span className="font-medium text-orbit-ink">Why it matters: </span>Shows how extending the closure changes the operational picture. Supports scenario planning.</p>
                <p><span className="font-medium text-orbit-ink">How to read it: </span>Each bar is a scenario duration. Higher DTFB = more time. Higher coverage = more supply fulfilled. Lower cost = cheaper response. Look for the knee in the curve.</p>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Strategy Cost/Continuity Frontier</h3>
              <div className="mt-2 space-y-2 text-sm text-orbit-ink-dim">
                <p><span className="font-medium text-orbit-ink">What it shows: </span>Incremental cost vs. continuity gain (days gained) for each strategy.</p>
                <p><span className="font-medium text-orbit-ink">Why it matters: </span>Supports the recommendation decision — the optimal strategy maximizes days gained per dollar.</p>
                <p><span className="font-medium text-orbit-ink">How to read it: </span>Each point is a strategy. Further right = more continuity gained. Higher up = more expensive. The top-right frontier represents best trade-offs. The recommended strategy is highlighted.</p>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Concentration Charts (Supplier / Route)</h3>
              <div className="mt-2 space-y-2 text-sm text-orbit-ink-dim">
                <p><span className="font-medium text-orbit-ink">What it shows: </span>Volume share distribution across suppliers or corridors. Uses Herfindahl–Hirschman Index (HHI).</p>
                <p><span className="font-medium text-orbit-ink">Why it matters: </span>High concentration (few large segments) means higher structural risk — one disruption removes more supply.</p>
                <p><span className="font-medium text-orbit-ink">How to read it: </span>Few large slices = high concentration = high risk. Many small slices = diversified = resilient. Compare before/after a response to see if concentration improved.</p>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Inventory Expiration / Expiration Timeline</h3>
              <div className="mt-2 space-y-2 text-sm text-orbit-ink-dim">
                <p><span className="font-medium text-orbit-ink">What it shows: </span>Day-by-day inventory drawdown at each facility, with replacement cargo arrivals marked.</p>
                <p><span className="font-medium text-orbit-ink">Why it matters: </span>Shows exactly when each facility crosses its minimum threshold, and which cargo arrivals extend the timeline.</p>
                <p><span className="font-medium text-orbit-ink">How to read it: </span>Each line is a facility. Downward slope = drawdown. Upward jumps = cargo arrivals. Crossing the red line = breach. Compare with/without a response to see the effect.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Status Guide */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-orbit-ink">Status Guide</h2>
          <div className="space-y-3">
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Facility Operational Status</h3>
              <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-start gap-3 p-3 border border-orbit-green/30 bg-orbit-green/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-green shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-green">Stable</p>
                    <p className="text-xs text-orbit-ink-dim">Meets full planned throughput.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-amber/30 bg-orbit-amber/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-amber shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-amber">Curtailing</p>
                    <p className="text-xs text-orbit-ink-dim">Below plan but above minimum.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-red/30 bg-orbit-red/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-red shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-red">Breached</p>
                    <p className="text-xs text-orbit-ink-dim">Falls below minimum operating threshold.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Alert Severity</h3>
              <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div className="flex items-start gap-3 p-3 border border-orbit-red/30 bg-orbit-red/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-red shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-red">Critical</p>
                    <p className="text-xs text-orbit-ink-dim">Immediate action required — active impact.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-amber/30 bg-orbit-amber/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-amber shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-amber">High</p>
                    <p className="text-xs text-orbit-ink-dim">Near-term risk — monitor closely.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-border-strong/30 bg-orbit-border/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-ink-faint shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-ink-dim">Medium</p>
                    <p className="text-xs text-orbit-ink-dim">Elevated awareness — track trend.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Decision Lifecycle</h3>
              <div className="mt-3 grid grid-cols-4 gap-3 text-sm">
                <div className="flex items-start gap-3 p-3 border border-orbit-amber/30 bg-orbit-amber/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-amber shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-amber">Recommended</p>
                    <p className="text-xs text-orbit-ink-dim">ORBIT solver recommendation.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-amber/30 bg-orbit-amber/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-amber shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-amber">Amended</p>
                    <p className="text-xs text-orbit-ink-dim">Modified by operator.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-green/30 bg-orbit-green/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-green shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-green">Approved</p>
                    <p className="text-xs text-orbit-ink-dim">Authorized for execution.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-red/30 bg-orbit-red/5 rounded">
                  <span className="w-2 h-2 rounded-full bg-orbit-red shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-red">Rejected</p>
                    <p className="text-xs text-orbit-ink-dim">Not authorized — alternative needed.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="border border-orbit-border bg-orbit-panel p-4">
              <h3 className="text-sm font-medium text-orbit-ink">Route Status</h3>
              <div className="mt-3 grid grid-cols-4 gap-3 text-sm">
                <div className="flex items-start gap-3 p-3 border border-orbit-green/30 bg-orbit-green/5 rounded">
                  <span className="w-3 h-3 rounded-full bg-orbit-green shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-green">Active</p>
                    <p className="text-xs text-orbit-ink-dim">Normal crude flow.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-red/30 bg-orbit-red/5 rounded">
                  <span className="w-3 h-3 rounded-full bg-orbit-red shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-red">Disrupted</p>
                    <p className="text-xs text-orbit-ink-dim">Unavailable due to Hormuz.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-amber/30 bg-orbit-amber/5 rounded">
                  <span className="w-3 h-3 rounded-full bg-orbit-amber shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-amber">Replacement</p>
                    <p className="text-xs text-orbit-ink-dim">Alternative supply path.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 border border-orbit-ink-faint/30 bg-orbit-border/5 rounded">
                  <span className="w-3 h-3 rounded-full bg-orbit-ink-faint shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-orbit-ink-dim">Incompatible</p>
                    <p className="text-xs text-orbit-ink-dim">Crude grade blocked.</p>
                  </div>
                </div>
              </div>
            </div>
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
