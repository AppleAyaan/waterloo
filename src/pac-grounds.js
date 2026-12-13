import { axes } from "./plan.js";

// Heights are metres above the Red South pavement. The court grid runs
// clockwise from the pool path. Ground and navigation use the same edges,
// including the jog at the loading door under the north wall.
const site = axes(-97, -206, -0.754);
const { point, angle } = site;
const panels = [],
  cells = new Map();
const bin = (x) => Math.floor(x / 8);
const address = (u, v) => bin(u) * 64 + bin(v);

function triangle(a, b, c, material) {
  const [u, v, y] = a;
  const x1 = b[0] - u,
    z1 = b[1] - v,
    x2 = c[0] - u,
    z2 = c[1] - v;
  const det = x1 * z2 - x2 * z1;
  const surface = { u, v, y, det, x1, z1, x2, z2, h1: b[2] - y, h2: c[2] - y };
  for (
    let i = bin(Math.min(u, b[0], c[0]));
    i <= bin(Math.max(u, b[0], c[0]));
    i++
  ) {
    for (
      let j = bin(Math.min(v, b[1], c[1]));
      j <= bin(Math.max(v, b[1], c[1]));
      j++
    ) {
      const key = i * 64 + j;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(surface);
    }
  }
  if (material) panels.push([material, det > 0 ? [a, c, b] : [a, b, c]]);
}
function quad(a, b, c, d, m) {
  triangle(a, b, c, m);
  triangle(c, d, a, m);
}
function patch(l, r, t, b, m, nw, ne = nw, se = ne, sw = se) {
  quad([l, t, nw], [r, t, ne], [r, b, se], [l, b, sw], m);
}
const road = "road",
  turf = "grass",
  paving = "path",
  concrete = "stone";

export function pacGrade(x, z) {
  if (x < -194 || x > 1 || z < -308 || z > -128) return;
  const [u, v] = site.local(x, z);
  const cell = cells.get(address(u, v));
  if (!cell) return;
  for (const f of cell) {
    const a = u - f.u,
      b = v - f.v;
    const s = (a * f.z2 - b * f.x2) / f.det;
    if (s < -1e-7 || s > 1.0000001) continue;
    const t = (f.x1 * b - f.z1 * a) / f.det;
    if (t >= -1e-7 && s + t <= 1.0000001) return f.y + s * f.h1 + t * f.h2;
  }
}
const lobby = 3.527;

// The south forecourt and both upper landings are part of the Blender
// exterior. Navigation follows the tread noses and keeps the two raised
// entrances separate from the planting bed and the upper SLC corridor.
const middle = 1.702;
// The lower stair turns a right angle around the parked cars. Split
// the corner on the same diagonal as the mitred treads in the model.
patch(23.108, 44.108, 46.26, 49.782, null, middle, middle, 0);
quad(
  [44.108, 49.782, 0],
  [44.108, 46.26, middle],
  [47.63, 46.26, middle],
  [47.63, 49.782, middle],
  null,
);
patch(44.108, 47.63, 49.782, 55.105, null, 0, middle, middle, 0);
patch(23.108, 47.63, 42.198, 46.26, null, middle);
patch(23.108, 29.856, 38.458, 42.198, null, lobby, lobby, middle);
patch(23.108, 29.856, 36.51, 38.458, null, lobby);
patch(38.222, 39.817, 25.204, 32.026, null, lobby);
patch(39.817, 43.557, 25.204, 32.026, null, lobby, middle, middle, lobby);
patch(43.557, 47.63, 25.204, 42.198, null, middle);
// Existing SLC paving is on a different baseline. Ease down to that
// edge east of the return, where the upper lobby no longer overlooks it.
patch(47.63, 54.104, 25.204, 55.105, null, middle, 0.023, 0.023, middle);

// The two flights from West are separate from the broad stair at South.
// The narrow pool stair faces back up the service cut in the other direction.
const flights = [
  [-25.701, -20.833, 38.421, 42.132, 3.527, 1.634, 11],
  [-25.701, -20.833, 46.083, 49.358, 1.634, 0.036, 10],
  [-18.937, -16.912, -48.088, -42.488, 0.752, 3.527, 17],
];
for (const [l, r, t, b, first, last] of flights)
  patch(l, r, t, b, null, first, first, last);

