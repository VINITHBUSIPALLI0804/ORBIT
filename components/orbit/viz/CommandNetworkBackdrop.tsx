'use client';

/**
 * Subtle regional route backdrop for Command Center.
 */
export default function CommandNetworkBackdrop({
  transitGapDays,
}: {
  transitGapDays: number;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.35]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 600 320" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <path
          d="M40 80 C120 60, 200 90, 260 110 C300 100, 340 90, 380 100"
          fill="none"
          stroke="var(--orbit-route-disrupted)"
          strokeWidth="1.5"
          strokeDasharray="6 5"
          className="orbit-route-flow"
        />
        <path
          d="M20 220 C140 200, 260 160, 400 140 C460 150, 520 180, 560 200"
          fill="none"
          stroke="var(--orbit-route-replacement)"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          className="orbit-route-flow"
        />
        <circle cx="260" cy="110" r="10" fill="none" stroke="var(--orbit-amber)" strokeWidth="1" />
        <circle cx="260" cy="110" r="2.5" fill="var(--orbit-red)" />
        <text
          x="20"
          y="300"
          fill="var(--orbit-ink-faint)"
          fontSize="9"
          fontFamily="var(--font-orbit-mono)"
          letterSpacing="0.16em"
        >
          HORMUZ DISRUPTED · GAP {transitGapDays.toFixed(1)}D
        </text>
      </svg>
    </div>
  );
}
