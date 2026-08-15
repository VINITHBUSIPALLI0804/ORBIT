'use client';

import { useTheme, type ThemePreference } from '@/components/theme/ThemeProvider';

const OPTIONS: { value: ThemePreference; label: string; title: string }[] = [
  { value: 'light', label: 'Lt', title: 'Light theme' },
  { value: 'system', label: 'Sys', title: 'System theme' },
  { value: 'dark', label: 'Dk', title: 'Dark theme' },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="flex items-center rounded-sm border border-orbit-border bg-orbit-panel/80 p-0.5"
    >
      {OPTIONS.map((opt) => {
        const active = preference === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            title={opt.title}
            aria-pressed={active}
            onClick={() => setPreference(opt.value)}
            className={`min-w-[2rem] px-1.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orbit-amber ${
              active
                ? 'bg-orbit-panel-raised text-orbit-amber'
                : 'text-orbit-ink-faint hover:text-orbit-ink-dim'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