// The service road crosses the long side at a slight angle. Its edges,
// verges and two door aprons rise independently from the parking curve.
// [station, near kerb, centre elevation, walk edge elevation, facade]
const west = [
  [-73.08, -39.12, 0, 0, 0],
  [-67.67, -39.317, 1.217, 1.217, 1.376],
  [-59.82, -39.431, 3.559, 3.591, 3.726],
  [-47.388, -39.637, 3.388, 3.451, 3.561],
  [-35.51, -39.827, 3.296, 3.417, lobby],
  [-24.711, -39.987, 3.274, 3.341, 3.504],
  [-19.773, -40.053, 3.292, 3.358, 3.504],
  [-18.031, -40.081, 3.269, 3.467, 3.546],
  [-11.992, -40.149, 3.244, 3.51, 3.613],
  [2.787, -40.366, 3.307, 3.54, 3.499],
  [15.983, -40.604, 3.21, 3.418, 3.603],
  [19.04, -40.651, 3.226, 3.456, lobby],
  [21.962, -40.707, 3.239, 3.408, lobby],
  [27.492, -40.798, 3.254, 3.389, lobby],
  [36.51, -40.964, 3.3, 3.45, lobby],
  [38.421, -40.996, 3.284, 3.423, lobby],
  [42.132, -41.054, 3.25, 3.371, 3.461],
  [46.083, -41.112, 3.206, 3.298, 3.195],
  [49.358, -41.16, 3.17, 3.233, 2.974],
  [52.148, -41.209, 3.125, 3.175, 2.886],
  [55.214, -41.264, 3.071, 3.112, 2.791],
  [65.175, -41.352, 0, 0, 0],
];
for (let i = 1; i < west.length; i++) {
  const [t, x, a, c, e] = west[i - 1],
    [b, y, d, f, g] = west[i];
  const band = (l, r, h, k, n, p, m) =>
    quad([x + l, t, h], [x + r, t, k], [y + r, b, n], [y + l, b, p], m);
  // Hinge the lawn back into the adjoining flat campus, beyond the path.
  band(-22.57, -5.388, 0, a, d, 0, turf);
  band(-5.388, -5.25, a, a, d, d, concrete);
  band(-5.25, 0, a, a, d, d, road);
  band(0, 0.117, a, c, f, d, concrete);
  if (t < -47.388) {
    quad(
      [x + 0.117, t, c],
      [-34.06, t, e],
      [-34.06, b, g],
      [y + 0.117, b, f],
      turf,
    );
    continue;
  }
  const walk = t === -24.711 || t === 21.962;
  quad(
    [x + 0.117, t, c],
    [-34.06, t, e],
    [-34.06, b, g],
    [y + 0.117, b, f],
    t < -35.51 ? road : walk ? paving : turf,
  );
  if (t >= -18.031 && b <= 19.04)
    patch(-34.06, -32.194, t, b, turf, e, e - 0.014, g - 0.014, g);
}
// A crosswalk at station −22 and one at +25 terminate in the recesses.
patch(-34.06, -33.921, -24.711, -19.773, paving, 3.504);
patch(-34.06, -33.921, 21.962, 27.492, paving, lobby);

// West landing, sloping berm, double flight and the footpath along the
// parking apron. Keep the east edge of each run open to its landing.
patch(-34.06, -25.701, 36.51, 38.421, paving, lobby);
patch(-25.701, -20.833, 36.51, 38.421, paving, lobby);
patch(-25.701, -20.833, 42.132, 46.083, paving, 1.634);
patch(-25.701, -20.833, 49.358, 52.148, paving, 0.036);
patch(-20.833, -16.054, 36.51, 38.421, turf, lobby, lobby, lobby, lobby);
patch(-20.833, -16.054, 38.421, 42.132, turf, lobby, lobby, 1.634, 1.634);
patch(-20.833, -16.054, 42.132, 46.083, turf, 1.634);
patch(-20.833, -16.054, 46.083, 49.358, turf, 1.634, 1.634, 0.036, 0.036);
patch(-34.06, -25.701, 38.421, 42.132, turf, lobby, lobby, 1.634, 3.461);
patch(-34.06, -25.701, 42.132, 46.083, turf, 3.461, 1.634, 1.634, 3.195);
patch(-34.06, -25.701, 46.083, 49.358, turf, 3.195, 1.634, 0.036, 2.974);
patch(-34.06, -25.701, 49.358, 52.148, paving, 2.974, 0.036, 0.036, 2.886);
patch(-34.06, -25.701, 52.148, 55.214, turf, 2.886, 0.036, 0.036, 2.791);
patch(-34.06, -25.701, 55.214, 65.175, turf, 2.791, 0.036, 0, 0);

