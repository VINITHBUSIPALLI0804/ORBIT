const PILLARS = [
  {
    title: 'Time',
    body: 'The first breach is a physical date, not an abstract score.',
  },
  {
    title: 'Transit gap',
    body: 'Substitution creates a gap that inventory must bridge.',
  },
  {
    title: 'Slate compatibility',
    body: 'Replacement barrels must actually work for the receiving refinery.',
  },
];

/**
 * Why ORBIT — the three ideas that distinguish a continuity decision system
 * from a route-finder.
 */
export default function WhyOrbit() {
  return (
    <section aria-labelledby="why-orbit-heading" className="border-t border-orbit-border pt-8">
      <h2
        id="why-orbit-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-ink-faint"
      >
        Why ORBIT
      </h2>

      <div className="mt-4 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        {PILLARS.map((p) => (
          <div key={p.title} className="bg-orbit-panel px-5 py-6 sm:px-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-orbit-amber">
              {p.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-orbit-ink-dim">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
