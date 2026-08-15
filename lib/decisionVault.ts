/**
 * ORBIT — Continuity Ledger prototype vault.
 *
 * The smallest honest client-side bridge between /decide and /ledger: one
 * sessionStorage slot that carries the single decision recorded this session.
 *
 *   - sessionStorage, not localStorage: the record dies with the tab. There is
 *     no database, no API, no server persistence — nothing survives the session.
 *   - The stored object is a FROZEN SNAPSHOT taken at decision time. Re-solving
 *     later can change the network's numbers; it cannot rewrite this record.
 *   - Seeded ledger entries in data/network.ts are untouched. This module only
 *     carries the user's own prototype decision.
 */

import { useSyncExternalStore } from 'react';

import type {
  Action,
  ActionResult,
  ConfidenceLabel,
  Reversibility,
  Scenario,
} from '@/types/orbit';

const STORAGE_KEY = 'orbit.prototype.ledger.v1';

export type DecisionOutcome = 'approved' | 'rejected';

/** The exact plan as it existed at decision time — never recomputed later. */
export interface LedgerPlanSnapshot {
  strategyName: string;
  recommendationId: string;
  actions: Action[];
  actionResults: ActionResult[];
  dtfb: number | null;
  coveragePct: number | null;
  incrementalCostUsd: number | null;
  daysGained: number | null;
  confidenceLabel: ConfidenceLabel | null;
  reversibility: Reversibility | null;
  /** Why an amended plan carries no confidence label (solver-authored text). */
  confidenceNote: string | null;
}

export interface PrototypeDecisionRecord {
  kind: 'prototype';
  id: string;
  createdAt: string;
  status: DecisionOutcome;
  amended: boolean;
  scenario: Scenario;
  /** The untouched source recommendation. */
  original: LedgerPlanSnapshot;
  /** The plan as submitted for the decision (amended, or the source as-is). */
  proposed: LedgerPlanSnapshot;
  /** Scenario assumptions frozen into the record at decision time. */
  frozenAssumptions: string[];
  rationale: string;
}

const canUseStorage = (): boolean => typeof window !== 'undefined' && !!window.sessionStorage;

export const loadDecision = (): PrototypeDecisionRecord | null => {
  if (!canUseStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrototypeDecisionRecord;
    return parsed && parsed.kind === 'prototype' ? parsed : null;
  } catch {
    return null;
  }
};

export const saveDecision = (record: PrototypeDecisionRecord): void => {
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* storage unavailable — the record simply stays in component memory */
  }
  cachedRecord = record;
  notify();
};

export const clearDecision = (): void => {
  if (!canUseStorage()) return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  cachedRecord = null;
  notify();
};

/* ------------------------------------------------------------------ */
/* Reactive read for client screens                                    */
/* ------------------------------------------------------------------ */

// The sessionStorage record is external state. `useDecisionRecord` exposes it
// through useSyncExternalStore so screens read it without setState-in-effect
// and without a hydrate-time mismatch: the server snapshot is always null and
// the client snapshot is read once storage is available.
let cachedRecord: PrototypeDecisionRecord | null | undefined;
const listeners = new Set<() => void>();

const notify = (): void => {
  for (const listener of listeners) listener();
};

const readCached = (): PrototypeDecisionRecord | null => {
  if (cachedRecord === undefined) cachedRecord = loadDecision();
  return cachedRecord;
};

const subscribe = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

export const useDecisionRecord = (): PrototypeDecisionRecord | null =>
  useSyncExternalStore(
    subscribe,
    () => readCached(),
    () => null,
  );