// North entrance court. Station −47.388 is the sharp change between
// the truck apron, parking stalls and the footway to the Health buildings.
patch(-34.06, -19.673, -47.388, -35.51, road, 3.561, 3.527, lobby, lobby);
patch(-25.504, -19.694, -35.51, -34.469, road, lobby);
patch(-19.673, -13.627, -42.488, -39.116, concrete, lobby);
patch(-19.673, -18.937, -48.088, -42.488, concrete, 0.752, 0.752, lobby);
patch(-19.673, -16.912, -49.154, -48.088, paving, 0.752);
// Pool service lane drops beneath the adjacent landing. A small intermediate
// landing aligns with the cut through the retaining wall at −49 m.
for (const [t, b, first, last] of [
  [-75.18, -70.723, 3.386, 2.945],
  [-70.723, -64.991, 2.945, 2.324],
  [-64.991, -58.108, 2.324, 1.516],
  [-58.108, -49.154, 1.516, 0.752],
  [-49.154, -48.088, 0.752, 0.752],
  [-48.088, -42.488, 0.752, 0.147],
])
  patch(-16.912, -13.624, t, b, paving, first, first, last, last);
// Retaining wall at the head of the lane stands between two different
// grades. Two ranges of grass bend around the steps.
patch(-25.331, -19.673, -59.82, -49.154, turf, 3.622, 2.74, 3.211, 3.57);
patch(-25.331, -19.673, -49.154, -47.388, turf, 3.57, 3.211, lobby, 3.561);
patch(-19.673, -16.912, -58.108, -49.154, turf, 2.15, 1.516, 0.752, 0.752);
const bend = 1.516 + ((2.324 - 1.516) * (59.82 - 58.108)) / (64.991 - 58.108);
patch(-19.673, -16.912, -59.82, -58.108, turf, 2.74, bend, 1.516, 2.15);
const poolBank = [
  [-16.912, -75.18, 3.386],
  [-16.912, -70.723, 2.945],
  [-16.912, -64.991, 2.324],
  [-16.912, -59.82, bend],
  [-19.673, -59.82, 2.74],
  [-25.331, -59.82, 3.622],
];
for (let i = 1; i < poolBank.length; i++)
  triangle([-25.331, -73.24, 3.474], poolBank[i - 1], poolBank[i], turf);
// Longitudinal aisle and the two paths at the rear of the Institute.
for (const [t, b, a, c] of [
  [-73.24, -59.82, 3.474, 3.622],
  [-59.82, -47.388, 3.622, 3.561],
])
  patch(-27.745, -25.331, t, b, paving, a, a, c, c);
quad(
  [-34.06, -73.08, 0],
  [-27.745, -73.24, 3.474],
  [-27.745, -67.67, 3.535],
  [-34.06, -67.67, 1.376],
  turf,
);
patch(-34.06, -27.745, -67.67, -59.82, turf, 1.376, 3.535, 3.622, 3.726);
patch(-34.06, -27.745, -59.82, -47.388, turf, 3.726, 3.622, 3.561, 3.561);
// North walk bends around the pool without cutting through Hallman.
quad(
  [-27.745, -75.68, 3.321],
  [-16.912, -77.695, 3.443],
  [-16.912, -75.18, 3.386],
  [-25.331, -73.24, 3.474],
  paving,
);
triangle(
  [-27.745, -75.68, 3.321],
  [-27.745, -73.24, 3.474],
  [-25.331, -73.24, 3.474],
  paving,
);
quad(
  [-34.06, -73.08, 0],
  [-33.62, -76.379, 0],
  [-27.745, -75.68, 3.321],
  [-27.745, -73.24, 3.474],
  paving,
);
quad(
  [-33.62, -76.379, 0],
  [-16.912, -82.94, 0],
  [-16.912, -77.695, 3.443],
  [-27.745, -75.68, 3.321],
  turf,
);
patch(-16.912, 17.98, -77.695, -75.18, paving, 3.443, 3.228, 3.186, 3.386);
patch(-16.912, 11.811, -82.94, -77.695, turf, 0, 0, 3.265, 3.443);

