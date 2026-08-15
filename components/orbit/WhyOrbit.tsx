const PILLARS = [
  {
    title: 'Time and transit',
    sub: 'Physical clock',
    body: 'The first breach is a concrete physical calendar date computed from tank draw rates and arrival schedules, not an abstract risk score.',
  },
  {
    title: 'The transit gap',
    sub: 'Buffer requirement',
    body: 'Alternative non-Hormuz routes take 16+ extra days. Working refinery inventory is the only buffer that can bridge this delay.',
  },
  {
    title: 'Crude compatibility',
    sub: 'Metallurgical limit',
    body: 'Crude is not fungible. API gravity and sulphur limits strictly dictate which replacement grades can be processed by each plant.',
  },
];

export default function WhyOrbit() {
  return (
    <section aria-labelledby="why-orbit-heading" className="border-t border-orbit-border pt-10">
      <h2
        id="why-orbit-heading"
        className="text-sm font-semibold text-orbit-ink-faint"
      >
        Why continuity is not just route-finding
      </h2>

      <div className="mt-6 grid gap-px overflow-hidden border border-orbit-border bg-orbit-border sm:grid-cols-3">
        {PILLARS.map((p) => (
          <div key={p.title} className="bg-orbit-panel p-6">
            <span className="text-[10px] text-orbit-ink-faint">
              {p.sub}
            </span>
            <h3 className="mt-1 text-xs font-semibold text-orbit-amber">
              {p.title}
            </h3>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-orbit-ink-dim">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
