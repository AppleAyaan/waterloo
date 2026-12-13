import * as T from "three";
import { PI, canvas, textures as t } from "./build";
import { pane } from "./door-joinery";
import { desk, partition, taskLight, studyChair } from "./student-room";
import { catalogue } from "./bookcase";
import { towerStudyDoors } from "./library-floor";

const ink = 0x292426,
  black = 0x363433;
function paint(color, roughness = 0.71) {
  return new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide });
}
const hood = paint(0x952722, 0.423);
const casework = paint(0x945b3d);
const ledge = paint(0x413737, 0.446);
const cap = paint(0xcdb361, 0.494);
const sweep = paint(0x503c37, 0.89);
const trim = paint(0x262827, 0.334);
const pts = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
function quad(b, p, q, low, high, m, uv = pts) {
  b.face(
    [
      [p[0], low, p[1]],
      [q[0], low, q[1]],
      [q[0], high, q[1]],
      [p[0], high, p[1]],
    ],
    m,
    uv,
  );
}
function top(b, p, q, l, r, y, m) {
  b.face(
    [p, q, r, l].map(([x, z]) => [x, y, z]),
    m,
    pts,
  );
}

// Four profiles traced along the bowed front of the Devitt room.
// The aluminium screen, the book return, the deeper counter ledge and
// the soffit turn at different points around the west entrance.
const front = [
  [57.034, 185.76],
  [57.205, 185.993],
  [57.518, 186.221],
  [57.91, 186.408],
  [58.355, 186.533],
  [58.841, 186.562],
  [59.343, 186.522],
  [59.846, 186.415],
  [60.318, 186.235],
  [60.766, 185.97],
  [61.148, 185.665],
  [61.437, 185.303],
  [61.634, 184.89],
  [61.721, 184.466],
];
const shelves = [
  [57.223, 186.298],
  [57.341, 186.549],
  [57.681, 186.702],
  [58.203, 186.852],
  [58.781, 186.917],
  [59.372, 186.865],
  [59.947, 186.722],
  [60.483, 186.504],
  [60.982, 186.202],
  [61.398, 185.854],
  [61.746, 185.416],
  [61.987, 184.937],
  [62.096, 184.466],
];
const ledgeEdge = [
  [56.954, 185.793],
  [57.137, 186.084],
  [57.453, 186.31],
  [57.851, 186.498],
  [58.337, 186.628],
  [58.853, 186.668],
  [59.36, 186.618],
  [59.878, 186.512],
  [60.357, 186.326],
  [60.82, 186.058],
  [61.219, 185.744],
  [61.532, 185.355],
  [61.732, 184.937],
  [61.826, 184.466],
];
const hoodEdge = [
  [56.573, 185.723],
  [56.795, 186.211],
  [57.155, 186.598],
  [57.681, 186.866],
  [58.271, 187.016],
  [58.876, 187.058],
  [59.449, 187.006],
  [59.981, 186.875],
  [60.546, 186.642],
  [61.089, 186.329],
  [61.535, 185.952],
  [61.864, 185.536],
  [62.103, 185.044],
  [62.243, 184.466],
];
function devittSign() {
  const map = canvas(768, 86, (g, w, h) => {
    g.fillStyle = "#4c4041";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f4e7ca";
    g.font = "50px Arial";
    g.textAlign = "center";
    g.fillText("James & Elise Devitt Study Room", w / 2, 57, w - 44);
  });
  return new T.MeshStandardMaterial({ map, roughness: 0.396 });
}

