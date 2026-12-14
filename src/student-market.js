import { atriumCut } from "./student-foyer-floor.js";
import {
  northEdge,
  nestDeck,
  studyDeck,
  nestLevel,
  studyLevel,
} from "./student-north-floor.js";
import { stairOpening } from "./student-switchback.js";
import { lowerGlass, higherGlass } from "./student-arcs.js";
import { stairTower } from "./student-tower.js";
import { courtPoint } from "./pac.js";
import * as T from "three";
import { acousticTile } from "./acoustic";
import { PI, textures as t } from "./build";
import { rail, staircase } from "./staircase";
import { pouredFloor } from "./student-lower-room.js";
import { mezzanineVoid as upperEye, meetingWells } from "./student-atrium.js";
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
  marketStairs,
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
    if (y === 1.09) b.tube(a, d, 0.066, timber);
    else {
      // Slim rectangular strakes under a round maple cap. The cut ends
      // are housed inside the posts at each change of pitch.
      const dx = r - x,
        dz = s - z,
        dh = finish - h;
      b.box(
        (x + r) / 2,
        (a[1] + d[1]) / 2,
        (z + s) / 2,
        Math.hypot(dx, dz, dh),
        0.022,
        0.017,
        guard,
        -Math.atan2(dz, dx),
        0,
        Math.atan2(dh, Math.hypot(dx, dz)),
      );
    }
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
    b.line(points[a], points[c], y - 0.195, 0.167, 0.382, buff);
  }
}
// The PAC bridge meets the short face north of 2508. Keep the stair
// return in both slabs so the upper landings are inside the brick tower.
const west = [
  [-22.863, -24.976],
  [-22.863, -31.321],
  [-19.153, -31.321],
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
  [-15.671, -17.342],
  [-15.671, -24.976],
];
export const secondDeck = [
  ...west,
  union.local(-26, -159.782),
  union.local(-26, -158.328),
  union.local(-18.448, -158.328),
  union.local(-18.448, -141.726),
  union.local(-27.029, -141.669),
  ...lowerGlass.slice().reverse(),
  union.local(-27.04, -106.48),
  [30.383, -24.976],
  ...studyBay,
];
const roomSide = [
  union.local(-26.887, -148.565),
  ...higherGlass.slice().reverse(),
  [5.028, -24.976],
  ...studyBay,
];
const unionThird = [...west, union.local(...northEdge[0]), ...roomSide];
export const thirdDeck = [
  ...west,
  ...northEdge.map((p) => union.local(...p)),
  ...roomSide,
];
// Cast stair and grey enamel rails in the Lower Atrium. Each flight
// terminates at the true nosing of the next landing. The lower corner
// steps can be approached from the newspaper office or the atrium.
function marketFlight(b, f) {
  const stone = 0xaaa9a3,
    treads = 0x727576,
    strip = 0xd7d6c7;
  const { edge, back, turn, inner, near, start, stations, rise } = f;
  if (f.wrap) {
    const depth = (edge - turn) / 3;
    const length = (inner - near) / 3;
    for (let i = 0; i < 3; i++) {
      const u = edge - i * depth,
        v = near + i * length;
      const h = f.base + (i + 1) * rise;
      b.box(
        (u + start) * 0.5,
        h - rise / 2,
        (v + back) * 0.5,
        u - start,
        rise,
        back - v,
        stone,
      );
      b.box(
        (u + start) * 0.5,
        h - 0.009,
        (v + back) * 0.5,
        u - start + 0.009,
        0.021,
        back - v + 0.009,
        treads,
      );
      b.box(u - 0.021, h + 0.003, (v + back) / 2, 0.04, 0.006, back - v, strip);
      b.box(
        (u + start - 0.043) / 2,
        h + 0.003,
        v + 0.021,
        u - start - 0.043,
        0.006,
        0.04,
        strip,
      );
    }
    railRun(b, [start, near], [start, inner], f.base, f.base + 3 * rise);
    const y = f.base + 1.071;
    b.tube([edge + 0.256, y, back - 0.09], [edge, y, back - 0.09], 0.04, guard);
    b.tube(
      [edge, y, back - 0.09],
      [turn, y + 3 * rise, back - 0.09],
      0.04,
      guard,
    );
  } else railRun(b, [turn, back], [turn, inner], f.base);
  const v = (back + inner) / 2,
    width = back - inner;
  for (let i = 0; i < stations.length - 1; i++) {
    const [u, y, n] = stations[i],
      [to, h] = stations[i + 1];
    const l = u - to;
    // The corner landing is already the upper face of the third tread.
    if (i || !f.wrap) {
      b.box(
        (u + to) / 2,
        (y + h) / 2 - 0.115,
        v,
        Math.hypot(l, h - y),
        0.209,
        width - 0.013,
        stone,
        0,
        0,
        -Math.atan2(h - y, l),
      );
      if (n) {
        const tread = l / n;
        for (let j = 0; j < n; ++j) {
          const x = u - (j + 0.5) * tread,
            at = y + (j + 1) * rise;
          b.box(
            x,
            at - rise * 0.5 - 0.037,
            v,
            tread,
            rise + 0.074,
            width,
            stone,
          );
          b.box(
            x + 0.001,
            at - 0.006,
            v,
            tread + 0.004,
            0.016,
            width + 0.002,
            treads,
          );
          b.box(
            x + tread / 2 - 0.021,
            at + 0.004,
            v,
            0.043,
            0.005,
            width,
            strip,
          );
        }
      } else {
        b.box((u + to) / 2, y - 0.011, v, l, 0.024, width, treads);
      }
    }
    for (const z of i === 0 ? (f.wrap ? [back] : [inner]) : [back, inner])
      railRun(b, [u, z], [to, z], y, h);
  }
}
function balconyRail(b, walls, loop, y, start, end) {
  const join = loop.length - 1;
  guards(
    b,
    walls,
    loop,
    y,
    Array.from({ length: join - 1 }, (_, i) => [i + 1, i + 2]),
  );
  // Access to the next flight is through the short gap in the straight
  // section on the Great Hall side. There is no rail across the stair exit.
  const z = loop[0][1];
  guards(b, walls, [loop[0], [start, z], [end, z], loop[join]], y, [
    [0, 1],
    [2, 3],
  ]);
}
export function marketplace(b, walls) {
  b.floor(groundPlate, mainLevel, t.slateTile, [
    eye,
    atriumCut.map((q) => union.local(...q)),
    // Cut through the atrium tiles at the foot of the PAC ramp. The
    // flat surface would otherwise shimmer through the shallow incline.
    [
      [44.881, -31.041],
      [52.732, -31.041],
      [52.732, -29.636],
      [44.881, -29.636],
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
  b.floor(westApproach, flex, pouredFloor());
  b.floor(secondDeck, balcony, t.broadloom, [
    upperEye,
    stairOpening,
    ...meetingWells,
  ]);
  const { end, start, v, profile } = pacLink;
  for (let i = 1; i < profile.length; i++) {
    const l = profile[i - 1][0],
      r = profile[i][0];
    const p = [
      [l, v - 1.082],
      [l, v + 1.082],
      [r, v + 1.082],
      [r, v - 1.082],
    ];
    b.face(
      p.map(([x, z]) => [x, pacLevel(x), z]),
      t.slateTile,
      p,
    );
  }
  b.box(start, balcony - 0.009, v, 0.304, 0.023, 2.176, 0xb9b9af);
  // A shallow reveal covers the joint where the two envelopes meet.
  // There is no door or collision edge across the bottom of the ramp.
  const head = pacLevel(end) + 2.508;
  b.box(end + 0.152, head, v, 0.085, 0.291, 1.983, 0x242222);
  b.sign(end + 0.199, head, v, 1.911, 0.245, PI / 2, "PAC  •  RED SOUTH");
  b.sign(end + 0.105, head, v, 1.911, 0.245, -PI / 2, "SLC  •  2509");
  b.box(end, pacLevel(end) - 0.006, v, 0.215, 0.022, 2.103, 0xb8b5ae);
  // Below the bridge, 1809 leads through a separate glazed lobby (1518).
  // The concrete walk rises just enough to take up the threshold.
  const apron = [
    [-33.196, -34.717],
    [-33.196, -31.619],
    [-20.18, -31.619],
    [-20.18, -34.717],
  ];
  b.face(
    apron.map(([x, z], i) => [x, i < 2 ? 0.024 : mainLevel, z]),
    t.path,
    apron,
  );
  for (const edge of [-34.712, -31.349]) {
    if (edge < v) {
      b.box(-18.823, 1.705, edge, 2.707, 3.313, 0.117, 0xe3e0d7);
      for (const y of [0.136, 2.905])
        b.box(-18.823, y, edge, 2.701, 0.121, 0.146, 0x626465);
    }
    const jamb = v + Math.sign(edge - v) * 1.013;
    const mid = (edge + jamb) / 2;
    const span = Math.abs(edge - jamb);
    b.wall([-17.462, edge], [-17.462, jamb], 0.159, 2.462, t.insideGlass);
    for (const y of [0.145, 1.034, 2.292])
      b.box(-17.462, y, mid, 0.134, 0.069, span, 0xa69f91);
  }
  b.box(-17.462, 2.958, -33.029, 0.147, 0.645, 3.387, buff);
  b.box(-18.799, 3.275, -33.03, 2.712, 0.167, 3.402, buff);
  b.box(-18.817, 3.182, v, 1.437, 0.026, 0.213, 0xfff9e9);
  b.sign(-20.295, 3.138, v, 1.851, 0.243, -PI / 2, "SLC  •  1809");
  b.sign(-17.543, 2.827, v, 1.856, 0.213, -PI / 2, "1518  •  Marketplace");

  b.floor(unionThird, lounge, t.broadloom, [stairOpening]);
  for (const [plate, height] of [
    [nestDeck, nestLevel],
    [studyDeck, studyLevel],
  ]) {
    const points = plate.map((p) => union.local(...p));
    b.floor(points, height, t.broadloom);
    b.floor(points, height - 0.351, t.path, [], true);
  }
  balconyRail(b, walls, eye, mainLevel, -2.919, -1.157);
  // 1520 stops at 02. Leave the landing side open, with a continuous
  // guard on the long edge facing the Great Hall.
  guards(
    b,
    walls,
    upperEye,
    balcony,
    Array.from({ length: upperEye.length - 1 }, (_, i) => [
      i + 1,
      (i + 2) % upperEye.length,
    ]),
  );
  for (const i of [1, 2, 3, 4, 5, 6]) {
    b.line(eye[i], eye[i + 1], mainLevel + 0.347, 0.067, 0.542, 0xc19a68);
    b.line(eye[i], eye[i + 1], mainLevel + 0.093, 0.083, 0.061, 0x493831);
  }
  // The banner follows the rail above the pharmacy's angled storefront.
  const a = Math.atan2(1.512, 1.186);
  b.box(-3.594, 0.553, -45.287, 2.412, 0.781, 0.036, 0xe7dfce, a);
  b.panel(-3.569, 0.553, -45.268, 2.376, 0.756, a, (g, w, h) => {
    g.fillStyle = "#eeeae6";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#14313e";
    g.font = "italic 41px Georgia";
    g.fillText("Student", 17, 64);
    g.fillText("Health", 17, 117);
    g.font = "bold 56px Arial";
    g.fillText("PHARMACY", 179, 109, w - 190);
  });
  for (const f of marketStairs) marketFlight(b, f);
  stairTower(b, walls);
  for (const loop of meetingWells) {
    guards(b, walls, loop, balcony, [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ]);
    // The adjacent hall is double-height. Cap the open passage on both
    // ends, with a single interior light over the handrail at the gallery.
    const [[left, front], [right], [, rear]] = loop;
    const mid = (left + right) / 2;
    b.box(mid, 3.853, front, right - left, 0.593, 0.143, 0x968975);
    b.box(mid, 3.872, rear, right - left, 0.563, 0.147, 0xb6a890);
    b.box(
      mid,
      7.963,
      (front + rear) / 2,
      right - left,
      0.113,
      rear - front,
      0xebe7dd,
    );
    for (const u of [left + 0.497, right - 0.497])
      b.pole(
        u,
        7.895,
        (front + rear) / 2,
        0.248,
        0.034,
        0xffffff,
        0,
        0,
        0,
        t.lit,
      );
  }
  // Full-height precast columns. Reserve both landings for through traffic.
  for (const [u, v, h, r] of [
    [-8.896, -29.874, 8.119, 0.531],
    [-0.724, -29.874, 12.184, 0.583],
    [7.457, -29.874, 7.833, 0.554],
    [12.533, -31.024, 7.823, 0.552],
    [21.147, -30.667, 7.816, 0.612],
    [26.012, -30.381, 7.822, 0.471],
    [-1.307, -47.662, 7.858, 0.61],
    [-6.575, -40.784, 12.118, 0.619],
    [-10.618, -34.97, 12.176, 0.612],
    [-4.38, -34.97, 12.176, 0.623],
    [5.122, -35.238, 7.818, 0.62],
    [11.664, -41.245, 3.933, 0.599],
  ]) {
    const lo = u > 15 ? 0.055 : flex;
    b.pole(u, (lo + h) / 2, v, r, h - lo, 0xbcb5aa);
    walls.between(lo, h).add(union.point(u, v), union.point(u, v), r / 2);
  }
  // Lower-level soffits and upper floor slabs share the stair opening.
  const soffit = new T.MeshStandardMaterial({
    color: 0xe7e4dc,
    roughness: 0.898,
  });
  soffit.onBeforeCompile = acousticTile;
  // One continuous ceiling on the high side of 3812. A second grid
  // at this grade would show through at the study-room corridor turn.
  b.floor(
    studyDeck.map((p) => union.local(...p)),
    studyLevel + 2.368,
    soffit,
    [],
    true,
  );
  for (const [loop, holes, y] of [
    [westApproach, [eye], mainLevel],
    [secondDeck, [upperEye, stairOpening, ...meetingWells], balcony],
    [unionThird, [stairOpening], lounge],
  ]) {
    b.floor(loop, y - 0.352, soffit, holes, true);
  }
  for (const [height, width] of [
    [mainLevel, 1.081],
    [balcony, 1.492],
  ]) {
    b.box(-1.362, height - 0.225, -32.327, 17.693, 0.422, 0.137, buff);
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
