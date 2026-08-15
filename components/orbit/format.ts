/**
 * ORBIT presentation-only formatting helpers.
 * Numbers come from `solve()` — these never invent business figures.
 */

export const formatUsdM = (usd: number): string => {
  const millions = usd / 1_000_000;
  const sign = millions < 0 ? '−' : '';
  return `${sign}$${Math.abs(millions).toFixed(1)}M`;
};

/** Compact unit for dense tables */
export const formatKbd = (kbd: number): string => `${kbd.toFixed(1)} kbd`;

/** Human-readable daily volume */
export const formatKbdHuman = (kbd: number): string =>
  `${kbd.toFixed(1)} thousand barrels/day`;

export const formatKbblHuman = (kbbl: number): string =>
  `${kbbl.toFixed(0)} thousand barrels`;

export const formatPct = (pct: number): string => `${pct.toFixed(1)}%`;

export const formatDaysLabel = (days: number): string =>
  days === 1 ? '1 day' : `${days.toFixed(1)} days`;

export const formatDaysWhole = (days: number): string =>
  days === 1 ? '1 day' : `${Math.round(days)} days`;

export const formatSignedDays = (days: number): string =>
  days > 0 ? `+${days}` : `${days}`;

/** Plain-English route state label */
export const formatRouteState = (state: string): string => {
  switch (state) {
    case 'active': return 'Active';
    case 'disrupted': return 'Disrupted';
    case 'replacement': return 'Replacement';
    case 'blocked': return 'Incompatible';
    default: return state;
  }
};