function devitt(b, h) {
  const sign = devittSign();
  // The step in the left return is open on the level-six public guide.
  partition(b, [57.034, 182.624], [57.034, 184.431], h);
  b.box(57.034, (h + 2.637) / 2, 185.101, 0.122, h - 2.637, 1.34, 0x952722);
  const inner = [[57.035, 182.705], [61.638, 182.705], ...front.toReversed()];
  b.floor(inner, 0.013, sweep);
  b.floor(inner, 2.626, paint(0xece9d9), [], true);
  taskLight(b, 60.019, 2.577, 184.13, 1.797);
  b.floor(hoodEdge, 2.664, hood);
  // One flat sheet per frame. Profile joins share an edge, without
  // overlapping caps at the bends.
  for (let i = 0; i < front.length; i++) {
    const p = front[i],
      q = front[i + 1];
    b.box(p[0], 1.832, p[1], 0.082, 1.609, 0.082, ink);
    if (!q) continue;
    b.walls.add(p, q, 0.077);
    const width = Math.hypot(q[0] - p[0], q[1] - p[1]);
    pane(
      b,
      (p[0] + q[0]) / 2,
      1.824,
      (p[1] + q[1]) / 2,
      width,
      1.615,
      t.insideGlass,
      0xffffff,
      Math.atan2(p[1] - q[1], q[0] - p[0]),
    );
    quad(b, p, q, 0.012, 1.016, casework);
    quad(b, p, q, 2.585, 2.667, trim);
    top(b, p, q, ledgeEdge[i], ledgeEdge[i + 1], 1.063, ledge);
    quad(b, ledgeEdge[i], ledgeEdge[i + 1], 1.005, 1.064, ledge);
    const l = hoodEdge[i],
      r = hoodEdge[i + 1];
    top(b, p, q, l, r, 2.637, hood);
    quad(b, l, r, 2.637, h, hood);
    if (i >= 3 && i < 7) {
      const a = (i - 3) / 4,
        c = a + 0.25;
      quad(b, [l[0], l[1] + 0.009], [r[0], r[1] + 0.009], 2.648, 2.862, sign, [
        [a, 0],
        [c, 0],
        [c, 1],
        [a, 1],
      ]);
    }
  }
  // The wall behind the desk carries a whiteboard and a roll-up screen.
  board(b, 59.951, 182.624, 2.887);
  b.box(59.943, 2.449, 182.791, 3.02, 0.114, 0.135, black);
  b.box(59.943, 2.389, 182.83, 2.941, 0.031, 0.059, 0xecdfc8);
  const clock = canvas(112, 112, (g) => {
    g.fillStyle = "#ecebdc";
    g.fillRect(0, 0, 112, 112);
    g.translate(56, 56);
    g.fillStyle = "#2d2428";
    for (let j = 0; j < 12; j++) {
      g.fillRect(-1, -50, 2, 8);
      g.rotate(PI / 6);
    }
    g.rotate(0.875);
    g.fillRect(-2, -36, 4, 38);
    g.rotate(-1.76);
    g.fillRect(-2, -28, 4, 30);
  });
  b.pole(59.867, 2.174, 182.74, 0.306, 0.088, ink, 0, PI / 2);
  b.pole(
    59.867,
    2.174,
    182.79,
    0.267,
    0.027,
    0xffffff,
    0,
    PI / 2,
    0,
    new T.MeshBasicMaterial({ map: clock }),
  );
  for (const [x, z] of [
    [57.326, 186.446],
    [58.512, 186.773],
    [59.799, 186.661],
    [60.936, 186.116],
    [61.713, 185.173],
  ]) {
    b.pole(x, 2.627, z, 0.165, 0.032, black);
    b.pole(x, 2.609, z, 0.128, 0.01, 0xfffaeb, 0, 0, 0, t.lit);
  }
  desk(b, 60.038, 183.96, 2.374, 0, 3, 0xd2b285);
  let offset = 0;
  for (let i = 1; i < shelves.length; i++) {
    const p = shelves[i - 1],
      q = shelves[i];
    const u = front[i],
      v = front[i + 1];
    const end = offset + Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.751;
    b.walls.add(p, q, 0.039, false);
    top(b, p, q, u, v, 0.832, cap);
    quad(b, p, q, 0.001, 0.11, ledge);
    quad(b, p, q, 0.092, 0.813, casework);
    for (const [y, m] of [
      [0.106, 0.25],
      [0.455, 0.501],
    ]) {
      quad(
        b,
        [p[0] + 0.005, p[1] + 0.009],
        [q[0] + 0.005, q[1] + 0.009],
        y,
        y + 0.311,
        catalogue(),
        [
          [offset, m],
          [end, m],
          [end, m + 0.246],
          [offset, m + 0.246],
        ],
      );
    }
    quad(b, p, q, 0.795, 0.833, cap);
    offset = end;
  }
  quad(b, shelves[0], front[1], 0.007, 0.831, casework);
  quad(b, front.at(-1), shelves.at(-1), 0.007, 0.831, casework);
  b.pole(56.911, 0.356, 186.571, 0.376, 0.691, 0x403733);
  b.pole(56.911, 0.743, 186.571, 0.389, 0.101, 0x504641);
  b.pole(56.911, 0.791, 186.571, 0.288, 0.014, 0x292322);
  // Three seats at a bowed computer counter. This side of the hall changes
  // between floors 6 and 7.
  const stand = [
    [61.97, 186.547],
    [62.278, 186.248],
    [62.759, 185.946],
    [63.351, 185.743],
    [64.024, 185.656],
    [64.853, 185.694],
  ];
  const back = [
    [61.979, 187.064],
    [62.562, 187.008],
    [63.174, 186.662],
    [63.73, 186.361],
    [64.278, 186.269],
    [64.682, 186.176],
  ];
  for (let i = 1; i < stand.length; i++) {
    const p = stand[i - 1],
      q = stand[i],
      l = back[i - 1],
      r = back[i];
    top(b, p, q, l, r, 0.79, cap);
    quad(b, p, q, 0.734, 0.79, cap);
    quad(b, l, r, 0.734, 0.79, cap);
    if (i % 2) b.box(p[0], 0.377, p[1] + 0.212, 0.087, 0.731, 0.332, black);
    b.walls.add(p, q, 0.388, false);
  }
  for (const [x, z, a] of [
    [62.361, 185.749, -0.66],
    [63.426, 185.199, -0.278],
    [64.467, 185.104, 0],
  ])
    studyChair(b, x, z, a, 0x485556);
}
function board(b, x, z, w) {
  b.box(x, 1.514, z + 0.105, w, 0.958, 0.048, 0xa4a19c);
  b.box(x, 1.527, z + 0.133, w - 0.048, 0.907, 0.018, 0xf1f0ed);
  b.box(x, 1.067, z + 0.16, w - 0.046, 0.024, 0.111, 0x666664);
}

