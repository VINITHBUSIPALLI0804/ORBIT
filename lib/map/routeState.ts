import type { Corridor, Network, Route, SolvedState } from '@/types/orbit';

export type RouteVisualState = 'active' | 'disrupted' | 'replacement' | 'blocked';

export const ROUTE_COLORS: Record<RouteVisualState, string> = {
  active: '#3dd68c',
  disrupted: '#ff5c5c',
  replacement: '#f0b429',
  blocked: '#8b93a7',
};

export const ROUTE_COLORS_LIGHT: Record<RouteVisualState, string> = {
  active: '#1a7a4c',
  disrupted: '#b91c1c',
  replacement: '#9a6700',
  blocked: '#5c6578',
};

export function routeVisualState(
  route: Route,
  hormuzClosed: boolean,
  blockedRouteIds?: Set<string>,
): RouteVisualState {
  if (blockedRouteIds?.has(route.id)) return 'blocked';
  if (route.corridor === 'hormuz' && hormuzClosed) return 'disrupted';
  if (route.status === 'closed') return 'blocked';
  if (
    hormuzClosed &&
    (route.corridor === 'capeOfGoodHope' ||
      route.corridor === 'redSea' ||
      route.corridor === 'pipeline' ||
      route.corridor === 'suez')
  ) {
    return 'replacement';
  }
  if (route.status === 'constrained') return 'replacement';
  return 'active';
}

/** Routes that carry slate-blocked volume toward a facility (presentation filter). */
export function blockedRouteIdsFromSolved(
  network: Network,
  solved: SolvedState,
): Set<string> {
  const blocked = new Set<string>();
  const incompatible = new Set(
    solved.slateChecks.filter((c) => !c.compatible).map((c) => `${c.supplierId}|${c.facilityId}`),
  );
  for (const a of network.allocations) {
    if (incompatible.has(`${a.supplierId}|${a.facilityId}`)) {
      // Only mark as blocked overlay when the supplier is a non-Hormuz replacement candidate
      const supplier = network.suppliers.find((s) => s.id === a.supplierId);
      if (supplier && supplier.corridor !== 'hormuz') {
        blocked.add(a.routeId);
      }
    }
  }
  return blocked;
}

export function corridorLabel(c: Corridor): string {
  switch (c) {
    case 'hormuz':
      return 'Hormuz';
    case 'redSea':
      return 'Red Sea';
    case 'capeOfGoodHope':
      return 'Cape of Good Hope';
    case 'suez':
      return 'Suez';
    case 'pipeline':
      return 'Pipeline / Fujairah';
    default:
      return c;
  }
}
