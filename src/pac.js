// The original gym's grid is rotated relative to the SLC and the rest of campus.
// Both high doors share the broad landing above the parking court.
const a = Math.atan2(0.684, 0.729),
  c = Math.cos(a),
  s = Math.sin(a);
export const courtPoint = (u, v) => [-97 + u * c - v * s, -206 + u * s + v * c];
const ramp = (u) => Math.max(0, Math.min(u, 1));
export function courtHeight(x, z) {
  const u = (x + 97) * c + (z + 206) * s,
    v = (z + 206) * c - (x + 97) * s;
  if (u < 21.08 || v < 25.6 || u > 53.57 || v > 51.92) return 0;
  if (u > 47.12 && v > 47.22) return 0;
  const h = 1.419;
  if (u > 47.12) return h * ramp((53.57 - u) / 6.45);
  if (v > 47.22) return h * ramp((51.92 - v) / 4.7);
  if (u < 28.72) return h * (1 + ramp((42.088 - v) / 3.402));
  if (v < 32.24) return h * (1 + ramp((43.707 - u) / 3.537));
  return h;
}
export function pacWalls(walls) {
  const rail = (...points) =>
    walls.poly(points.map(([u, v]) => courtPoint(u, v)));
  rail([21.1, 40.3], [21.1, 51.95]);
  rail([47.15, 51.95], [47.15, 47.22], [53.57, 47.22]);
  rail([43.8, 25.6], [47.2, 25.6], [53.57, 25.6]);
  rail(
    [28.72, 37.02],
    [28.72, 42.12],
    [43.77, 42.12],
    [43.77, 32.24],
    [38.14, 32.24],
  );
  rail([24.93, 38.36], [24.93, 42.24]);
  rail([40.07, 29], [43.81, 29]);
}