function bay(b, d, h) {
  const post = d.width / 2;
  const nx = Math.sin(d.angle),
    nz = Math.cos(d.angle);
  const dark = 0x443f3b;
  b.box(d.x, (h + 2.18) / 2, d.z, d.width, h - 2.18, 0.146, 0xedece3, d.angle);
  b.box(d.x, 2.431, d.z, 0.35, 0.262, 0.176, dark, d.angle);
  b.sign(
    d.x + nx * 0.095,
    2.431,
    d.z + nz * 0.095,
    0.342,
    0.254,
    d.angle,
    d.name,
    "#55436b",
  );
  return [d.x - post, d.x + post];
}

export function upperStudies(b, n, h) {
  if (n === 6) {
    devitt(b, h);
    return;
  }
  const wall = (x, z, u, v) => partition(b, [x, z], [u, v], h);
  const [a, c] = towerStudyDoors.filter((d) => d.storey === n);
  const [left, right] = bay(b, a, h);
  wall(57.034, 182.624, 57.034, a.z);
  wall(57.034, a.z, left, a.z);
  if (n === 10) {
    wall(right, a.z, 58.451, a.z);
    wall(58.451, a.z, 58.451, 185.703);
    wall(58.451, 185.703, 61.721, 185.703);
    wall(61.721, 184.466, 61.721, 185.703);
    wall(65.676, 184.466, 65.676, 186.776);
    bay(b, c, h);
    wall(c.x, 185.703, c.x, c.z - c.width / 2);
    wall(c.x, c.z + c.width / 2, c.x, 186.776);
    wall(c.x, 186.776, 65.676, 186.776);
    desk(b, 60.324, 183.937, 1.912, 0, 2, 0xcdb394);
    desk(b, 64.183, 185.664, 2.423, 0, 3, 0xcdb394);
    board(b, 64.037, 184.466, 2.354);
    taskLight(b, 64.148, h - 0.081, 185.643, 1.699);
  } else {
    wall(right, a.z, 61.721, a.z);
    wall(61.721, 184.466, 61.721, a.z);
    desk(b, 60.234, 183.725, 1.866, 0, 2, 0xcdb394);
  }
  taskLight(b, 60.271, h - 0.081, 183.747, 1.699);
  board(b, 60.154, 182.624, 2.187);
}
