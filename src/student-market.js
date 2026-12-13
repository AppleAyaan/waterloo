import { courtPoint } from "./pac.js";
import * as T from "three";
import { acousticTile } from "./acoustic";
import { PI, textures as t } from "./build";
import { rail, staircase } from "./staircase";
import { floorWalls } from "./plan";
import {
  union,
  mainLevel,
  balcony,
  lounge,
  flex,
  flock,
  groundPlate,
  westApproach,
  eye,
  risers,
  foyerRamp,
  foyerStair,
  fromCourt,
  pacLevel,
  pacLink,
  entryY,
  driveway,
} from "./student-floor";

const guard = 0x292a2d,
  timber = 0xac7345,
  buff = 0xd7d2bd;
export const rectangle = (l, n, r, s) => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
// WUSA's grey metal rails have horizontal strakes with a maple cap.
// The open side of the stair stays visible from both ends of the atrium.
function railRun(b, [x, z], [r, s], h, finish = h) {
  const start = [x, h, z],
    end = [r, finish, s],
    count = Math.ceil(Math.hypot(x - r, z - s) / 1.43);
  for (let i = 0; i < count; i++) {
    const k = i / count;
    b.box(
      x + (r - x) * k,
      h + 0.538 + (finish - h) * k,
      z + (s - z) * k,
      0.052,
      1.097,
      0.058,
      guard,
    );
  }
  for (const y of [0.139, 0.342, 0.535, 0.726, 0.916, 1.09]) {
    const a = [...start],
      d = [...end];
    a[1] += y;
    d[1] += y;
    b.tube(a, d, y === 1.09 ? 0.066 : 0.021, y === 1.09 ? timber : guard);
  }
}
export function solidRamp(b, f, material) {
  const cuts = f.landing
    ? [0, f.start, f.start + f.landing, f.run]
    : [0, f.run];
  for (let i = 1; i < cuts.length; i++) {
    const l = cuts[i - 1],
      r = cuts[i],
      a = f.surface(l),
      c = f.surface(r),
      w = f.width / 2;
    const p = [f.at(l, -w), f.at(l, w), f.at(r, w), f.at(r, -w)];
    b.face(
      p.map(([x, z], i) => [x, i < 2 ? a : c, z]),
      material,
      p,
    );
    const [x, z] = f.at((l + r) / 2, 0);
    b.box(
      x,
      (a + c) / 2 - 0.091,
      z,
      Math.hypot(r - l, c - a),
      0.167,
      f.width,
      buff,
      f.angle,
      0,
      Math.atan2(c - a, r - l),
    );
    for (const side of [w, -w]) rail(b, f.at(l, side), f.at(r, side), a, c);
  }
}
export function grade(b, l, r, n, s, first, last, material) {
  const p = rectangle(l, n, r, s);
  b.face(
    p.map(([x, z]) => [x, z === n ? first : last, z]),
    material,
    p,
    [0, 2, 1, 0, 3, 2],
  );
}
export function courtAccess(b) {
  // The concrete retaining cheek in the Bike Centre photo is below the
  // west window bank. One approach from Ring Road serves two elevations.
  b.floor(
    [
      [-51.691, -0.882],
      [-44.23, -0.882],
      [-44.23, 7.653],
      [-26.669, 7.653],
      [-26.669, 19.295],
      [-19.946, 19.295],
      [-19.946, 25.688],
      [-51.691, 25.688],
    ],
    flex,
    t.road,
  );
  grade(b, -51.691, -37.654, 25.688, 38.478, driveway(25.688), 0, t.road);
  grade(b, -44.803, -41.265, 25.688, 38.478, flex + 0.017, 0.02, t.path);
  b.floor(
    [
      [-44.804, 25.69],
      [-44.806, -0.849],
      [-44.232, -0.831],
      [-44.232, 7.623],
      [-42.419, 7.627],
      [-42.42, 21.83],
      [-38.913, 23.067],
      [-27.248, 21.826],
      [-19.942, 20.385],
      [-19.942, 23.174],
      [-26.4, 24.473],
      [-37.626, 25.432],
      [-41.111, 25.651],
    ],
    flex + 0.015,
    t.path,
  );
  staircase(b, fromCourt);
  b.floor(
    [
      [-39.019, -0.783],
      [-26.669, -0.783],
      [-26.669, 1.379],
      [-25.648, 1.379],
      [-25.648, 4.604],
      [-26.669, 4.604],
      [-26.669, 7.636],
      [-39.019, 7.636],
    ],
    0.035,
    t.path,
  );
  b.floor(rectangle(34.848, 18.829, 40.018, 21.776), 0.037, t.path);
  for (const [l, n, r, s] of [
    [-51.698, -0.955, -39.014, -0.836],
    [-39.06, 7.626, -26.651, 7.751],
    [-26.96, 7.716, -26.647, 9.984],
    [-51.753, -0.91, -51.658, 25.715],
    [-37.703, 25.653, -20, 25.777],
  ]) {
    b.box(
      (l + r) / 2,
      flex / 2 - 0.063,
      (n + s) / 2,
      r - l,
      -flex + 0.14,
      s - n,
      0xe2ddd2,
      0,
      0,
      0,
      t.stone,
    );
    b.box(
      (l + r) / 2,
      0.03,
      (n + s) / 2,
      r - l + 0.068,
      0.131,
      s - n + 0.083,
      buff,
    );
  }
  for (const u of [-51.688, -37.65]) {
    const v = u < -40 ? 1 : -1;
    const p = [
      [u, flex, 25.684],
      [u, 0, 38.484],
      [u, 0.266, 38.484],
      [u, 0.266, 25.684],
    ];
    b.face(
      p,
      t.stone,
      [
        [0, flex],
        [12.8, 0],
        [12.8, 0.266],
        [0, 0.266],
      ],
      v < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
    );
    b.box(u, 0.164, 32.076, 0.177, 0.242, 12.863, buff);
    railRun(b, [u, 25.65], [u, 38.499], 0.226);
  }
  for (const u of [-36.157, -34.674, -33.191, -31.708, -30.225]) {
    b.pole(u, flex + 0.365, 25.247, 0.114, 0.733, guard);
    b.pole(u, flex + 0.719, 25.247, 0.127, 0.132, 0xf8c541);
  }
  for (let i = 0; i < 7; i++) {
    const u = -27.537 - 1.377 * i;
    b.box(u, flex / 2, 25.594, 0.027, -flex, 0.056, 0x756b5c);
  }
  for (let i = 0; i < 5; i++) {
    const z = 9.289 + 2.765 * i;
    b.box(-50.24, flex + 0.013, z, 2.978, 0.014, 0.087, 0xf1eacb);
  }
  for (const u of [-41.061, -39.282])
    b.box(u, flex + 0.019, 14.636, 0.614, 0.02, 0.575, guard);
  b.sign(
    -20.136,
    flex + 2.007,
    23.986,
    0.476,
    0.518,
    -PI / 2,
    "BIKE",
    "#282827",
    "#fcda5c",
  );
  // Short step and parallel ramp inside 1502. The entrance grade continues
  // outside until it joins the sidewalk beside Ring Road.
  b.floor(rectangle(10.55, 19.528, 15.405, 25.96), flock, t.quartz);
  grade(b, 10.915, 15.435, 25.96, 30.196, entryY(25.96), 0, t.path);
  for (const u of [10.897, 15.45])
    b.box(u, -0.199, 28.085, 0.143, 0.752, 4.324, 0xa69883);
  staircase(b, foyerStair);
  solidRamp(b, foyerRamp, t.slateTile);
  for (const u of [10.456, 15.489]) {
    b.box(
      u,
      1.613,
      u < 12 ? 19.107 : 21.823,
      0.217,
      4.554,
      u < 12 ? 13.793 : 8.364,
      0x946552,
      0,
      0,
      0,
      t.brick,
    );
    b.box(u, 1.499, 23.925, 0.282, 4.213, 0.307, 0x776f62);
  }
  for (const u of [11.013, 14.687]) {
    b.box(u, 1.065, 21.798, 0.213, 3.32, 0.261, 0x664940);
  }
  // The outer transom belongs to the brick opening. The inner glass
  // ends at the lowered ceiling over the ramp beyond door 1502.
  b.box(12.862, 2.067, 21.78, 3.77, 0.082, 0.153, guard);
  b.wall([11.018, 21.78], [14.692, 21.78], 2.103, 1.269, t.insideGlass);
  b.box(12.862, 3.739, 21.78, 3.86, 0.754, 0.171, 0xe5e3da);
  b.box(
    12.841,
    flock + 0.009,
    23.861,
    3.593,
    0.012,
    3.561,
    0x414344,
    0,
    0,
    0,
    t.broadloom,
  );
  b.sign(12.827, 2.212, 21.628, 0.73, 0.224, PI, "EXIT", "#aa3021");
  for (const v of [17.815, 20.628, 24.256])
    b.pole(12.83, 3.778, v, 0.237, 0.048, 0xffffff, 0, 0, 0, t.lit);
}
function guards(b, walls, points, y, intervals) {
  const layer = floorWalls(walls.between(y - 0.461, y + 0.806), union);
  for (const [a, c] of intervals) {
    railRun(b, points[a], points[c], y);
    layer.add(points[a], points[c], 0.049, false);
    b.line(points[a], points[c], y - 0.191, 0.167, 0.382, buff);
  }
}
// In plan the balcony faces the sweep of the glass rather than the axis of
// the atrium. Its inner edge rakes back at the level-three lounge.
const arc = (radius, from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => {
    const r = ((to - i) * PI) / 32;
    return union.local(
      -27.03 + radius * Math.cos(r),
      -126.33 + radius * Math.sin(r),
    );
  });
