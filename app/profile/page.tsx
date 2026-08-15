'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import OrbitShell from '@/components/orbit/OrbitShell';

interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface Decision {
  id: string;
  status: string;
  amended: boolean;
  scenarioLabel: string;
  strategyName: string;
  actionCount: number;
  projectedBreach: number | null;
  rationale: string;
  createdAt: string;
}

const ROLE_LABELS: Record<string, string> = {
  operator: 'Operator',
  analyst: 'Analyst',
  admin: 'Admin',
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => r.json()),
      fetch('/api/decisions').then((r) => r.json()),
    ]).then(([userData, decisionsData]) => {
      if (!userData.user) {
        router.push('/login');
        return;
      }
      setUser(userData.user);
      setDecisions(decisionsData.decisions ?? []);
      setLoading(false);
    });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  if (loading) {
    return (
      <OrbitShell title="Profile" atmosphere={false}>
        <div className="text-sm text-orbit-ink-dim">Loading...</div>
      </OrbitShell>
    );
  }

  return (
    <OrbitShell title="Profile" atmosphere={false}>
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-orbit-ink">Profile</h1>
            <p className="text-sm text-orbit-ink-dim">Your account and decision history.</p>
          </div>
          <button
            onClick={handleLogout}
            className="border border-orbit-border-strong px-4 py-2 text-xs text-orbit-ink-dim hover:border-orbit-red hover:text-orbit-red transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </header>

        <section className="border border-orbit-border bg-orbit-panel p-6 space-y-4">
          <h2 className="text-sm font-semibold text-orbit-ink">Account</h2>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-[10px] text-orbit-ink-faint">Email</dt>
              <dd className="mt-0.5 text-sm text-orbit-ink">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-orbit-ink-faint">Name</dt>
              <dd className="mt-0.5 text-sm text-orbit-ink">{user?.name || '—'}</dd>
            </div>
            <div>
              <dt className="text-[10px] text-orbit-ink-faint">Role</dt>
              <dd className="mt-0.5 text-sm text-orbit-ink">
                {user?.role ? ROLE_LABELS[user.role] || user.role : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] text-orbit-ink-faint">Decisions recorded</dt>
              <dd className="mt-0.5 text-sm text-orbit-ink">{decisions.length}</dd>
            </div>
          </dl>
        </section>

        <section className="border border-orbit-border bg-orbit-panel">
          <div className="border-b border-orbit-border px-6 py-4">
            <h2 className="text-sm font-semibold text-orbit-ink">Decision history</h2>
          </div>
          {decisions.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-orbit-ink-faint">
              No decisions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-orbit-border">
              {decisions.map((d) => (
                <div key={d.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-orbit-ink">{d.strategyName}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-xs ${
                        d.status === 'approved'
                          ? 'text-orbit-green border border-orbit-green/40 bg-orbit-green/10'
                          : 'text-orbit-red border border-orbit-red/40 bg-orbit-red/10'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-orbit-ink-dim">{d.scenarioLabel}</p>
                  <p className="mt-0.5 text-[10px] text-orbit-ink-faint">
                    {new Date(d.createdAt).toLocaleDateString()} — {d.actionCount} actions
                    {d.amended && ' — amended'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </OrbitShell>
  );
}