// Outdoor box office. The extension changed the last leg of the
// approach. The old path continued south into the original red bank.
patch(17.98, 22.23, -77.695, -75.18, paving, 3.228, 3.122, 3.108, 3.186);
patch(17.98, 22.23, -75.18, -56.26, paving, 3.186, 3.108, 3.192, 3.218);
// The climbing wall runs out by almost a metre along the west facade.
// Meet its two actual control points before turning onto the entrance strip.
quad(
  [22.23, -75.18, 3.108],
  [29.92, -75.18, 3.163],
  [29.92, -69.869, 3.162],
  [22.23, -69.869, 3.132],
  turf,
);
quad(
  [22.23, -69.869, 3.132],
  [29.92, -69.869, 3.162],
  [29.562, -56.26, 3.193],
  [22.23, -56.26, 3.192],
  turf,
);
patch(22.23, 29.92, -77.695, -75.18, paving, 3.122, 3.167, 3.163, 3.108);
quad(
  [17.98, -56.26, 3.218],
  [22.23, -56.26, 3.192],
  [27.714, -52.243, lobby],
  [17.98, -52.243, 3.321],
  paving,
);
quad(
  [22.23, -56.26, 3.192],
  [29.562, -56.26, 3.193],
  [29.457, -52.243, lobby],
  [27.714, -52.243, lobby],
  turf,
);
patch(17.98, 27.714, -52.243, -44.214, paving, 3.321, lobby, lobby, 3.311);
patch(17.98, 27.714, -44.214, -35.418, paving, 3.311, lobby, lobby, lobby);
quad(
  [27.714, -44.214, lobby],
  [29.246, -44.214, lobby],
  [29.015, -35.418, lobby],
  [27.714, -35.418, lobby],
  paving,
);
// Facing the climbing windows, the broad pool crossing fans out into
// three walks. The higher branch runs north to BMH. The concrete strip
// heading east meets the asphalt loop just before the first bollard.
const corner = [17.98, -82.94, 2.176],
  green = [17.98, -86.75, 1.544],
  split = [25.838, -86.75, 1.981],
  shoulder = [16.838, -91.294, 0.037],
  landing = [18.995, -92.627, 0.037];
quad(
  [11.811, -82.94, 0],
  corner,
  [17.98, -77.695, 3.228],
  [11.811, -77.695, 3.265],
  turf,
);
triangle([11.811, -82.94, 0], corner, green, turf);
triangle([11.811, -82.94, 0], green, shoulder, turf);
quad(shoulder, landing, split, green, paving);
quad(landing, [25.72, -93.4, 0], [29.7, -91.95, 0], split, turf);
quad(
  [29.7, -91.95, 0],
  [48.791, -91.95, 0],
  [48.791, -86.75, 0.039],
  split,
  turf,
);
const bridge = [22.23, -82.94, 2.236],
  inside = [27.211, -82.94, 2.301],
  outside = [30.89, -82.94, 2.271],
  bottom = [48.791, -82.94, 0.039];
quad(green, split, bridge, corner, paving);
triangle(split, inside, bridge, paving);
triangle(split, outside, inside, paving);
quad(split, [48.791, -86.75, 0.039], bottom, outside, paving);
quad(corner, bridge, [22.23, -77.695, 3.122], [17.98, -77.695, 3.228], paving);
triangle(bridge, inside, [22.23, -77.695, 3.122], paving);
triangle(inside, [29.92, -77.695, 3.167], [22.23, -77.695, 3.122], paving);
const nib = [35.683, -73.143, 0.059],
  lawn = [37.81, -74.819, 0.059],
  fold = [33.539, -73.145, 0.057];
