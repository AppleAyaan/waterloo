import { asphalt, paving, bands, clay, turf, swale } from "./nrb-site.js";
import { surveySurface } from "./survey-surface.js";
import { nrbFrame } from "./nrb-frame.js";
import { southGrade } from "./south-grade.js";

const { local, point } = nrbFrame;
// Grades in the rotated Lot A frame. Stations follow the University
// sidewalk (u) and perpendicular crosswalks (v) in metres.
// prettier-ignore
export const nrbWest=[[245,-2.69],[252,-2.65],[263,-2.42],[270,-2.26],[276,-2.07],[282,-1.95],[286,-1.9],[295.65,-1.9],[302,0]];
// prettier-ignore
export const nrbSouth=[[97.5,-2.69],[104,-3.2],[112,-3.16],[118,-2.88],[125,-2.35],[131,-1.6],[137,-.79],[143,0]];
function interpolate(rows, x) {
  for (let i = 1; i < rows.length; i++) {
    const [u, y] = rows[i],
      [p, a] = rows[i - 1];
    if (x <= u) return a + ((y - a) * (x - p)) / (u - p);
  }
  return rows.at(-1)[1];
}
// Temporary returns to the pre-bridge street and drive.
const feather = true;
const west = feather ? -4 : 0,
  south = feather ? 48.25 : 43.25;
const outer = (x, z) => southGrade(...point(x, z)) ?? 0;
function survey(x, z) {
  if (x < 0 || z > 43.25) return outer(x, z);
  if (x === 0) return interpolate(nrbWest, 288.25 - z);
  if (z === 43.25) return interpolate(nrbSouth, 97.5 + x);
  if (
    x === 108.5 ||
    z === -13.75 ||
    (x >= 90.5 && z <= -5.75) ||
    (x >= 90.5 && z >= 18.25) ||
    (x >= 68.5 && z <= -5.75)
  )
    return 0;
  // North walk climbs through the preserved tree stand to the rail trail.
  if (z < -7.4 && x <= 64.208)
    return interpolate(
      [
        [-13.75, 0],
        [-11.53, -1.18],
        [-9.93, -1.85],
        [-7.4, -1.901],
      ],
      z,
    );
  if (x > 64.208 && z < -1.61)
    return interpolate(
      [
        [-10.37, 0],
        [-5.75, x < 90.5 ? -1.17 : 0],
        [-3.64, -1.844],
        [-1.61, -1.901],
      ],
      z,
    );
  if (z <= 11.59) return -1.901;
  // Drop-off slopes towards University; taper to the surviving car park
  // at the south and east ends of this drawing.
  const apr = interpolate(
    [
      [0, -2.136],
      [14.2, -2.275],
      [32, -2.477],
      [46.781, -2.227],
      [65.16, -2.064],
      [79.33, -1.866],
      [90.5, 0],
    ],
    x,
  );
  const tail = interpolate(nrbSouth, 97.5 + x);
  return interpolate(
    [
      [11.59, -1.901],
      [14.23, x > 90.5 ? -1.147 : -1.971],
      [18.25, apr],
      [27.62, apr * 0.96],
      [35.03, apr * 0.681 + tail * 0.319],
      [43.25, tail],
    ],
    z,
  );
}
// The cut stops on the west shoulder of the Laurel Trail. Splitting it into
// convex pieces also lets the old parking and access strips end on the slope.
const strips = [
  [
    [west, -13.75],
    [68.5, -13.75],
    [68.5, 43.25],
    [west, 43.25],
  ],
  [
    [68.5, -13.75],
    [90.5, -5.75],
    [90.5, 43.25],
    [68.5, 43.25],
  ],
  [
    [90.5, -5.75],
    [108.5, -5.75],
    [108.5, 18.25],
    [90.5, 18.25],
  ],
];
if (feather)
  strips.push([
    [west, 43.25],
    [45.5, 43.25],
    [45.5, south],
    [west, south],
  ]);
