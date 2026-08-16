'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

const STORAGE_KEY = 'orbit-walkthrough-completed';

interface WalkthroughStep {
  id: string;
  path: string;
  title: string;
  description: string;
  highlight?: string;
  action?: { label: string; href: string };
}

const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: 'home',
    path: '/',
    title: 'Welcome to ORBIT',
    description:
      'ORBIT models what happens when a critical oil corridor is disrupted. It shows how long inventory can bridge the wait for replacement cargo, and which responses buy more time — while a human remains the final decision-maker.',
    action: { label: 'Enter Command Center', href: '/command' },
  },
  {
    id: 'command',
    path: '/command',
    title: 'Command Center — The Operating Picture',
    description:
      'This is the main cockpit. The large number at top-left is Days Until First Breach (DTFB) — how many days before the first refinery falls below its minimum operating threshold. The map shows active (green), disrupted (red), and replacement (amber) routes. The side panel shows facility risk and alerts.',
    highlight: 'Days Until First Breach',
    action: { label: 'Explore Network', href: '/network' },
  },
  {
    id: 'network',
    path: '/network',
    title: 'Network & Exposure — Where the Dependency Sits',
    description:
      'See the physical supply chain: suppliers, shipping routes, ports, and refineries. Click any element for details. Filter by route type to see disrupted vs replacement paths. The charts show supplier/route concentration and facility exposure.',
    highlight: 'Map legend: green = active, red = disrupted, amber = replacement, gray = blocked',
    action: { label: 'Stress-test Scenario', href: '/simulate' },
  },
  {
    id: 'simulate',
    path: '/simulate',
    title: 'Scenario Lab — Stress-test Before It Happens',
    description:
      'Adjust disruption duration and market conditions. Watch how Days Until First Breach, Transit Gap, and Supply Coverage change. The timeline shows the physical chain: disruption → arrival delay → transit gap → inventory bridge → first breach. Compare strategies on the cost/continuity frontier.',
    highlight: 'Transit Gap = days between last disrupted arrival and first replacement arrival',
    action: { label: 'Review Recommendation', href: '/decide' },
  },
  {
    id: 'decide',
    path: '/decide',
    title: 'Decision Engine — Recommend, Amend, Re-solve, Decide',
    description:
      "ORBIT recommends a response strategy with specific actions. You can remove actions (Amend), see how consequences change (Re-solve), then Approve or Reject. Every decision is frozen with its assumptions and saved to the Ledger.",
    highlight: 'Approve = authorize for execution | Reject = send back for alternatives',
    action: { label: 'View Ledger', href: '/ledger' },
  },
  {
    id: 'ledger',
    path: '/ledger',
    title: 'Continuity Ledger — The Accountability Layer',
    description:
      'What was decided, why, under which assumptions, and what the projected outcome was. This creates a complete audit trail. The human operator authorizes every action — analysis is temporary, decisions are accountable.',
    action: { label: 'Start Over', href: '/' },
  },
];

