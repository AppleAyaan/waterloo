import { courtSurface } from "./court-floor.js";
import { westSurface } from "./west-plaza-floor.js";
import { phoSurface } from "./pho-floor.js";
import { e6Walls, e6Y, e6Location } from "./woodbridge-floor.js";
import { workshopY, workshopWalls, workshopLabel } from "./workshop-floor.js";
import { crossingRise, eastGrade, engineeringDatum } from "./east-grade.js";
import { skyLocation, skyWalls, skyY } from "./skywalk-floor.js";
import { e5Location, e5Walls, e5Y } from "./design-floor.js";
import { e7Location, drawing, e7Walls, e7Y } from "./engineering-floor.js";
export { sitePoint, planPoint } from "./engineering-floor.js";
export function engineeringWalls(walls) {
  workshopWalls(walls);
  skyWalls(walls);
  e5Walls(walls);
  e7Walls(walls);
  e6Walls(walls);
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
// [z, toe, lower walk grade, crest, upper walk grade, east retaining edge, path edge]
export const bank = [
  [south, 355.96, 0.032, 361.36, rise, 365.25, 348.33],
  [-25.62, 355.916, 0.033, 361.35, 4.122, 365.31, 348.998],
  [-3.18, 358.68, 1.05, 361.26, 2.99, 365.83, 356.13],
  [8.48, 359.91, 1.66, 361.18, 2.4, 366.09, 357.36],
  [17.1, 360.42, 2, 361.25, 2, 363.85, 357.87],
];
export const foot = (z) => 362.16 - 0.88 * unit((z - 17.1) / 18.16);
export function engineeringHeight(x, z, height = 0) {
  const link =
    workshopY(x, z, height) ?? skyY(x, z, height) ?? e6Y(x, z, height);
  if (link !== undefined) return link;
  if (x > 363 && x < 441 && z > -83 && z < 17) {
    const [u, v] = drawing(x, z);
    const y = u >= 436 ? e7Y(u, v, x, z, height) : e5Y(u, v, x, z, height);
    if (y !== undefined) return y;
  }
  const shop = phoSurface(x, z) ?? westSurface(x, z) ?? courtSurface(x, z);
  if (shop !== undefined) return shop;
  const base = (eastGrade(x, z) ?? 0) + crossingRise(x, z);
  if (x < 345 || x > 367 || z < north || z > 35.26) return base;
  return engineeringDatum + westWalk(x, z, base - engineeringDatum);
}
function westWalk(x, z, rest) {
  if (z <= south) return x < 365.4 && x >= flights[0][0] ? stairs(x) : rest;
  if (z >= 17.1)
    return Math.abs(x - foot(z)) <= 1.71 ? 2 * unit((35.26 - z) / 18.16) : rest;
  for (let i = 1; i < bank.length; i++) {
    const a = bank[i - 1],
      b = bank[i];
    if (z > b[0]) continue;
    const u = (z - a[0]) / (b[0] - a[0]),
      at = (i) => a[i] + (b[i] - a[i]) * u;
    const l = at(1),
      r = at(3);
    if (x < at(6) || x > at(5)) return rest;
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

export function engineeringLocation(x, z, h) {
  return (
    e6Location(x, z, h) ||
    e7Location(x, z, h) ||
    e5Location(x, z, h) ||
    skyLocation(x, z, h) ||
    workshopLabel(x, z, h)
  );
}
