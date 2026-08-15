'use client';

/**
 * Decision Clarity — a calm situation brief at the top of major screens.
 */

export default function DecisionClarity({
  situation,
  means,
  atRisk,
  suggests,
}: {
  situation: string;
  means: string;
  atRisk?: string;
  suggests?: string;
}) {
  return (
    <section
      aria-label="Decision clarity"
      className="border border-orbit-border bg-orbit-panel p-5 sm:p-6"
    >
      <p className="text-xs font-medium tracking-wide text-orbit-ink-faint">Current situation</p>
      <p className="mt-1 max-w-3xl text-base leading-relaxed text-orbit-ink sm:text-lg">
        {situation}
      </p>

      <div className="mt-5 grid gap-4 border-t border-orbit-border pt-4 sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium text-orbit-ink-faint">What it means</p>
          <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{means}</p>
        </div>
        {atRisk && (
          <div>
            <p className="text-xs font-medium text-orbit-ink-faint">What is at risk</p>
            <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{atRisk}</p>
          </div>
        )}
        {suggests && (
          <div>
            <p className="text-xs font-medium text-orbit-ink-faint">What ORBIT suggests</p>
            <p className="mt-1 text-sm leading-relaxed text-orbit-ink-dim">{suggests}</p>
          </div>
        )}
      </div>
    </section>
  );
}