export function useWalkthrough() {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('orbit-walkthrough-state');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return parsed.isOpen === true;
        } catch {
          return false;
        }
      }
    }
    return false;
  });
  const [currentStep, setCurrentStep] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('orbit-walkthrough-state');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return typeof parsed.currentStep === 'number' ? parsed.currentStep : 0;
        } catch {
          return 0;
        }
      }
    }
    return 0;
  });

  const hasCompleted = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    }
    return false;
  })[0];

  const saveState = (isOpen: boolean, currentStep: number) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('orbit-walkthrough-state', JSON.stringify({ isOpen, currentStep }));
    }
  };

  const startWalkthrough = () => {
    setCurrentStep(0);
    setIsOpen(true);
    saveState(true, 0);
  };

  const completeWalkthrough = () => {
    setIsOpen(false);
    setCurrentStep(0);
    localStorage.setItem(STORAGE_KEY, 'true');
    localStorage.removeItem('orbit-walkthrough-state');
  };

  const navigateToStep = async (stepIndex: number) => {
    const step = WALKTHROUGH_STEPS[stepIndex];
    // Check whether the user is authenticated; if not, only navigate to public paths.
    const PUBLIC_WALKTHROUGH_PATHS = ['/', '/video', '/login', '/register', '/help'];
    let isAuthed = false;
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        isAuthed = !!data?.user;
      }
    } catch {
      isAuthed = false;
    }

    if (step.path && typeof window !== 'undefined') {
      if (isAuthed || PUBLIC_WALKTHROUGH_PATHS.includes(step.path)) {
        router.push(step.path);
      }
    }
    setCurrentStep(stepIndex);
    saveState(true, stepIndex);
  };

  const nextStep = () => {
    if (currentStep < WALKTHROUGH_STEPS.length - 1) {
      const next = currentStep + 1;
      navigateToStep(next);
    } else {
      completeWalkthrough();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      const prev = currentStep - 1;
      navigateToStep(prev);
    }
  };

  const skipWalkthrough = () => {
    completeWalkthrough();
  };

  const currentStepData = WALKTHROUGH_STEPS[currentStep];

  return {
    isOpen,
    currentStep,
    totalSteps: WALKTHROUGH_STEPS.length,
    currentStepData,
    hasCompleted,
    startWalkthrough,
    nextStep,
    prevStep,
    skipWalkthrough,
    completeWalkthrough,
  };
}

export default function Walkthrough() {
  const {
    isOpen,
    currentStep,
    totalSteps,
    currentStepData,
    nextStep,
    prevStep,
    skipWalkthrough,
    completeWalkthrough,
  } = useWalkthrough();

  const stepRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="walkthrough-title">
      <div className="absolute inset-0 bg-black/50" onClick={skipWalkthrough} aria-hidden="true" />
      <motion.div
        ref={stepRef}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        className="relative w-full max-w-xl bg-orbit-panel-raised border border-orbit-border rounded-xl shadow-[var(--orbit-shadow)] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-orbit-border px-5 py-3">
          <h2 id="walkthrough-title" className="text-sm font-semibold text-orbit-ink">
            ORBIT Walkthrough
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-orbit-ink-faint">
              Step {currentStep + 1} of {totalSteps}
            </span>
            <button
              type="button"
              onClick={skipWalkthrough}
              className="text-[10px] text-orbit-ink-faint hover:text-orbit-ink"
            >
              Skip
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <h3 className="text-lg font-semibold text-orbit-ink">{currentStepData.title}</h3>
          <p className="text-sm leading-relaxed text-orbit-ink-dim">{currentStepData.description}</p>

          {currentStepData.highlight && (
            <div className="border-l-3 border-orbit-amber pl-3 text-xs text-orbit-ink-dim">
              <span className="font-medium text-orbit-amber">Key:</span> {currentStepData.highlight}
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-orbit-border">
            <div className="flex gap-1">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    i === currentStep
                      ? 'bg-orbit-amber'
                      : i < currentStep
                      ? 'bg-orbit-green'
                      : 'bg-orbit-border'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="text-xs text-orbit-ink-faint hover:text-orbit-ink"
                >
                  Back
                </button>
              )}
              {currentStep < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="border border-orbit-amber bg-orbit-amber px-3 py-1.5 text-xs font-semibold text-orbit-bg hover:bg-orbit-amber/90"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={completeWalkthrough}
                  className="border border-orbit-amber bg-orbit-amber px-3 py-1.5 text-xs font-semibold text-orbit-bg hover:bg-orbit-amber/90"
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        </div>

        {currentStepData.action && (
          <div className="border-t border-orbit-border px-5 py-3">
            <button
              type="button"
              onClick={() => {
                completeWalkthrough();
              }}
              className="flex items-center gap-2 border border-orbit-amber bg-orbit-amber px-4 py-2 text-xs font-semibold text-orbit-bg hover:bg-orbit-amber/90"
            >
              {currentStepData.action.label}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}