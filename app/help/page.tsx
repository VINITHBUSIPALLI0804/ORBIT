import type { Metadata } from 'next';
import Link from 'next/link';
import OrbitShell from '@/components/orbit/OrbitShell';
import { METRICS } from '@/lib/explain/metrics';

export const metadata: Metadata = {
  title: 'ORBIT · Help',
  description: 'Plain-English explanations of ORBIT concepts, metrics, and workflow.',
};

const WORKFLOW = [
  {
    title: 'Network',
    body: 'See where supply, routes, ports, storage, and refineries sit — and which paths depend on Hormuz.',
  },
  {
    title: 'Command',
    body: 'Read the current operating picture: timing to first breach, coverage, and shortfall.',
  },
  {
    title: 'Scenario',
    body: 'Stress-test disruption length and see how continuity and cost change.',
  },
  {
    title: 'Decision',
    body: 'Review ORBIT’s recommended response, amend actions, then approve or reject.',
  },
  {
    title: 'Ledger',
    body: 'Inspect the auditable record of what was decided and why.',
  },
];

export default function HelpPage() {
  const metrics = Object.values(METRICS);

  return (
    <OrbitShell title="Help" atmosphere={false}>
      <div className="mx-auto max-w-3xl space-y-10">
        <header className="space-y-3">
          <p className="text-xs font-medium tracking-wide text-orbit-ink-faint">Help center</p>
          <h1 className="font-display text-3xl text-orbit-ink sm:text-4xl">Understand ORBIT</h1>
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

        <section className="space-y-4">
          <h2 className="text-lg text-orbit-ink">Workflow</h2>
          <ol className="space-y-3">
            {WORKFLOW.map((step, i) => (
              <li key={step.title} className="border border-orbit-border bg-orbit-panel p-4">
                <p className="text-sm font-medium text-orbit-ink">
                  {i + 1}. {step.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg text-orbit-ink">Glossary</h2>
          <div className="space-y-3">
            {metrics.map((m) => (
              <article key={m.key} className="border border-orbit-border bg-orbit-panel p-4">
                <h3 className="text-sm font-medium text-orbit-ink">{m.label}</h3>
                {m.alias && (
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
                    {m.alias}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">{m.what}</p>
                <p className="mt-2 text-sm leading-relaxed text-orbit-ink-dim">
                  <span className="font-medium text-orbit-ink">Why it matters: </span>
                  {m.why}
                </p>
              </article>
            ))}
          </div>
        </section>

        <p className="pb-8 text-sm text-orbit-ink-dim">
          <Link href="/command" className="text-orbit-amber hover:underline">
            Open Command Center
          </Link>
        </p>
      </div>
    </OrbitShell>
  );
}
