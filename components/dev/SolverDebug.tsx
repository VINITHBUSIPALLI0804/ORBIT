/**
 * Stage 1 developer verification surface.
 *
 * Deliberately unstyled beyond legibility. Its only job is to prove the solver
 * produces coherent numbers before any real screen is built on top of it.
 * This page is not part of the product and will not ship in the final IA.
 */

import type { Network, Scenario } from '@/types/orbit';
import { referenceScenario } from '@/data/network';
import { solve } from '@/lib/solve';
import { validate } from '@/lib/validate';
import { runSelfTests } from '@/lib/selftest';

const usd = (v: number) => {
  const m = v / 1_000_000;
  return `${m < 0 ? '−' : ''}$${Math.abs(m).toFixed(1)}M`;
};

const dtfbLabel = (v: number | null) => (v === null ? 'no breach in horizon' : `${v} days`);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-neutral-800 pt-5">
    <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
      {title}
    </h2>
    {children}
  </section>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-6 border-b border-neutral-900 py-1.5">
    <span className="text-neutral-400">{label}</span>
    <span className="font-mono tabular-nums text-neutral-100">{value}</span>
  </div>
);

export default function SolverDebug({ network }: { network: Network }) {
  const validation = validate(network);
  const tests = runSelfTests(network);
  const baseline = network.scenarios.find((s) => s.isBaseline) ?? network.scenarios[0];
  const solved = solve(network, baseline);
  const allScenarios: Scenario[] = [referenceScenario, ...network.scenarios];
  const testsPassed = tests.filter((t) => t.passed).length;

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-10 text-[13px] leading-relaxed text-neutral-300">
      <header className="space-y-1">
        <h1 className="font-mono text-lg tracking-tight text-neutral-100">
          ORBIT · Stage 1 solver verification
        </h1>
        <p className="text-neutral-500">
          Illustrative synthetic dataset — not operational data. Deterministic
          constrained strategy scoring; no trained model, no external calls.
        </p>
      </header>

      <Section title="Network validation">
        <div
          className={`mb-3 inline-block px-2 py-1 font-mono text-xs ${
            validation.valid ? 'bg-emerald-950 text-emerald-300' : 'bg-red-950 text-red-300'
          }`}
        >
          {validation.valid ? 'PASS' : 'FAIL'} · {validation.checksRun} check groups ·{' '}
          {validation.errors.length} errors · {validation.warnings.length} warnings
        </div>
        <ul className="space-y-1">
          {validation.errors.map((e, i) => (
            <li key={i} className="text-red-400">
              ERROR [{e.code}] {e.message}
            </li>
          ))}
          {validation.warnings.map((w, i) => (
            <li key={i} className="text-amber-400">
              WARN [{w.code}] {w.message}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Baseline scenario">
        <Row label="Scenario" value={`${baseline.label} (${baseline.id})`} />
        <Row label="Days to First Breach" value={dtfbLabel(solved.daysToFirstBreach)} />
        <Row label="Binding constraint" value={solved.bindingConstraint} />
        <Row label="Supply coverage" value={`${solved.supplyCoveragePct}%`} />
        <Row label="Incremental cost" value={usd(solved.incrementalCostUsd)} />
        <Row label="Volume shortfall" value={`${solved.volumeShortfallKbd} kbd`} />
        <Row label="Simulation window" value={`${solved.horizonDays} days`} />
      </Section>

      <Section title="Scenario sweep">
        <table className="w-full text-left font-mono text-xs tabular-nums">
          <thead className="text-neutral-500">
            <tr className="border-b border-neutral-800">
              <th className="py-1.5 font-normal">Scenario</th>
              <th className="py-1.5 font-normal">Duration</th>
              <th className="py-1.5 font-normal">DTFB</th>
              <th className="py-1.5 font-normal">Coverage</th>
              <th className="py-1.5 font-normal">Shortfall</th>
              <th className="py-1.5 font-normal">Incremental cost</th>
              <th className="py-1.5 font-normal">Binding constraint</th>
            </tr>
          </thead>
          <tbody>
            {allScenarios.map((s) => {
              const r = solve(network, s);
              return (
                <tr key={s.id} className="border-b border-neutral-900">
                  <td className="py-1.5 text-neutral-400">{s.id}</td>
                  <td className="py-1.5">{s.durationDays}d</td>
                  <td className="py-1.5 text-neutral-100">{dtfbLabel(r.daysToFirstBreach)}</td>
                  <td className="py-1.5">{r.supplyCoveragePct}%</td>
                  <td className="py-1.5">{r.volumeShortfallKbd} kbd</td>
                  <td className="py-1.5">{usd(r.incrementalCostUsd)}</td>
                  <td className="py-1.5 text-neutral-500">{r.bindingConstraint}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Section>

      <Section title="Facility states (baseline)">
        <table className="w-full text-left font-mono text-xs tabular-nums">
          <thead className="text-neutral-500">
            <tr className="border-b border-neutral-800">
              <th className="py-1.5 font-normal">Facility</th>
              <th className="py-1.5 font-normal">Required run</th>
              <th className="py-1.5 font-normal">Min run</th>
              <th className="py-1.5 font-normal">Cover</th>
              <th className="py-1.5 font-normal">Curtail</th>
              <th className="py-1.5 font-normal">Breach</th>
              <th className="py-1.5 font-normal">Coverage</th>
            </tr>
          </thead>
          <tbody>
            {solved.facilityStates.map((f) => (
              <tr key={f.facilityId} className="border-b border-neutral-900">
                <td className="py-1.5 text-neutral-200">{f.name}</td>
                <td className="py-1.5">{f.requiredRunKbd} kbd</td>
                <td className="py-1.5">{f.minimumRunKbd} kbd</td>
                <td className="py-1.5">{f.daysOfCover} d</td>
                <td className="py-1.5">{f.curtailmentDay ?? '—'}</td>
                <td className={`py-1.5 ${f.atRisk ? 'text-red-400' : 'text-emerald-400'}`}>
                  {f.breachDay ?? 'none'}
                </td>
                <td className="py-1.5">{f.coveragePct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Transit gap">
        <Row
          label="Disrupted lanes, volume-weighted transit"
          value={`${solved.transitGap.disruptedTransitDays} days`}
        />
        <Row
          label="Admissible replacement lanes, volume-weighted transit"
          value={`${solved.transitGap.replacementTransitDays} days`}
        />
        <Row label="TRANSIT GAP" value={`${solved.transitGap.transitGapDays} days`} />
        <Row
          label="Replacement volume reachable"
          value={`${solved.transitGap.admissibleReplacementKbd} kbd`}
        />
        <Row
          label="Replacement volume blocked by slate envelope"
          value={`${solved.transitGap.blockedByslateKbd} kbd`}
        />
      </Section>

      <Section title="Ranked strategies (baseline)">
        <table className="w-full text-left font-mono text-xs tabular-nums">
          <thead className="text-neutral-500">
            <tr className="border-b border-neutral-800">
              <th className="py-1.5 font-normal">#</th>
              <th className="py-1.5 font-normal">Strategy</th>
              <th className="py-1.5 font-normal">Days</th>
              <th className="py-1.5 font-normal">DTFB</th>
              <th className="py-1.5 font-normal">Incremental</th>
              <th className="py-1.5 font-normal">Per day</th>
              <th className="py-1.5 font-normal">Rev.</th>
              <th className="py-1.5 font-normal">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {solved.recommendations.map((r) => (
              <tr key={r.id} className="border-b border-neutral-900 align-top">
                <td className="py-1.5">{r.rank}</td>
                <td className="py-1.5 text-neutral-100">
                  {r.strategyName}
                  {r.actionResults.some((a) => !a.admissible) && (
                    <div className="mt-0.5 max-w-md whitespace-normal text-[11px] text-amber-400">
                      blocked: {r.constraintNote}
                    </div>
                  )}
                </td>
                <td className="py-1.5">{r.daysGained > 0 ? `+${r.daysGained}` : r.daysGained}</td>
                <td className="py-1.5">{r.resultingDtfb}</td>
                <td className="py-1.5">{usd(r.incrementalCostUsd)}</td>
                <td className="py-1.5">
                  {r.costPerDayGained !== 0 ? usd(r.costPerDayGained) : '—'}
                </td>
                <td className="py-1.5 text-neutral-500">{r.reversibility}</td>
                <td className="py-1.5">
                  {r.confidenceLabel}{' '}
                  <span className="text-neutral-600">({r.rankStability})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-[11px] text-neutral-600">
          Confidence is derived from rank stability across 12 parameter
          perturbations, not asserted.
        </p>
      </Section>

      <Section title="ORBIT Continuity Index">
        <Row label="Total (0–100)" value={`${solved.oci}`} />
        <Row label="Route diversity (0–25)" value={`${solved.ociBreakdown.routeDiversity}`} />
        <Row label="Supplier diversity (0–25)" value={`${solved.ociBreakdown.supplierDiversity}`} />
        <Row label="Inventory coverage (0–25)" value={`${solved.ociBreakdown.inventoryCoverage}`} />
        <Row
          label="Structural dependency (0–25)"
          value={`${solved.ociBreakdown.structuralDependency}`}
        />
        <p className="mt-2 text-[11px] text-neutral-600">
          A product metric proposed by ORBIT. Not an industry standard and not
          externally validated.
        </p>
      </Section>

      <Section title="Slate compatibility — blocked pairs">
        <ul className="space-y-1 font-mono text-[11px]">
          {solved.slateChecks
            .filter((c) => !c.compatible)
            .map((c, i) => (
              <li key={i} className="text-amber-400">
                {c.reason}
              </li>
            ))}
        </ul>
      </Section>

      <Section title="Self-tests">
        <div
          className={`mb-3 inline-block px-2 py-1 font-mono text-xs ${
            testsPassed === tests.length
              ? 'bg-emerald-950 text-emerald-300'
              : 'bg-red-950 text-red-300'
          }`}
        >
          {testsPassed}/{tests.length} passing
        </div>
        <ul className="space-y-2">
          {tests.map((t) => (
            <li key={t.id} className="border-b border-neutral-900 pb-2">
              <span
                className={`font-mono text-xs ${t.passed ? 'text-emerald-400' : 'text-red-400'}`}
              >
                {t.passed ? 'PASS' : 'FAIL'}
              </span>{' '}
              <span className="text-neutral-200">
                {t.id} · {t.name}
              </span>
              <div className="font-mono text-[11px] text-neutral-500">{t.detail}</div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Solve assumptions">
        <ul className="space-y-1 text-neutral-400">
          {solved.assumptions.map((a, i) => (
            <li key={i}>— {a}</li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