quad(inside, outside, lawn, nib, paving);
quad(nib, lawn, [45.83, -65.677, 0.017], [44.124, -63.91, 0.017], paving);
quad(outside, bottom, [48.791, -75.369, 0.014], lawn, turf);
triangle(lawn, [48.791, -75.369, 0.014], [45.83, -65.677, 0.017], turf);
triangle(inside, nib, [29.92, -77.695, 3.167], turf);
triangle([29.92, -77.695, 3.167], nib, [29.92, -75.18, 3.163], turf);
triangle([29.92, -75.18, 3.163], nib, fold, turf);
triangle([29.92, -75.18, 3.163], fold, [29.92, -69.869, 3.162], turf);

function p3(u, v, y) {
  const [x, z] = point(u, v);
  return [x, y, z];
}
const satin = 0xaaa8a1;
function rail(b, u, t, h, c, k) {
  for (const height of [0.615, 0.909])
    b.tube(p3(u, t, h + height), p3(u, c, k + height), 0.044, satin);
  for (const f of [0.03, 0.5, 0.97]) {
    const [x, z] = point(u, t + (c - t) * f);
    b.pole(x, h + (k - h) * f + 0.452, z, 0.041, 1.041, satin);
  }
  b.walls.add(point(u, t), point(u, c), 0.061, false);
}
function stair(b, tx, [left, right, north, south, y0, y1, count]) {
  const run = (south - north) / count;
  const rise = (y1 - y0) / count;
  for (let i = 0; i < count; i++) {
    const t = north + run * i,
      btm = t + run;
    const h = y0 + rise * (rise > 0 ? i + 1 : i);
    const end = rise > 0 ? t : btm;
    b.floor(
      [point(left, t), point(right, t), point(right, btm), point(left, btm)],
      h,
      tx.stone,
    );
    const lo = point(left, end),
      hi = point(right, end);
    b.wall(
      rise > 0 ? hi : lo,
      rise > 0 ? lo : hi,
      h - Math.abs(rise),
      Math.abs(rise),
      tx.stone,
    );
    const [x, z] = point((left + right) / 2, end + (rise > 0 ? 0.023 : -0.023));
    b.box(x, h + 0.004, z, right - left - 0.022, 0.012, 0.047, 0xc0b5a2, angle);
  }
  for (const u of [left + 0.091, right - 0.091])
    rail(b, u, north, y0, south, y1);
}
function retainingWall(b, tx, u, t, northHigh, s, southHigh, base) {
  const corners = [
    [t, northHigh],
    [s, southHigh],
    [s, base],
    [t, base],
  ];
  for (const sign of [-1, 1]) {
    const x = u + 0.099 * sign;
    b.face(
      corners.map(([v, y]) => p3(x, v, y)),
      tx.stone,
      corners,
      sign === 1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
    );
  }
  const run = s - t;
  const dh = southHigh - northHigh;
  const [x, z] = point(u, (s + t) / 2);
  b.box(
    x,
    (northHigh + southHigh) / 2,
    z,
    0.264,
    0.087,
    Math.hypot(run, dh),
    0xada391,
    angle,
    -Math.atan2(dh, run),
  );
  for (const [v, top] of corners.slice(0, 2)) {
    const [x, z] = point(u, v);
    b.box(x, (top + base) / 2, z, 0.201, top - base, 0.042, 0xa8a39b, angle);
  }
  b.walls.add(point(u, t), point(u, s), 0.098);
}

