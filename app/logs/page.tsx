'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import OrbitShell from '@/components/orbit/OrbitShell';

interface AuditEntry {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  before: string;
  after: string;
  ip: string | null;
  createdAt: string;
  user: { email: string; name: string | null } | null;
}

interface ScenarioEntry {
  id: string;
  scenarioLabel: string;
  durationDays: number;
  ociScore: number | null;
  daysToBreach: number | null;
  coveragePct: number | null;
  createdAt: string;
  user: { email: string; name: string | null } | null;
}

interface PageViewEntry {
  id: string;
  page: string;
  duration: number | null;
  createdAt: string;
  user: { email: string; name: string | null } | null;
}

interface MapEntry {
  id: string;
  action: string;
  entityType: string;
  entityName: string | null;
  page: string | null;
  createdAt: string;
  user: { email: string; name: string | null } | null;
}

type Tab = 'audit' | 'scenarios' | 'pageviews' | 'map';

export default function LogsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('audit');
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [scenarioRuns, setScenarioRuns] = useState<ScenarioEntry[]>([]);
  const [pageViews, setPageViews] = useState<PageViewEntry[]>([]);
  const [mapInteractions, setMapInteractions] = useState<MapEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => r.json()),
      fetch('/api/logs/audit').then((r) => r.json()),
      fetch('/api/logs/scenarios').then((r) => r.json()),
      fetch('/api/logs/pageviews').then((r) => r.json()),
      fetch('/api/logs/map').then((r) => r.json()),
    ]).then(([auth, audit, scenarios, views, map]) => {
      if (!auth.user) {
        router.push('/login');
        return;
      }
      setAuditLogs(audit.logs ?? []);
      setScenarioRuns(scenarios.runs ?? []);
      setPageViews(views.views ?? []);
      setMapInteractions(map.interactions ?? []);
      setLoading(false);
    });
  }, [router]);

  if (loading) {
    return (
      <OrbitShell title="Logs" atmosphere={false}>
        <div className="text-sm text-orbit-ink-dim">Loading logs...</div>
      </OrbitShell>
    );
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'audit', label: 'Audit trail', count: auditLogs.length },
    { key: 'scenarios', label: 'Scenario runs', count: scenarioRuns.length },
    { key: 'pageviews', label: 'Page views', count: pageViews.length },
    { key: 'map', label: 'Map interactions', count: mapInteractions.length },
  ];

  return (
    <OrbitShell title="Logs" atmosphere={false}>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold text-orbit-ink">Application logs</h1>
          <p className="text-sm text-orbit-ink-dim">Full audit trail of all platform activity.</p>
        </header>

        <div className="flex gap-1 border-b border-orbit-border">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                tab === t.key
                  ? 'border-b-2 border-orbit-amber text-orbit-amber'
                  : 'text-orbit-ink-faint hover:text-orbit-ink-dim'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        {tab === 'audit' && (
          <div className="border border-orbit-border bg-orbit-panel overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-orbit-border bg-orbit-panel-raised text-[10px] text-orbit-ink-faint">
                  <th className="px-3 py-2 text-left">Time</th>
                  <th className="px-3 py-2 text-left">User</th>
                  <th className="px-3 py-2 text-left">Action</th>
                  <th className="px-3 py-2 text-left">Entity</th>
                  <th className="px-3 py-2 text-left">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orbit-border/60">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-orbit-panel-raised/50">
                    <td className="px-3 py-2 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2">{log.user?.email ?? '—'}</td>
                    <td className="px-3 py-2 font-medium text-orbit-amber">{log.action}</td>
                    <td className="px-3 py-2">{log.entity}</td>
                    <td className="px-3 py-2 text-orbit-ink-faint max-w-xs truncate">{log.entityId}</td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-orbit-ink-faint">No audit entries yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'scenarios' && (
          <div className="border border-orbit-border bg-orbit-panel overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-orbit-border bg-orbit-panel-raised text-[10px] text-orbit-ink-faint">
                  <th className="px-3 py-2 text-left">Time</th>
                  <th className="px-3 py-2 text-left">User</th>
                  <th className="px-3 py-2 text-left">Scenario</th>
                  <th className="px-3 py-2 text-right">Duration</th>
                  <th className="px-3 py-2 text-right">OCI</th>
                  <th className="px-3 py-2 text-right">Breach</th>
                  <th className="px-3 py-2 text-right">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orbit-border/60">
                {scenarioRuns.map((run) => (
                  <tr key={run.id} className="hover:bg-orbit-panel-raised/50">
                    <td className="px-3 py-2 whitespace-nowrap">{new Date(run.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2">{run.user?.email ?? '—'}</td>
                    <td className="px-3 py-2 font-medium">{run.scenarioLabel}</td>
                    <td className="px-3 py-2 text-right">{run.durationDays}d</td>
                    <td className="px-3 py-2 text-right">{run.ociScore?.toFixed(1) ?? '—'}</td>
                    <td className="px-3 py-2 text-right">{run.daysToBreach !== null ? `Day ${Math.round(run.daysToBreach)}` : '—'}</td>
                    <td className="px-3 py-2 text-right">{run.coveragePct?.toFixed(1) ?? '—'}%</td>
                  </tr>
                ))}
                {scenarioRuns.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-orbit-ink-faint">No scenario runs yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'pageviews' && (
          <div className="border border-orbit-border bg-orbit-panel overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-orbit-border bg-orbit-panel-raised text-[10px] text-orbit-ink-faint">
                  <th className="px-3 py-2 text-left">Time</th>
                  <th className="px-3 py-2 text-left">User</th>
                  <th className="px-3 py-2 text-left">Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orbit-border/60">
                {pageViews.map((pv) => (
                  <tr key={pv.id} className="hover:bg-orbit-panel-raised/50">
                    <td className="px-3 py-2 whitespace-nowrap">{new Date(pv.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2">{pv.user?.email ?? 'Anonymous'}</td>
                    <td className="px-3 py-2 font-medium text-orbit-amber">{pv.page}</td>
                  </tr>
                ))}
                {pageViews.length === 0 && (
                  <tr><td colSpan={3} className="px-3 py-8 text-center text-orbit-ink-faint">No page views yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'map' && (
          <div className="border border-orbit-border bg-orbit-panel overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-orbit-border bg-orbit-panel-raised text-[10px] text-orbit-ink-faint">
                  <th className="px-3 py-2 text-left">Time</th>
                  <th className="px-3 py-2 text-left">User</th>
                  <th className="px-3 py-2 text-left">Action</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-left">Entity</th>
                  <th className="px-3 py-2 text-left">Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orbit-border/60">
                {mapInteractions.map((mi) => (
                  <tr key={mi.id} className="hover:bg-orbit-panel-raised/50">
                    <td className="px-3 py-2 whitespace-nowrap">{new Date(mi.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2">{mi.user?.email ?? '—'}</td>
                    <td className="px-3 py-2 font-medium text-orbit-amber">{mi.action}</td>
                    <td className="px-3 py-2">{mi.entityType}</td>
                    <td className="px-3 py-2">{mi.entityName ?? mi.entityType}</td>
                    <td className="px-3 py-2 text-orbit-ink-faint">{mi.page ?? '—'}</td>
                  </tr>
                ))}
                {mapInteractions.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-8 text-center text-orbit-ink-faint">No map interactions yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </OrbitShell>
  );
}
