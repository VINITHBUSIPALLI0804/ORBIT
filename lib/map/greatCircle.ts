/**
 * Great-circle / shipping-arc helpers for MapLibre route overlays.
 * Presentation only — transit days still come from the solver Route model.
 */

export type LngLat = [number, number]; // [lng, lat]

function toRad(d: number) {
  return (d * Math.PI) / 180;
}

function toDeg(r: number) {
  return (r * 180) / Math.PI;
}

/** Spherical interpolation between two lng/lat points. */
export function greatCirclePoints(
  from: LngLat,
  to: LngLat,
  steps = 48,
): LngLat[] {
  const [lng1, lat1] = from;
  const [lng2, lat2] = to;
  const φ1 = toRad(lat1);
  const λ1 = toRad(lng1);
  const φ2 = toRad(lat2);
  const λ2 = toRad(lng2);

  const Δ =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((φ2 - φ1) / 2) ** 2 +
          Math.cos(φ1) * Math.cos(φ2) * Math.sin((λ2 - λ1) / 2) ** 2,
      ),
    );

  if (Δ === 0 || Number.isNaN(Δ)) return [from, to];

  const points: LngLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * Δ) / Math.sin(Δ);
    const B = Math.sin(f * Δ) / Math.sin(Δ);
    const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
    const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
    const z = A * Math.sin(φ1) + B * Math.sin(φ2);
    const φ = Math.atan2(z, Math.sqrt(x * x + y * y));
    const λ = Math.atan2(y, x);
    points.push([toDeg(λ), toDeg(φ)]);
  }
  return points;
}

/**
 * Cape / Atlantic routes benefit from a control waypoint so the arc does not
 * cut unrealistically across Africa/Arabia.
 */
export function shippingArc(
  from: LngLat,
  to: LngLat,
  corridor: string,
  steps = 56,
): LngLat[] {
  if (corridor === 'capeOfGoodHope') {
    // Via Cape of Good Hope
    const cape: LngLat = [18.4, -34.3];
    const a = greatCirclePoints(from, cape, Math.floor(steps / 2));
    const b = greatCirclePoints(cape, to, Math.ceil(steps / 2));
    return [...a, ...b.slice(1)];
  }
  if (corridor === 'redSea') {
    const aden: LngLat = [45.0, 12.8];
    const a = greatCirclePoints(from, aden, Math.floor(steps / 2));
    const b = greatCirclePoints(aden, to, Math.ceil(steps / 2));
    return [...a, ...b.slice(1)];
  }
  if (corridor === 'hormuz' || corridor === 'pipeline') {
    // Nudge via Hormuz mouth for Gulf loadings
    const hormuz: LngLat = [56.5, 26.3];
    const midGulf = Math.abs(from[0] - to[0]) > 3;
    if (midGulf && from[0] < 56) {
      const a = greatCirclePoints(from, hormuz, Math.floor(steps / 3));
      const b = greatCirclePoints(hormuz, to, Math.ceil((steps * 2) / 3));
      return [...a, ...b.slice(1)];
    }
  }
  return greatCirclePoints(from, to, steps);
}

export function pointAlong(coords: LngLat[], t: number): LngLat {
  if (coords.length === 0) return [0, 0];
  if (coords.length === 1) return coords[0];
  const clamped = Math.max(0, Math.min(1, t));
  const f = clamped * (coords.length - 1);
  const i = Math.floor(f);
  const frac = f - i;
  const a = coords[i];
  const b = coords[Math.min(i + 1, coords.length - 1)];
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}
