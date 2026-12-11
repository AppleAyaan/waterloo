// Plan coordinates share the grid used for the two Blender scenes. Undo its
// small rotation before testing a doorway or interpolating a flight.
export const sitePoint = (x, z) => [
  x - 0.00026 * (x - 365.14) + 0.0228 * (z + 32.37),
  z - 0.00026 * (z + 32.37) - 0.0228 * (x - 365.14),
];
export const planPoint = (x, z) => [
  x - 0.00026 * (x - 365.14) - 0.0228 * (z + 32.37),
  z - 0.00026 * (z + 32.37) + 0.0228 * (x - 365.14),
];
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
  // Four pairs of open doors. Keep the glass jambs out of the clear widths.
  edge([394, -1.53], [395.24, -1.53], [395.24, -2.71]);
  edge([397.59, -2.71], [397.59, -1.53], [405.09, -1.53], [405.09, -2.71]);
  edge(
    [407.45, -2.71],
    [407.45, -1.53],
    [409, -1.53],
    [409, 16.6],
    [438.68, 16.6],
    [438.68, -27.08],
    [437.51, -27.08],
  );
  edge(
    [437.51, -29.66],
    [438.68, -29.66],
    [438.68, -75],
    [407.79, -75],
    [407.79, -67.85],
    [402.08, -67.85],
    [402.08, -66.68],
  );
  edge([394, -67.85], [399.69, -67.85], [399.69, -66.68]);
  edge([407.84, -67.85], [407.84, -33.07], [438.68, -33.07]);
  edge([407.84, -1.53], [407.84, -23.68], [438.68, -23.68]);
  edge(
    [396.88, -47.14],
    [399.15, -47.14],
    [399.15, -42.7],
    [396.88, -42.7],
    [396.88, -47.14],
  );
  for (const z of [-10, -14, -18]) {
    const [x, v] = sitePoint(396.33, z);
    walls.rect(x, v, 1.95, 2.72, false);
  }
}
export function inAtrium(x, z) {
  if (x < 392 || x > 440 || z < -70 || z > 0) return false;
  const [u, v] = planPoint(x, z);
  return (
    (u >= 394 && u < 407.9 && v > -67.85 && v < -1.53) ||
    (u >= 407.9 && u < 438.7 && v > -33.07 && v < -23.68)
  );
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
export function engineeringHeight(x, z) {
  if (x > 391 && inAtrium(x, z)) return 0.059;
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