export const nrbCuts = strips.map((r) => r.map((p) => point(...p)));
const xs = [
  ...(feather ? [west] : []),
  0,
  3,
  6.5,
  10.4,
  14.5,
  20.5,
  27.5,
  33.5,
  39.5,
  45.5,
  49.93,
  57.87,
  64.208,
  68.5,
  76.87,
  83.75,
  90.5,
  97.46,
  103.05,
  105.81,
  108.5,
];
const zs = [
  -13.75,
  -11.53,
  -10.37,
  -9.93,
  -7.4,
  -5.75,
  -3.64,
  -1.61,
  0,
  2.25,
  6.25,
  11.59,
  12.25,
  14.23,
  18.25,
  25.25,
  27.62,
  35.03,
  36.25,
  43.25,
  ...(feather ? [south] : []),
];
const bank = surveySurface(
  xs,
  zs.map((z) => [z, ...xs.map((x) => survey(x, z))]),
);
export function nrbGrade(x, z) {
  if (x < 360 || x > 480 || z < 270 || z > 379) return;
  const [a, d] = local(x, z);
  const u = Math.round(a * 1e8) / 1e8,
    v = Math.round(d * 1e8) / 1e8;
  if (
    (u > 45.5 && v > 43.25) ||
    (u > 90.5 && v > 18.25) ||
    v < Math.min(-5.75, -13.75 + (Math.max(0, u - 68.5) * 8) / 22)
  )
    return;
  return bank.height(u, v);
}
export function nrbGround(b, t, data) {
  const rotated = {
    face(p, m, uv, index) {
      b.face(
        p.map(([x, y, z]) => {
          const [u, v] = point(x, z);
          return [u, y, v];
        }),
        m,
        uv,
        index,
      );
    },
  };
  for (const cut of strips) bank.draw(rotated, cut, t.grass, [], -0.018);
  const hardscape = [
    [asphalt, t.road, 0.006],
    [paving, t.path, 0.017],
    [clay, t.ballast, 0.018],
    [bands, t.tile, 0.028],
    [turf, t.grass, 0.014],
    [swale, t.grass, 0.021],
  ];
  for (const [rings, m, lift] of hardscape) {
    for (const [edge, ...holes] of rings)
      bank.draw(rotated, edge, m, holes, lift);
  }
  const { angle } = nrbFrame;
  data.trees = data.trees.filter(([x, z]) => nrbGrade(x, z) === undefined);
  // Gardens on the two sides of the drop-off. Keep the pedestrian
  // crossing and the alignment to the existing Lot A walk clear.
  for (const [u, v, k, s] of [
    [8.85, 19.48, 1, 0.518],
    [10.77, 26.27, 0, 0.582],
    [11.315, 33.22, 1, 0.531],
    [12.43, 40.39, 0, 0.607],
    [21.339, 14.04, 0, 0.593],
    [22.377, 37.071, 0, 0.679],
    [22.412, 29.696, 1, 0.653],
    [25.891, 23.868, 1, 0.544],
    [31.56, 20.229, 0, 0.472],
    [36.721, 31.487, 1, 0.621],
    [40.602, 38.289, 0, 0.593],
    [43.874, 31.475, 1, 0.553],
    [54.755, 31.461, 0, 0.593],
    [59.748, 36.3, 1, 0.498],
    [99.217, 32.541, 0, 0.652],
    [23.321, -12.821, 0, 0.419],
    [57.387, -12.601, 1, 0.391],
    [66.662, -6.946, 0, 0.438],
    [70.927, -4.219, 1, 0.341],
    [80.229, -5.911, 1, 0.499],
    [94.416, -4.667, 0, 0.382],
  ]) {
    const [x, z] = point(u, v),
      y = nrbGrade(x, z);
    if (y !== undefined) data.trees.push([x, z, k, s, u + v, y]);
  }
  for (const u of [
    35.28, 37.06, 38.87, 40.67, 42.485, 44.286, 46.013, 47.865, 49.62, 51.487,
    53.26, 55.017, 56.817, 58.602, 60.422, 62.173, 63.963, 65.77,
  ]) {
    const [x, z] = point(u, 19.82),
      y = bank.height(u, 19.82);
    b.pole(x, y + 0.461, z, 0.143, 0.934, 0x505258);
    b.pole(x, y + 0.837, z, 0.148, 0.068, 0xded7bd);
    b.walls.add([x, z], [x, z], 0.081);
  }
  // Timber benches shelter under the entrance canopy and face the garden.
  for (const [u, v, a, w] of [
    [34.98, 6.33, 0, 2.9],
    [38.02, 6.33, 0, 2.9],
    [41.06, 6.33, 0, 2.9],
    [44.1, 6.33, 0, 2.9],
    [22.875, 19.863, -0.522, 2.817],
    [19.24, 30.165, Math.PI / 2, 2.512],
    [19.67, 36.02, Math.PI / 2, 2.514],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a);
    const [x, z] = point(u, v),
      y = bank.height(u, v);
    const offset = (d) => point(u + c * d, v - s * d);
    b.box(x, y + 0.49, z, w, 0.108, 0.489, 0xb68c5d, angle + a);
    for (const k of [-1, 1]) {
      const [l, r] = offset(k * (w / 2 - 0.342));
      b.box(l, y + 0.173, r, 0.165, 0.536, 0.392, 0x565657, angle + a);
    }
    b.walls
      .between(y - 0.481, y + 0.488)
      .add(offset(-w / 2), offset(w / 2), 0.24, false);
  }
  for (const [u, v, a, n] of [
    [3.017, -8.722, 0, 3],
    [44.075, -8.514, 0, 4],
    [99.441, -3.084, Math.PI / 2, 3],
  ]) {
    for (let i = 0; i < n; i++) {
      const c = Math.cos(a),
        s = Math.sin(a);
      const [x, z] = point(u + c * i * 0.796, v - s * i * 0.796),
        y = bank.height(u + c * i * 0.796, v - s * i * 0.796);
      for (const k of [-1, 1]) {
        const [l, r] = point(
          u + c * i * 0.796 + s * k * 0.408,
          v - s * i * 0.796 + c * k * 0.408,
        );
        b.pole(l, y + 0.393, r, 0.046, 0.825, 0x404247);
      }
      b.box(x, y + 0.792, z, 0.05, 0.05, 0.852, 0x404247, angle + a);
    }
  }
}
