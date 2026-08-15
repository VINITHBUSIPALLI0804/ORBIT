import Link from 'next/link';

const STEPS = [
  {
    n: '01',
    verb: 'See',
    detail: "Understand the network's physical exposure.",
    href: '/network',
  },
  {
    n: '02',
    verb: 'Stress',
    detail: 'Test disruption duration and assumptions.',
    href: '/simulate',
  },
  {
    n: '03',
    verb: 'Decide',
    detail: "Amend ORBIT's recommendation and see the consequence.",
    href: '/decide',
  },
];

/**
 * The product's three stages — the primary navigation of the homepage. Each
 * card is the route itself, so the links are the product.
 */
export default function ProductFlow() {
  return (
    <section aria-labelledby="product-flow-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="product-flow-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        How ORBIT works
      </h2>

      <div className="mt-4 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        {STEPS.map((step) => (
          <Link
            key={step.n}
            href={step.href}
            className="group bg-orbit-panel px-5 py-6 hover:bg-orbit-border/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orbit-amber sm:px-6"
          >
            <span className="font-mono text-[11px] tracking-[0.2em] text-orbit-amber">
              {step.n}
            </span>
            <span className="mt-3 block text-2xl font-medium tracking-tight text-orbit-ink group-hover:text-orbit-amber">
              {step.verb}
            </span>
            <span className="mt-2 block text-sm leading-relaxed text-orbit-ink-dim">
              {step.detail}
            </span>
            <span className="mt-4 block font-mono text-[11px] uppercase tracking-[0.14em] text-orbit-ink-faint group-hover:text-orbit-amber">
              {step.href} →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