const west = [
  [-19.192, -24.976],
  union.local(-61.92, -143.77),
  union.local(-63.06, -144.96),
  union.local(-54.52, -156.13),
  union.local(-50.53, -153.39),
  union.local(-39.99, -159.78),
];
const studyBay = [
  [15.718, -24.976],
  [15.718, -16.461],
  [10.357, -16.461],
  [10.357, -14.838],
  [-10.146, -14.838],
  [-10.146, -17.342],
  [-13.706, -17.342],
  [-13.706, -24.976],
];
export const secondDeck = [
  ...west,
  union.local(-26, -159.782),
  union.local(-26, -158.328),
  union.local(-18.448, -158.328),
  union.local(-18.448, -141.726),
  union.local(-27.029, -141.669),
  ...arc(16.741, 16, 48),
  union.local(-27.04, -106.48),
  [30.383, -24.976],
  ...studyBay,
];
export const thirdDeck = [
  ...west,
  union.local(-26.893, -159.685),
  union.local(-26.879, -183.424),
  union.local(-37.721, -193.778),
  union.local(-47.411, -196.663),
  union.local(-42.509, -201.887),
  union.local(-45.087, -204.318),
  union.local(-35.82, -214.091),
  union.local(-21.969, -201.023),
  union.local(-19.721, -175.791),
  union.local(-18.448, -141.746),
  union.local(-26.868, -141.638),
  ...arc(20.823, 25, 48),
  ...studyBay,
];
const core = [
  [-2.128, -31.93],
  [-2.128, -34.155],
  [-10.258, -34.155],
  [-10.258, -31.93],
];
const upperEye = [
  [-10.258, -31.93],
  [-10.258, -34.155],
  [-6.392, -37.598],
  [-3.847, -41.241],
  [-2.183, -42.426],
  [-0.462, -40.961],
  [0.929, -38.391],
  [1.612, -35.713],
  [-2.128, -34.155],
  [-2.128, -31.93],
];
export function marketplace(b, walls) {
  b.floor(groundPlate, mainLevel, t.slateTile, [
    eye,
    // Cut through the atrium tiles at the foot of the PAC ramp. The
    // flat surface would otherwise shimmer through the shallow incline.
    [
      [38.132, -28.78],
      [47.73, -28.78],
      [47.73, -26.97],
      [38.132, -26.97],
    ].map((q) => union.local(...courtPoint(...q))),
    [
      [10.55, 12.026],
      [12.542, 12.026],
      [12.542, 18.18],
      [15.392, 18.18],
      [15.392, 25.94],
      [10.55, 25.94],
    ],
  ]);
  const lino = t.quartz.clone();
  lino.normalScale.setScalar(0.093);
  lino.roughnessMap = null;
  lino.roughness = 0.283;
  lino.color.setRGB(1.16, 1.493, 1.213);
  lino.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
       diffuseColor.rgb=mix(vec3(.209,.234,.202),diffuseColor.rgb,.21);`,
    );
  };
  b.floor(westApproach, flex, lino);
  b.floor(secondDeck, balcony, t.broadloom, [upperEye]);
  const { end, start, v, ramp } = pacLink;
  const stations = [end - 0.202, ...ramp, start];
  for (let i = 1; i < stations.length; i++) {
    const l = stations[i - 1],
      r = stations[i];
    const p = [
      [l, v - 1.094],
      [l, v + 1.094],
      [r, v + 1.094],
      [r, v - 1.094],
    ];
    b.face(
      p.map(([x, z]) => [x, pacLevel(x), z]),
      t.slateTile,
      p,
    );
  }
  b.box(start, balcony - 0.009, v, 0.304, 0.023, 2.176, 0xb9b9af);
  // Red South at the far end is open through to the PAC landing.
  b.box(end - 0.031, 6.68, v, 0.085, 0.306, 1.799, 0x242222);
  b.sign(end + 0.019, 6.68, v, 1.776, 0.251, PI / 2, "PAC  •  RED SOUTH");
  b.floor(thirdDeck, lounge, t.broadloom, [core]);
  b.floor(
    [
      union.local(-21.969, -201.023),
      union.local(-19.721, -175.791),
      union.local(-18.448, -141.746),
      union.local(-17.732, -141.746),
      union.local(-18.342, -175.791),
      union.local(-20.839, -201.023),
    ],
    lounge,
    t.broadloom,
  );
  guards(b, walls, eye, mainLevel, [
    [0, 12],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 9],
    [9, 10],
    [10, 11],
  ]);
  // Keep the foot of 1520 open on its east side.
  for (const [a, d] of [
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
  ]) {
    b.line(eye[a], eye[d], mainLevel + 0.327, 0.063, 0.504, 0xb88e60);
    b.line(eye[a], eye[d], mainLevel + 0.093, 0.089, 0.064, 0x493831);
  }
  // White pharmacy banner hanging over the atrium.
  const a = Math.atan2(1.559, 2.089);
  b.box(-1.058, 0.553, -45.007, 2.561, 0.781, 0.048, 0xe7dfce, a);
  b.panel(-1.029, 0.559, -44.969, 2.472, 0.757, a, (g, w, h) => {
    g.fillStyle = "#eeeae6";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#14313e";
    g.font = "italic 41px Georgia";
    g.fillText("Student", 17, 64);
    g.fillText("Health", 17, 117);
    g.font = "bold 56px Arial";
    g.fillText("PHARMACY", 179, 109, w - 190);
  });
  guards(b, walls, upperEye, balcony, [
    [0, 9],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
  ]);
  guards(b, walls, core, lounge, [
    [0, 1],
    [1, 2],
    [3, 0],
  ]);
  for (const f of risers) staircase(b, f);
  // Full-height precast columns. Reserve both landings for through traffic.
  for (const [u, v, h, r] of [
    [-8.579, -30.447, 12.184, 0.534],
    [0.184, -30.434, 12.184, 0.553],
    [7.887, -30.448, 7.833, 0.519],
    [12.804, -30.419, 7.823, 0.443],
    [20.841, -30.321, 7.816, 0.479],
    [26.012, -30.381, 7.822, 0.471],
    [0.097, -46.42, 7.858, 0.572],
    [-5.725, -40.018, 12.118, 0.567],
    [-12.684, -36.665, 12.176, 0.611],
  ]) {
    const lo = u > 10 ? 0.055 : flex;
    b.pole(u, (lo + h) / 2, v, r, h - lo, 0xbcb5aa);
    walls.between(lo, h).add(union.point(u, v), union.point(u, v), r / 2);
  }
  // Lower-level soffits and upper floor slabs share the stair opening.
  const soffit = new T.MeshStandardMaterial({
    color: 0xe7e4dc,
    roughness: 0.898,
  });
  soffit.onBeforeCompile = acousticTile;
  for (const [loop, holes, y] of [
    [westApproach, [eye], mainLevel],
    [secondDeck, [upperEye], balcony],
    [thirdDeck, [core], lounge],
  ]) {
    b.floor(loop, y - 0.352, soffit, holes, true);
  }
  for (const [height, width] of [
    [mainLevel, 1.081],
    [balcony, 1.492],
    [lounge, 1.631],
  ]) {
    b.box(-6.189, height - 0.208, -31.914, 8.194, 0.403, 0.143, buff);
    if (height !== lounge) {
      b.box(-6.177, height + 3.157, -30.68, 7.972, 0.142, 0.646, buff);
      b.box(
        -6.179,
        height + 3.079,
        -30.68,
        width,
        0.037,
        0.132,
        0xffffff,
        0,
        0,
        0,
        t.lit,
      );
    }
  }
}