// A timber bench with a small green litter basket stands on a nib of
// pavement off the path. It faces the service bays, clear of the paint.
function northBench(b, data) {
  const u = -29.34,
    v = -47.947;
  const base = pacGrade(...point(u, v));
  const part = (du, dv, h, w, d, y, c) => {
    const [x, z] = point(u + du, v + dv);
    b.box(x, base + h, z, w, y, d, c, angle);
  };
  part(0, 0, 0.013, 2.808, 1.132, 0.053, 0xb2a797);
  for (let i = 0; i < 5; i++)
    part(0, -0.102 + 0.113 * i, 0.462, 1.952, 0.102, 0.069, 0x925333);
  for (let i = 0; i < 3; i++)
    part(
      0,
      -0.155 - 0.027 * i,
      0.591 + 0.121 * i,
      1.959,
      0.077,
      0.106,
      0x935337,
    );
  for (const x of [-0.758, 0.758]) {
    part(x, 0.107, 0.233, 0.076, 0.49, 0.425, 0x3e4043);
    part(x, -0.221, 0.586, 0.063, 0.066, 0.613, 0x303233);
    part(x, 0.109, 0.063, 0.249, 0.534, 0.057, 0x535453);
  }
  part(-1.071, -0.12, 0.451, 0.07, 0.069, 0.883, 0x414448);
  part(-1.161, 0.011, 0.506, 0.283, 0.271, 0.365, 0x2f654a);
  part(-1.161, 0.011, 0.694, 0.31, 0.289, 0.036, 0x24282c);
  b.walls.add(
    point(u - 1.131, v + 0.068),
    point(u + 0.899, v + 0.068),
    0.276,
    false,
  );
  const old = data.benches.findIndex(([x, z]) => x === -87.89 && z === -258.56);
  if (old >= 0) data.benches.splice(old, 1);
  // Crown centres from the returns above six metres in the 2018 survey.
  // Street-level views show broadleaf trees on both sides of this walk.
  data.trees.push(
    [...point(-31.68, -51.12), 0, 0.926, 0.873],
    [...point(-23.07, -59.27), 0, 0.837, 1.317],
    [...point(-34.68, -60.58), 0, 0.883, 2.182],
    [...point(-30.16, -69.57), 0, 0.991, -0.952],
  );
}

