import { stationDatum } from "./east-grade.js";
// The two platform polygons meet along this 78.62 m line. Distances run
// south from the north ramp. Positive lateral offsets are towards Lot B.
const dx = 11.58,
  dz = 77.76;
export const length = Math.hypot(dx, dz),
  sin = dx / length,
  cos = dz / length;
export const point = (s, r = 0) => [
  310.81 + s * sin + r * cos,
  -158.89 + s * cos - r * sin,
];
export const location = (x, z) => [
  (x - 310.81) * sin + (z + 158.89) * cos,
  (x - 310.81) * cos - (z + 158.89) * sin,
];
const rise = 0.48;
export const deck = stationDatum + rise;
export function heightAt(s) {
  return (
    stationDatum + rise * Math.max(0, Math.min(1, s / 7.1, (length - s) / 5.5))
  );
}
export function stationHeight(x, z) {
  const [s, r] = location(x, z);
  if (Math.abs(r) > 1.86 + (0.44 * (heightAt(s) - stationDatum)) / rise) return;
  return heightAt(s);
}
// Surveyed lines diverge before the ramps. Fit the straight boarding
// section to the common platform axis, easing back onto the through lines
// outside each switch. Apply before measuring arc length.
export function fitTrack(p, west) {
  if (p.z < -210 || p.z > -45) return;
  const [s, r] = location(p.x, p.z);
  const t = Math.min(1, Math.max(0, (s + 45) / 39), (length + 33 - s) / 28);
  if (t <= 0) return;
  const d = ((west ? -3.81 : 3.81) - r) * t * t * (3 - 2 * t);
  p.x += cos * d;
  p.z -= sin * d;
}
