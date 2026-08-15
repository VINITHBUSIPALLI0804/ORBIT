'use client';

import { useState } from 'react';

const EXPLANATIONS = {
  network: {
    title: 'What you are seeing',
    body: 'This map shows the physical crude oil supply network from suppliers through shipping routes to Indian refineries. Red routes are disrupted by the Hormuz closure. Amber routes are alternative supply paths. Green routes remain active.',
  },
  disruption: {
    title: 'Why this matters',
    body: 'The red corridor is the disrupted supply path. Amber routes are alternatives, but their longer transit times create an inventory gap that working stock must cover.',
  },
  inventory: {
    title: 'What happens next',
    body: 'When disrupted cargo stops arriving, refinery inventory begins depleting. If replacement cargo arrives too late, facilities cross their minimum operating threshold.',
  },
};

export default function MapExplanation({
  variant = 'network',
}: {
  variant?: 'network' | 'disruption' | 'inventory';
}) {
  const [dismissed, setDismissed] = useState(false);
  const explanation = EXPLANATIONS[variant];

  if (dismissed) return null;

  return (
    <div className="absolute right-3 top-3 z-10 max-w-xs">
      <div className="border border-orbit-border bg-orbit-glass backdrop-blur-md p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-medium text-orbit-amber">
            {explanation.title}
          </p>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="text-[9px] text-orbit-ink-faint hover:text-orbit-ink shrink-0"
          >
            Dismiss
          </button>
        </div>
        <p className="mt-1 text-[10px] leading-relaxed text-orbit-ink-dim">
          {explanation.body}
        </p>
      </div>
    </div>
  );
}
