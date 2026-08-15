/**
 * ORBIT Scenario Lab — presentation-only formatting helpers.
 *
 * These format numbers that already come out of `solve()`. They never
 * compute, round for business purposes, or invent a figure — that is the
 * solver's job. `round()` in lib/calculations.ts has already set precision;
 * `toFixed` here only normalises trailing zeros for display.
 */

export const formatUsdM = (usd: number): string => {
  const millions = usd / 1_000_000;
  const sign = millions < 0 ? '−' : '';
  return `${sign}$${Math.abs(millions).toFixed(1)}M`;
};

export const formatKbd = (kbd: number): string => `${kbd.toFixed(1)} kbd`;

export const formatPct = (pct: number): string => `${pct.toFixed(1)}%`;

export const formatDaysLabel = (days: number): string => `${days.toFixed(1)} days`;

export const formatSignedDays = (days: number): string => (days > 0 ? `+${days}` : `${days}`);
