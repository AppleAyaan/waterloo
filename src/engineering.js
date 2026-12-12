import { sitePoint, drawing, e7Walls, e7Y } from "./engineering-floor.js";
export { sitePoint, planPoint } from "./engineering-floor.js";
export function engineeringWalls(walls) {
  const edge = (...points) =>
    walls.poly(points.map(([x, z]) => sitePoint(x, z)));
  // E5 and its test bay. The shared atrium wall is the right edge.
  edge(
    [365.14, 8.5],
    [365.14, -80.68],
    [378.14, -80.68],
    [378.14, -95.62],
    [393.99, -95.62],
    [393.99, 8.5],
    [365.14, 8.5],
  );
  e7Walls(walls);
}

// West stair, intermediate landing and upper walk. Coordinates here are
// world metres so the two paths tie into the mapped junction under E3–E5.
export const rise = 4.24,
  flights = [
    [350.88, 355.08],
    [357.16, 361.36],
  ];
export const north = -36.74,
  south = -27.94;
const unit = (t) => Math.max(0, Math.min(1, t));
export const stairs = (x) =>
  flights.reduce(
    (sum, [a, b]) => sum + (rise / 2) * unit((x - a) / (b - a)),
    0,
  );
// [z, toe, lower walk grade, crest, upper walk grade, east retaining edge]
export const bank = [
  [south, 350.88, 0, 361.36, rise, 365.25],
  [-3.18, 358.68, 1.05, 361.26, 2.99, 365.83],
  [8.48, 359.91, 1.66, 361.18, 2.4, 366.09],
  [17.1, 360.42, 2, 361.25, 2, 363.85],
];
export const foot = (z) => 362.16 - 0.88 * unit((z - 17.1) / 18.16);
export function engineeringHeight(x, z, height = 0) {
  if (x > 393 && z > -79 && z < 17)
    return e7Y(...drawing(x, z), x, z, height) ?? 0;
  if (x < 345 || x > 367 || z < north || z > 35.26) return 0;
  if (z <= south) return x < 365.4 ? stairs(x) : 0;
  if (z >= 17.1)
    return Math.abs(x - foot(z)) <= 1.71 ? 2 * unit((35.26 - z) / 18.16) : 0;
  for (let i = 1; i < bank.length; i++) {
    const a = bank[i - 1],
      b = bank[i];
    if (z > b[0]) continue;
    const u = (z - a[0]) / (b[0] - a[0]),
      at = (i) => a[i] + (b[i] - a[i]) * u;
    const l = at(1),
      r = at(3);
    if (x < l - 2.55 || x > at(5)) return 0;
    if (x <= l) return at(2);
    if (x >= r) return at(4);
    // Piecewise planar interpolation along the diagonal of each turf panel.
    const diag = a[1] + u * (b[3] - a[1]);
    return x >= diag
      ? at(4) - ((r - x) * (a[4] - a[2])) / (a[3] - a[1])
      : at(2) + ((x - l) * (b[4] - b[2])) / (b[3] - b[1]);
  }
  return 0;
}