export function pacGrounds(b, tx, data) {
  northBench(b, data);
  for (const [material, points] of panels) {
    b.face(
      points.map((q) => p3(...q)),
      tx[material],
      points,
      [0, 1, 2],
    );
  }
  for (const flight of flights) stair(b, tx, flight);
  const forecourt = b.walls.between(-0.32, 3.99);
  // No collider across the upper SLC link, which clears this slab.
  const edge = (...p) => forecourt.poly(p.map(([u, v]) => point(u, v)));
  edge([23.053, 36.51], [23.053, 49.824]);
  edge([44.021, 55.127], [54.104, 55.127]);
  edge([38.222, 25.204], [54.104, 25.204]);
  edge(
    [29.856, 36.51],
    [29.856, 42.198],
    [43.557, 42.198],
    [43.557, 32.026],
    [38.222, 32.026],
  );
  for (const u of [23.226, 23.735, 26.482, 29.246, 29.733])
    forecourt.add(point(u, 38.247), point(u, 42.409), 0.042, false);
  for (const v of [25.336, 28.615, 31.894])
    forecourt.add(point(39.606, v), point(43.768, v), 0.042, false);
  edge(
    [44.721, 39.301],
    [45.418, 39.301],
    [45.418, 39.973],
    [44.721, 39.973],
    [44.721, 39.301],
  );
  for (const v of [50.189, 51.786, 53.383, 54.811])
    forecourt.add(point(43.706, v), point(43.706, v), 0.043, false);
  for (const u of [26.174, 31.774, 40.667])
    forecourt.add(point(u, 54.241), point(u, 54.241), 0.315);
  for (const u of [24.684, 28.735, 32.756, 36.77, 40.778])
    forecourt.add(point(u, 51.116), point(u, 51.116), 0.043, false);
  const wall = (...args) => retainingWall(b, tx, ...args);
  // The stair is open to the low lane at its foot only. The top landing
  // behind the mechanical return is at the level of the parking apron.
  wall(-19.674, -59.82, 2.783, -49.154, 4.176, 0.153);
  wall(-19.674, -49.154, 4.176, -42.488, 4.204, 0.153);
  b.walls.add(point(-26.494, -36.128), point(-25.924, -36.128), 0.26, false);
  wall(-16.908, -48.088, 0.842, -42.488, 3.677, 0.121);

  const fence = point(-15.251, -42.435);
  b.wall(
    point(-13.627, -42.514),
    point(-16.912, -42.514),
    0.061,
    3.44,
    tx.stone,
  );
  b.box(fence[0], 3.475, fence[1], 3.329, 0.249, 0.196, 0xaeaa9f, angle);
  for (const h of [3.705, 4.582])
    b.line(
      point(-16.861, -42.478),
      point(-13.725, -42.478),
      h,
      0.044,
      0.044,
      satin,
    );
  for (let j = 0; j < 20; j++) {
    const [x, z] = point(-16.876 + j * 0.165, -42.478);
    b.pole(x, 4.064, z, 0.029, 1.019, satin);
  }
  b.walls.add(point(-16.876, -42.478), point(-13.719, -42.478), 0.056);
  // West landing. Retaining wall runs between flights with independent
  // guard rails, and continues a short distance into the turf.
  wall(-25.712, 38.421, 3.702, 42.132, 2.145, 1.53);
  wall(-25.712, 42.132, 2.145, 46.083, 2.119, 1.49);
  wall(-25.712, 46.083, 2.119, 49.382, 0.437, 0.017);
  wall(-20.82, 38.421, 3.663, 42.132, 1.784, 0.042);
  wall(-20.82, 42.132, 1.784, 46.083, 1.752, 0.021);
  wall(-20.82, 46.083, 1.752, 49.38, 0.141, 0.027);
  wall(-16.038, 36.545, 3.698, 38.421, 3.698, 0.035);
  wall(-16.038, 38.421, 3.698, 42.132, 1.706, 0.035);
  wall(-16.038, 42.132, 1.706, 46.083, 1.704, 0.035);
  wall(-16.038, 46.083, 1.704, 49.343, 0.097, 0.035);
  // Brass lettering at the corner returns. The pre-expansion colour
  // codes remain visible on crash panels at West and South.
  for (const [u, v, heading, text] of [
    [-22.6, -36.332, Math.PI, "PAC  North"],
    [-23.27, 37.998, 0, "PAC  West"],
    [26.482, 38.349, 0, "PAC  South"],
  ]) {
    const [x, z] = point(u, v);
    b.sign(
      x,
      5.759,
      z,
      1.584,
      0.183,
      angle + heading,
      text,
      "#2c2927",
      "#f2c956",
    );
  }
  // Box office and projecting mechanical wall. The other PAC entrances
  // are on the building perimeter. These two project beyond its line.
  for (const [a, c] of [
    [
      [29.314, -52.243],
      [27.711, -52.243],
    ],
    [
      [27.711, -52.243],
      [27.711, -44.213],
    ],
    [
      [27.711, -44.213],
      [29.22, -44.213],
    ],
    [
      [-19.701, -39.142],
      [-13.597, -39.142],
    ],
    [
      [-19.701, -39.142],
      [-19.701, -35.526],
    ],
  ])
    b.walls.add(point(...a), point(...c), 0.073);
  const [doorX, doorZ] = point(26.985, -48.239);
  b.sign(
    doorX,
    6.264,
    doorZ,
    2.415,
    0.182,
    angle - Math.PI / 2,
    "PAC   /   Box Office",
    "#242327",
    "#f1d266",
  );
  // Diagonal parking divisions on the North apron. Offset the paint from
  // the surveyed finish, including the fall toward the service lane.
  for (let j = 0; j < 5; j++) {
    const u = -34.793 + j * 2.611;
    const a = point(u - 1.364, -47.001),
      c = point(u + 3.468, -41.628);
    const low = pacGrade(...a),
      high = pacGrade(...c);
    const x = (a[0] + c[0]) / 2,
      z = (a[1] + c[1]) / 2;
    const run = Math.hypot(a[0] - c[0], a[1] - c[1]);
    b.box(
      x,
      (low + high) / 2 + 0.014,
      z,
      run,
      0.008,
      0.078,
      0xddd3a2,
      -Math.atan2(c[1] - a[1], c[0] - a[0]),
      0,
      Math.atan2(high - low, run),
    );
  }
}
