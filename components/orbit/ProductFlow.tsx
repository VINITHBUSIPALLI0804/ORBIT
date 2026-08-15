import Link from 'next/link';

const STEPS = [
  {
    n: '01',
    label: 'COMMAND',
    question: 'Where are we?',
    detail: 'Immediate operational situation, days to first breach, and network status.',
    href: '/command',
  },
  {
    n: '02',
    label: 'NETWORK',
    question: 'Why are we exposed?',
    detail: 'Trace dependency through suppliers, routes, ports, storage, and refinery metallurgy.',
    href: '/network',
  },
  {
    n: '03',
    label: 'SCENARIO',
    question: 'What happens?',
    detail: 'Stress-test 30, 60, 90, and 180-day closures with macro and freight perturbations.',
    href: '/simulate',
  },
  {
    n: '04',
    label: 'DECIDE',
    question: 'What should we do?',
    detail: 'Inspect ORBIT recommendations, amend specific actions, re-solve, and approve.',
    href: '/decide',
  },
  {
    n: '05',
    label: 'LEDGER',
    question: 'What did we decide?',
    detail: 'Immutable audit trail of approved response plans, frozen assumptions, and rationale.',
    href: '/ledger',
  },
];

/**
 * The product's sequential decision journey — connects all 5 operational screens.
 */
export default function ProductFlow() {
  return (
    <section aria-labelledby="product-flow-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="product-flow-heading"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          DECISION INTELLIGENCE ARCHITECTURE
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Five connected operational stages
        </span>
      </div>

      <div className="mt-6 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((step) => (
          <Link
            key={step.n}
            href={step.href}
            className="group relative flex flex-col justify-between bg-orbit-panel p-5 transition-all hover:bg-orbit-panel-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orbit-amber"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-orbit-amber">
                  {step.n}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint group-hover:text-orbit-amber transition-colors">
                  {step.href} →
                </span>
              </div>
              <p className="mt-3 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-orbit-ink group-hover:text-orbit-amber transition-colors">
                {step.label}
              </p>
              <p className="mt-1 text-xs font-medium text-orbit-amber/90">
                &ldquo;{step.question}&rdquo;
              </p>
              <p className="mt-2 text-xs leading-relaxed text-orbit-ink-dim">
                {step.detail}
              </p>
            </div>

            <div className="mt-4 h-[2px] w-full bg-orbit-border group-hover:bg-orbit-amber/60 transition-colors" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
