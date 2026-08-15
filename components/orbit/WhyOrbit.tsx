const PILLARS = [
  {
    title: 'TIME & TRANSIT',
    sub: 'Physical Clock',
    body: 'The first breach is a concrete physical calendar date computed from tank draw rates and arrival schedules, not an abstract risk score.',
  },
  {
    title: 'THE TRANSIT GAP',
    sub: 'Buffer Requirement',
    body: 'Alternative non-Hormuz routes take 16+ extra days. Working refinery inventory is the only buffer that can bridge this delay.',
  },
  {
    title: 'SLATE COMPATIBILITY',
    sub: 'Metallurgical Limit',
    body: 'Crude is not fungible. API gravity and sulphur limits strictly dictate which replacement grades can be processed by each plant.',
  },
];

/**
 * Why ORBIT — the three core physical concepts.
 */
export default function WhyOrbit() {
  return (
    <section aria-labelledby="why-orbit-heading" className="border-t border-orbit-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="why-orbit-heading"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-orbit-ink-faint"
        >
          SYSTEM FIRST PRINCIPLES
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-orbit-ink-faint">
          Why continuity is not just route-finding
        </span>
      </div>

      <div className="mt-6 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        {PILLARS.map((p) => (
          <div key={p.title} className="bg-orbit-panel p-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-orbit-ink-faint">
              {p.sub}
            </span>
            <h3 className="mt-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-orbit-amber">
              {p.title}
            </h3>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-orbit-ink-dim">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
