export default function FrozenAssumptions({
  assumptions,
}: {
  assumptions: string[];
}) {
  return (
    <section aria-labelledby="assumptions-heading" className="border-t border-orbit-border pt-6">
      <div className="flex items-center justify-between border-b border-orbit-border pb-2">
        <h3
          id="assumptions-heading"
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orbit-ink-faint"
        >
          FROZEN PHYSICAL ASSUMPTIONS AT TIME OF DECISION ({assumptions.length})
        </h3>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-orbit-ink-faint">
          Audit Reference
        </span>
      </div>

      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {assumptions.map((a, i) => (
          <li
            key={a}
            className="flex items-start gap-2.5 border border-orbit-border/60 bg-orbit-bg/50 p-3 rounded-xs text-xs text-orbit-ink"
          >
            <span className="font-mono text-[10px] font-semibold text-orbit-amber shrink-0 pt-0.5">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="leading-relaxed">{a}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
