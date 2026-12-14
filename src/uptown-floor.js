import { axes, onPlan } from "./plan.js";
import {
  site,
  hall,
  square,
  cafe,
  roads,
  vertices,
  triangles,
  northLot,
  northAsphalt,
  carolineCorner,
} from "./uptown-plan.js";

// The station, King and Caroline meet these edges at +160 mm. The
// pavement along Willis and the parking aisles drop to +25 mm.
const king = axes(1195.4, 1458.5, -Math.PI / 2 - 0.268);
const sidewalk = 0.16;
const porch = 1.456;

function inside(x, z) {
  if (x < 1046 || x > 1243 || z < 1396 || z > 1712) return;
  const local = king.local(x, z);
  if (onPlan(local[0], local[1], site)) return local;
}

function north(x, z) {
  return (
    x >= 1043 &&
    x < 1218 &&
    z >= 1337 &&
    z < 1435 &&
    (onPlan(x, z, northLot) || (x < 1080 && onPlan(x, z, carolineCorner)))
  );
}

export function inUptown(x, z) {
  return inside(x, z) !== undefined || north(x, z);
}

// The first edge of each driveway is the back of the Erb sidewalk.
// Both ramps drop 112 mm to the parking aisle over 3.78 m.
const driveways = [
  [
    [1083.24, 1344.531],
    [1091.451, 1343.788],
    [1091.49, 1347.76],
    [1084.51, 1348.4],
  ],
  [
    [1177.912, 1339.37],
    [1186.248, 1341.292],
    [1181.393, 1345.46],
    [1174.51, 1343.066],
  ],
];
function northLevel(x, z) {
  if (!north(x, z)) return;
  for (const rings of northAsphalt) {
    if (!onPlan(x, z, rings[0])) continue;
    for (let i = 1; i < rings.length; i++)
      if (onPlan(x, z, rings[i])) return sidewalk;
    if (z < 1349)
      for (const driveway of driveways) {
        if (!onPlan(x, z, driveway)) continue;
        const [[a, b], [c, d]] = driveway;
        const depth =
          ((z - b) * (c - a) - (x - a) * (d - b)) / Math.hypot(c - a, d - b);
        return sidewalk - 0.112 * Math.min(1, Math.max(0, depth / 3.78));
      }
    return 0.048;
  }
  return sidewalk;
}

// Index the rendered triangles in eight-metre squares. Use an inclusive
// barycentric test on both sides of a shared edge to avoid a dip between
// treads and preserve the cross-slope on the outside of the curved walk.
const cells = new Map();
const cell = (v) => Math.floor(v / 8);
for (const [i, j, k] of triangles) {
  const [a, b, h] = vertices[i],
    [c, d, y] = vertices[j],
    [e, f, z] = vertices[k];
  const det = (c - a) * (f - b) - (d - b) * (e - a);
  const slope = [
    a,
    b,
    h,
    (f - b) / det,
    (a - e) / det,
    (b - d) / det,
    (c - a) / det,
    y - h,
    z - h,
  ];
  for (let u = cell(Math.min(a, c, e)); u <= cell(Math.max(a, c, e)); u++)
    for (let v = cell(Math.min(b, d, f)); v <= cell(Math.max(b, d, f)); v++) {
      const key = u * 32 + v;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(slope);
    }
}

function terrace(s, d) {
  const bucket = cells.get(cell(s) * 32 + cell(d));
  if (!bucket) return;
  for (const [a, b, h, xx, xz, zx, zz, dh, dy] of bucket) {
    const u = (s - a) * xx + (d - b) * xz;
    const v = (s - a) * zx + (d - b) * zz;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001)
      return h + u * dh + v * dy;
  }
}

export function uptownLevel(x, z) {
  const local = inside(x, z);
  if (!local) return northLevel(x, z);
  const [s, d] = local;
  if (d >= 2.29 && onPlan(s, d, hall)) {
    // The public gallery meets the high landing, then descends toward
    // the two side exits. Break lines are cut into the concourse floor.
    const t = 0.9464 * s - 0.323 * d;
    const rise = Math.min(1, (t + 24) / 27, (61 - t) / 25);
    return sidewalk + (porch - sidewalk) * Math.max(0, rise);
  }
  if (s > 1.99 && s < 70.61 && d <= 2.301) {
    const y = terrace(s, d);
    if (y !== undefined) return y;
  }
  for (const rings of roads) {
    if (!onPlan(s, d, rings[0])) continue;
    for (let i = 1; i < rings.length; i++)
      if (onPlan(s, d, rings[i])) return sidewalk;
    return 0.025;
  }
  return sidewalk;
}

export function uptownName(x, z) {
  const local = inside(x, z);
  if (!local)
    return north(x, z) ? "Waterloo Town Square · North Lot" : undefined;
  const [s, d] = local;
  if (onPlan(s, d, hall)) return "Waterloo Town Square";
  if (onPlan(s, d, square) || (s >= 22 && s <= 33 && d <= 2.3))
    return "Waterloo Public Square";
  if (onPlan(s, d, cafe)) return "Starbucks · King Street South";
  if (s - 0.34 * d > 70 && s - 0.34 * d < 99 && d >= -26) return "Willis Way";
  return "Uptown Waterloo";
}
