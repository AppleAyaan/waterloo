import * as T from "three";
import { Build, PI, textures as t } from "./build";
import { staircase } from "./staircase";
import { axes } from "./plan";
import {
  union,
  balcony,
  upperNorth,
  wingSteps,
  wingRamp,
  rim,
  lounge,
  mainLevel,
} from "./student-floor";
import { climbing } from "./student-climbing";
import { solidRamp } from "./student-market";
import {
  frame,
  oak,
  chalk,
  white,
  partition,
  closedBay,
  taskLight,
  desk,
  armchair,
  card,
} from "./student-room";

const side = PI / 2;
const steel = 0xacaaa6;
// The rim sweeps up behind the sitter. Each station defines the outside,
// the eased edge and the shallow inner face of one continuous moulding.
function chairShell() {
  const positions = [],
    indices = [],
    n = 24;
  for (let i = 0; i < n; i++) {
    const angle = (2 * PI * i) / n;
    const s = Math.sin(angle),
      c = Math.cos(angle);
    const back = (1 - c) * 0.5;
    const rise = 0.849 * back ** 2.58;
    const width = 0.469 - 0.061 * back;
    const sections = [
      [0.164, 0.262, 0.143],
      [0.305, 0.294, 0.283],
      [width * 0.92, 0.367 + rise * 0.161, 0.358],
      [width, 0.431 + rise * 0.633, 0.436],
      [width * 0.967, 0.473 + rise, 0.458],
      [width * 0.916, 0.492 + rise, 0.427],
      [width * 0.854, 0.441 + rise * 0.865, 0.372],
      [0.264, 0.363, 0.256],
      [0.083, 0.343, 0.083],
    ];
    const count = sections.length;
    for (let j = 0; j < count; j++) {
      const [w, y, d] = sections[j];
      positions.push(w * s, y, d * c);
      if (j === 0) continue;
      const a = i * count + j - 1,
        b = ((i + 1) % n) * count + j - 1;
      indices.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const shell = chairShell();
const footPad = new T.LatheGeometry(
  [
    [0.01, -0.072],
    [0.325, -0.072],
    [0.361, -0.056],
    [0.369, -0.031],
    [0.369, 0.039],
    [0.354, 0.066],
    [0.339, 0.074],
    [0, 0.075],
  ].map(([x, y]) => new T.Vector2(x, y)),
  24,
);
const oval = new T.SphereGeometry(0.5, 18, 10);
// Moulded bucket chairs on short angled legs. A shallow pad follows the
// rake of the shell. The lower cushion and matching footrest sit horizontal.
function pod(b, x, z, angle, color, stool = false) {
  const { point } = axes(x, z, angle);
  const [u, v] = point(0, -0.018);
  b.shape(shell, u, 0, v, 1, 1, 1, 0xedece4, angle);
  const [X, Z] = point(0, -0.265);
  b.shape(oval, X, 0.824, Z, 0.545, 0.126, 0.888, color, angle, 1.283);
  const [X0, Z0] = point(0, 0.081);
  b.shape(oval, X0, 0.421, Z0, 0.768, 0.116, 0.719, color, angle, -0.082);
  b.pole(x, 0.297, z, 0.372, 0.156, white);
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const [a, d] = point(s * 0.157, k * 0.192);
      const [p, q] = point(s * 0.243, k * 0.286);
      b.tube([a, 0.326, d], [p, 0.027, q], 0.059, chalk);
    }
  b.walls.add([x, z], [x, z], 0.434, false);
  b.contact(x, z, 1.712, 1.652, 0.017, angle);
  if (stool) {
    const [a, d] = point(0, 1.228);
    b.shape(footPad, a, 0.372, d, 1, 1, 1, stool);
    b.pole(a, 0.279, d, 0.677, 0.041, chalk);
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const [l, r] = point(s * 0.185, 1.228 + k * 0.185);
        b.tube(
          [l, 0.279, r],
          [l + s * 0.064, 0.015, r + k * 0.064],
          0.048,
          chalk,
        );
      }
    b.contact(a, d, 1.292, 1.292, 0.018);
    b.walls.add([a, d], [a, d], 0.367, false);
  }
}
function loop(width, depth, radius, inset) {
  const p = new T.Path(),
    a = width / 2 - inset,
    d = depth / 2 - inset,
    r = radius - inset;
  p.moveTo(r - a, -d);
  p.lineTo(a - r, -d);
  p.absarc(a - r, r - d, r, -side, 0);
  p.lineTo(a, d - r);
  p.absarc(a - r, d - r, r, 0, side);
  p.lineTo(r - a, d);
  p.absarc(r - a, d - r, r, side, PI);
  p.lineTo(-a, r - d);
  p.absarc(r - a, r - d, r, PI, 3 * side);
  return p;
}
function lightBand(inset) {
  const shape = new T.Shape(loop(2.081, 1.794, 0.431, inset).getPoints(6));
  shape.holes.push(loop(2.081, 1.794, 0.431, inset + 0.061));
  const g = new T.ExtrudeGeometry(shape, {
    depth: 1,
    curveSegments: 6,
    bevelEnabled: false,
  });
  g.translate(0, 0, -0.5);
  g.rotateX(-side);
  return g;
}
const ring = lightBand(0);
function fixture(b, u, v, a, red = false) {
  const y = red ? 2.784 : 3.055;
  b.shape(ring, u, y, v, 1, 0.106, 1, red ? 0xa5382e : 0x714d40, a);
  b.shape(ring, u, y - 0.063, v, 1, 0.024, 1, white, a, 0, 0, t.lit);
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const [x, z] = axes(u, v, a).point(s * 0.776, d * 0.802);
      b.pole(x, (3.757 + y) / 2, z, 0.011, 3.757 - y, steel);
    }
}
function alongArc(index, r) {
  const a = (PI * index) / 32,
    x = -27.03 + r * Math.cos(a),
    z = -126.33 + r * Math.sin(a);
  return [
    ...union.local(x, z),
    Math.atan2(-Math.cos(a), -Math.sin(a)) - union.angle,
  ];
}
function sharedStudy(b) {
  // Study rooms extend above the paired event rooms. Preserve access from
  // both ends of the second-floor gallery, including the inlet by 1520.
  partition(b, [-10.173, -23.114], [4.98, -23.114], 3.619, 0xa79b85);
  partition(b, [7.498, -23.114], [13.981, -23.114], 3.619, 0xb69c78);
  partition(b, [-10.18, -17.382], [-10.18, -23.224], 3.473, 0xac9a85);
  for (const u of [-8.011, -4.829, -1.647, 1.535, 4.717, 7.899, 11.081]) {
    b.box(u, 1.459, -23.19, 0.076, 2.917, 0.156, frame);
    if (u < 4.7)
      b.box(u + 1.576, 1.506, -23.231, 3.039, 2.513, 0.046, 0x556269);
    taskLight(b, u, 3.117, -20.145, 2.31);
  }
  for (const u of [-7.731, -3.094, 1.542, 10.986]) desk(b, u, -19.721, 2.77);
  b.sign(6.245, 2.838, -23.242, 2.673, 0.319, PI, "STUDY ROOMS");
  b.box(1, 3.256, -19.836, 22.103, 0.219, 7.076, chalk);
}
export function upperLevel(b, world) {
  sharedStudy(b);
  for (const [u, v, a] of [
    [-14.131, -42.938, side],
    [-11.218, -50.911, 0.734],
    [-10.737, -57.483, 0.428],
    [-4.966, -52.521, 0],
    [-1.675, -48.277, 1.57],
    [5.214, -31.635, 0.367],
    [10.428, -28.113, 0.091],
    [18.224, -27.215, 0],
    [22.236, -27.209, 0],
    [26.248, -27.203, 0],
  ]) {
    desk(b, u, v, 2.736, a, 3, 0xcfc9bc);
  }
  // The tower elevator is being replaced. Its lobby lies west of
  // 1520 and provides a direct sightline towards the bridge.
  partition(b, [-14.032, -25.036], [-14.032, -30.768], 3.459, 0x9a6b49);
  partition(b, [-14.032, -33.232], [-14.032, -35.087], 3.459, 0x9a6b49);
  partition(b, [-19.069, -30.768], [-14.032, -30.768], 3.459, 0xdcd7ca);
  partition(b, [-19.069, -33.232], [-14.032, -33.232], 3.459, 0xdcd7ca);
  b.box(-14.032, 3.051, -32, 0.146, 0.816, 2.464, 0x9a6b49);
  b.sign(-13.887, 2.893, -32, 2.281, 0.254, side, "PAC  •  RED SOUTH");
  b.sign(-14.128, 2.893, -32, 2.281, 0.254, -side, "SLC  •  SECOND FLOOR");
  taskLight(b, -16.548, 3.292, -32, 1.826);
  partition(b, [-14.032, -35.087], [-19.023, -35.087], 3.482, 0xab805b);
  closedBay(b, -14.028, -28.576, 1.589, side, "", 0xa8a9a6);
  b.sign(-13.887, 2.551, -28.572, 2.51, 0.25, side, "ELEVATOR");
  b.sign(-13.884, 2.548, -34.148, 1.631, 0.238, side, "MC BRIDGE  →");
  for (const v of [-28.433, -31.367, -34.587])
    taskLight(b, -12.198, 3.292, v, 1.826);
  for (const v of [-26.993, -29.248]) {
    for (const u of [-6.411, 0.141, 6.693, 13.245, 19.797, 26.349])
      taskLight(b, u, 3.177, v, 2.083);
  }
  for (const i of [
    34.81, 36.369, 37.928, 39.487, 41.046, 42.605, 44.164, 45.723, 47.282,
  ]) {
    const [u, v, a] = alongArc(i, 18.623);
    taskLight(b, u, 3.301, v, 1.919, a);
  }
  const [x, z] = union.point(14.481, -27.731);
  world.actions.push({
    building: "SLC",
    x,
    z,
    y: balcony,
    name: "Study above Brubakers",
  });
}
function corridor(b, world) {
  // The third floor turns north at the window overlooking the green roof.
  // Furnish the addition in campus coordinates so its glazed edge follows
  // the bend in the eastern facade rather than the original grid.
  const lo = world.walls.between(7.382, 11.136);
  const n = new Build(Infinity);
  n.walls = lo;
  const west = [
    [-26.854, -159.673],
    [-26.854, -183.424],
    [-37.721, -193.778],
    [-47.411, -196.663],
    [-42.509, -201.887],
    [-45.087, -204.318],
    [-35.82, -214.091],
    [-21.969, -201.023],
  ];
  for (let i = 0; i < west.length - 1; i++)
    partition(n, west[i], west[i + 1], 4.058, chalk);
  // The two sides of this corner overlook the green roof and MC link.
  // Preserve a clear lane behind the pods, with the footrests at the glass.
  for (const [x, z] of [
    [-20.179, -142.562],
    [-18.779, -150.666],
  ])
    lo.add([x, z], [x, z], 0.244);
  for (const x of [-25.764, -24.39, -23.016, -21.642])
    pod(n, x, -143.984, -0.059, 0xb9bcb2, 0xbd2d25);
  for (const z of [-145.371, -146.774, -148.177, -149.58])
    pod(n, -20.133, z, side + 0.018, 0xb9bcb2, 0xbd2d25);
  const pattern = [
    "ggbbbbbggggbbb",
    "bbgggbbggyygbb",
    "bbggggbbgggggb",
    "gggbbbbbggbbgg",
    "gyyggbbbbbbggg",
    "gggggbbbgggggg",
    "gbbbbggggbbbyy",
    "bbbgggbgggbbgg",
    "gbggbbbgggbbbg",
    "ggggbbggbbbbgg",
    "gyybggggbbgggg",
    "gggbbbggggbbbg",
    "bgggbbbyygggbb",
    "bbgbbgggggbbbb",
    "bggbbgggbbbggg",
  ];
  const carpet = {};
  for (const [shade, r, g, b] of [
    ["b", 0.092, 0.113, 0.112],
    ["y", 3.16, 1.895, 0.17],
    ["g", 1.046, 1.142, 1.107],
  ]) {
    const tile = t.broadloom.clone();
    tile.color.setRGB(r, g, b);
    carpet[shade] = tile;
  }
  for (let row = 0; row < pattern.length; row++) {
    const bands = pattern[row].match(/(.)\1*/g);
    let left = -26.76;
    const z = -141.777 - row * 0.609;
    for (const band of bands) {
      const right = left + band.length * 0.609;
      n.floor(
        [
          [left, z],
          [right, z],
          [right, z - 0.609],
          [left, z - 0.609],
        ],
        0.007,
        carpet[band[0]],
      );
      left = right;
    }
  }
  for (const z of [-143.314, -145.999, -148.684, -151.369])
    taskLight(n, -22.455, 3.225, z, 7.46);
  for (const v of [-157.512, -162.082, -166.652, -171.222])
    desk(n, -23.816, v, 2.811, 0, 3, 0xe6ddd2);
  for (const v of [
    -155.681, -160.794, -165.907, -171.02, -176.133, -181.246, -186.359,
  ]) {
    taskLight(n, -23.581, 3.217, v, 6.409);
    n.pole(-25.864, 1.855, v, 0.451, 3.773, 0xbbb5ab);
    n.walls.add([-25.864, v], [-25.864, v], 0.225);
  }
  n.box(-23.151, 3.374, -163.86, 7.317, 0.232, 44.214, chalk);
  partition(n, [-24.605, -188.016], [-24.731, -195.194], 3.799, 0xb99873);
  closedBay(n, -24.641, -190.561, 1.157, -side, "", oak);
  n.sign(-24.754, 2.57, -190.563, 2.578, 0.282, -side, "MULTI-FAITH ROOM");
  for (const [x, z, a] of [
    [-36.185, -197.758, 0.741],
    [-31.668, -200.394, 0.741],
    [-35.293, -204.922, 0.741],
  ])
    desk(n, x, z, 2.803, a);
  const content = n.finish(),
    [X, Z] = union.local(0, 0);
  content.position.set(X, 0, Z);
  content.rotation.y = -union.angle;
  b.group.add(content);
}
export function loungeOnThree(b, world) {
  corridor(b, world);
  // Amber, cyan and red seating clusters from the Lounge on 3 gallery.
  for (const i of [25.884, 26.513, 27.142]) {
    const [x, z, a] = alongArc(i, 22.563);
    pod(b, x, z, a + PI + 0.144, 0x68a6bb, 0x498b9e);
  }
  for (const i of [28.824, 30.664, 36.682, 38.536])
    desk(
      b,
      ...alongArc(i, 22.756).slice(0, 2),
      2.693,
      alongArc(i, 22.756)[2],
      3,
    );
  for (const i of [40.397, 41.082, 41.767]) {
    const [x, z, a] = alongArc(i, 22.363);
    pod(b, x, z, a + PI - 0.431, 0xe4b946);
  }
  for (const i of [43.345, 45.238])
    desk(
      b,
      ...alongArc(i, 22.774).slice(0, 2),
      2.917,
      alongArc(i, 22.774)[2],
      3,
    );
  for (const [i, red] of [
    [25.923, 0],
    [27.497, 1],
    [29.071, 0],
    [30.645, 1],
    [32.219, 0],
    [33.793, 1],
    [35.367, 0],
    [36.941, 1],
    [38.515, 0],
    [40.089, 1],
    [41.663, 0],
    [43.237, 1],
    [44.811, 0],
    [46.385, 1],
    [47.632, 0],
  ])
    fixture(b, ...alongArc(i, 22.806), red);
  for (const r of [23.442, 23.876])
    for (let n = 25; n <= 47; n++) {
      const [u, v] = alongArc(n, r),
        [x, z] = alongArc(n + 1, r);
      b.tube([u, 3.451, v], [x, 3.451, z], 0.132, 0xc4bfb4);
    }
  for (const i of [
    25.312, 27.845, 30.378, 36.982, 39.515, 42.048, 44.581, 47.114,
  ]) {
    const [x, z] = alongArc(i, 24.674);
    b.pole(x, 1.861, z, 0.153, 3.719, 0xd7d4cc);
    b.walls.add([x, z], [x, z], 0.086);
    b.pole(x, 0.094, z, 0.197, 0.188, white);
  }
  for (const z of [-49.907, -45.777, -41.647]) {
    b.box(-10.968, 0.754, z, 1.749, 0.079, 1.097, 0xe8dbcf);
    b.box(-10.968, 0.381, z, 0.183, 0.748, 0.189, frame);
    for (const s of [-1, 1]) {
      b.box(-10.968, 0.283, z + s * 0.917, 1.906, 0.431, 0.654, 0xb42927);
      b.box(-10.968, 0.7, z + s * 1.226, 1.906, 1.257, 0.189, 0xab2423);
      b.box(-10.968, 0.081, z + s * 0.917, 1.873, 0.061, 0.647, steel);
    }
    b.walls.rect(-10.968, z, 1.916, 2.627, false);
    taskLight(b, -10.441, 3.089, z);
  }
  partition(b, [-14.296, -35.664], [-14.296, -52.996], 3.386, 0xd6b082);
  for (const x of [-12.467, -8.768, -5.069])
    taskLight(b, x, 3.51, -37.867, 2.141);
  card(
    b,
    -14.165,
    1.677,
    -46.103,
    1.219,
    1.914,
    side,
    "STUDENT LIFE",
    "Lounge",
    "LEVEL THREE",
    "#292a28",
    "#e7b45f",
  );
  partition(b, [-10.134, -24.957], [2.434, -24.957], 3.756, 0xbe9556);
  for (const x of [-8.545, -4.919, -1.293])
    closedBay(b, x, -24.958, 1.09, PI, "");
  b.sign(-4.887, 2.662, -25.08, 3.241, 0.331, PI, "OMBUDSPERSON");
  for (const x of [-10.72, -7.638, -4.556, -1.474])
    taskLight(b, x, 3.363, -28.271, 1.908);
  const [x, z] = union.point(-8.105, -45.616);
  world.actions.push({
    building: "SLC",
    x,
    z,
    y: lounge,
    name: "Study in Lounge on 3",
  });
}

// Dark porcelain stairs and the adjacent sloping approach to the PAC wing
// have different runs and a shared top landing. Both are reachable from MC.
const northFloor = [
  [-25.709, -160.194],
  [-22.037, -160.194],
  [-21.232, -160.194],
  [-21.232, -174.086],
  [-19.664, -174.086],
  [-21.419, -193.738],
  [-23.181, -203.592],
  [-33.461, -213.48],
  [-46.738, -204.044],
  [-55.33, -194.717],
  [-41.166, -181.188],
  [-40.194, -160.217],
];
function wing(b, walls) {
  const y = upperNorth;
  b.floor(northFloor, y, t.broadloom);
  b.floor(northFloor, y - 0.294, t.path, [], true);
  staircase(b, wingSteps);
  solidRamp(b, wingRamp, t.broadloom);
  const high = walls.between(3.844, 6.994);
  rim(high, northFloor, [
    { x: -23.873, z: -160.194, width: 3.677, angle: 0 },
    { x: -20.448, z: -174.086, width: 1.568, angle: 0 },
  ]);
  // A short strip covers the narrow reveal between the flights.
  b.box(-21.628, 4.988, -159.325, 0.819, 1.067, 1.92, 0x82796f);
  b.box(-21.631, 6.879, -159.245, 0.789, 2.698, 0.519, 0x262626);
  b.panel(
    -21.632,
    7.101,
    -158.976,
    0.711,
    1.876,
    0,
    (g, w, h) => {
      g.fillStyle = "#262626";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f4c749";
      g.font = "bold 69px Arial";
      g.fillText("2", 29, 99);
      g.fillStyle = "#fff";
      g.font = "bold 39px Arial";
      [
        "↑   Black & Gold",
        "      Room",
        "↑   PAC",
        "←  Student Life",
        "      Centre",
        "↓   Great Hall",
        "↓   MC Bridge",
      ].forEach((s, i) => g.fillText(s, 32, 175 + i * 58, w - 64));
    },
    304,
  );
  for (const v of [
    -147.642, -152.877, -158.112, -163.347, -168.582, -173.817, -179.052,
    -184.286,
  ]) {
    taskLight(b, -22.641, 7.932, v, 6.883);
  }
  for (const z of [-156.171, -163.045, -169.919, -176.793]) {
    const x = -19.016 - (-z - 155) * 0.022;
    b.tube([x, z < -174 ? y : balcony, z], [x, 8.066, z - 1.57], 0.19, white);
  }
  const hall = new Build(Infinity);
  hall.walls = high;
  partition(hall, [-26.062, -159.826], [-39.932, -159.826], 5.529, chalk);
  high.add([-26.011, -158.387], [-26.011, -166.308], 0.1);
  hall.box(-26.011, 2.615, -162.348, 0.156, 0.621, 7.922, 0xe4cdad);
  hall.box(-26.011, 1.411, -159.68, 0.193, 2.811, 2.961, 0xe4cdad);
  high.add([-26.011, -169.358], [-26.011, -181.09], 0.1);
  hall.box(-26.011, 2.615, -175.224, 0.156, 0.621, 11.732, 0xe4cdad);
  hall.box(-26.011, 1.46, -180.679, 0.201, 2.919, 0.822, 0xe4cdad);
  hall.sign(
    -25.891,
    2.157,
    -166.087,
    1.979,
    0.36,
    side,
    "BLACK & GOLD    2144",
  );
  hall.box(-26.034, 3.175, -167.858, 0.182, 0.946, 20.89, chalk);
  hall.box(-26.02, -0.508, -162.339, 0.179, 1.028, 8.012, 0xe0c6a8);
  // Preserve a long sightline through the glass folding wall. The interior
  // room is deliberately left in the open event configuration.
  for (const z of [
    -161.781, -163.046, -164.311, -165.576, -170.106, -171.371, -172.636,
    -173.901, -175.166, -176.431, -177.696, -178.961, -180.226,
  ]) {
    hall.box(
      -26.049,
      1.126,
      z,
      0.049,
      2.412,
      1.232,
      0xc8d7d4,
      0,
      0,
      0,
      t.insideGlass,
    );
    hall.box(-26.044, 1.287, z + 0.619, 0.121, 2.592, 0.043, steel);
    if (z < -169 || z > -166.18)
      hall.panel(-25.991, 1.453, z, 1.182, 1.231, side, flockFilm, 192);
  }
  for (const z of [
    -162.312, -165.158, -168.004, -170.85, -173.696, -176.542, -179.388,
  ]) {
    taskLight(hall, -33.07, 3.439, z, 12.718);
  }
  hall.box(-33.071, 3.561, -170.536, 13.817, 0.138, 20.994, chalk);
  hall.box(-33.141, 1.678, -180.894, 5.552, 2.791, 0.151, frame);
  hall.box(-33.141, 1.658, -180.81, 5.363, 2.595, 0.031, white);
  for (const v of [-182.925, -186.048, -189.171]) desk(hall, -24.22, v, 2.318);
  partition(hall, [-47.027, -187.051], [-41.307, -192.919], 3.631, 0xba9873);
  for (const [x, z] of [
    [-34.61, -189.146],
    [-38.058, -192.312],
    [-41.506, -195.478],
    [-36.809, -199.214],
  ])
    desk(hall, x, z, 2.826, -0.754);
  const lights = hall.finish();
  lights.position.y = y;
  b.group.add(lights);
  for (const x of [-26.049, -40.041])
    b.box(x, 4.965, -159.922, 0.206, 1.164, 0.494, 0xb3a899);
  b.box(-33.051, 4.998, -159.879, 13.991, 1.099, 0.444, 0xd3cbbc);
  b.box(-26.026, 5.042, -158.979, 0.175, 1.22, 1.725, 0xd3cbbc);
  high.add([-26.016, -158.361], [-26.016, -160.21]);
}
function reading(b) {
  // Bar along the eastern glazing. The chairs face the campus path.
  for (const [z, count] of [
    [-153.421, 5],
    [-166.879, 7],
    [-182.917, 6],
    [-199.418, 5],
  ]) {
    const x =
      z > -175 ? -19.732 - (-z - 153) * 0.017 : -20.252 - (-z - 175) * 0.096;
    const a = z > -175 ? 0.017 : 0.096;
    const { point } = axes(x, z, a);
    b.box(x, 1.076, z, 0.72, 0.084, count * 1.206, 0xab7b47, a);
    for (let i = 0; i < count; i++) {
      const d = (i - (count - 1) / 2) * 1.206;
      const [X, Z] = point(-0.778, d);
      b.pole(X, 0.808, Z, 0.439, 0.083, 0x3e3b3a);
      b.pole(X, 0.428, Z, 0.068, 0.79, 0x393b3d);
      b.pole(X, 0.082, Z, 0.343, 0.089, 0x363437);
      b.box(X - 0.194, 1.031, Z, 0.065, 0.431, 0.464, 0x474647, a, 0, 0.076);
      const [U, V] = point(0.119, d);
      b.box(U, 0.565, V, 0.078, 1.018, 0.117, frame, a);
    }
    b.walls.add(
      point(-0.386, -count * 0.588),
      point(-0.386, count * 0.588),
      0.631,
      false,
    );
  }
}
export function expansion(b, world) {
  wing(b, world.walls);
  reading(b);
  climbing(b);
  for (const [x, z] of [
    [-26.288, -154.18],
    [-26.288, -160.595],
    [-26.288, -167.01],
    [-26.288, -173.425],
    [-26.288, -180.01],
    [-26.288, -186.425],
    [-32.92, -167.01],
    [-32.92, -160.594],
    [-32.92, -173.425],
    [-35.403, -186.425],
  ]) {
    b.pole(x, 2.653, z, 0.571, 5.227, 0xdad5cb);
    b.walls.add([x, z], [x, z], 0.284);
  }
  for (const z of [
    -163.456, -168.637, -173.818, -178.999, -184.18, -189.361, -194.542,
    -199.723,
  ]) {
    if (z > -174.12) taskLight(b, -23.819, 5.128, z, 4.778);
    else taskLight(b, -23.601, 5.128, z, 6.734);
    taskLight(b, -33.019, 5.128, z, 10.612);
  }
  for (const z of [-143.69, -148.441, -153.192, -157.943])
    taskLight(b, -23.097, 4.064, z, 7.738);
  b.box(-23.837, 1.763, -155.496, 0.709, 3.434, 0.32, 0x383637);
  b.walls.rect(-23.837, -155.496, 0.707, 0.321);
  b.sign(-23.839, 2.221, -155.317, 0.641, 0.298, 0, "PAC   ↑");
  partition(b, [-36.142, -194.721], [-36.142, -187.401], 5.41, 0xc59a68);
  partition(b, [-36.142, -187.401], [-33.201, -187.401], 5.411, 0xc59a68);
  partition(b, [-36.142, -194.721], [-33.201, -194.721], 5.411, 0xc59a68);
  for (const z of [-151.017, -155.928]) desk(b, -30.781, z, 2.541);
  for (const z of [-188.067, -193.588, -199.109]) {
    b.box(-27.62, 2.581, z, 1.014, 4.998, 1.478, 0xc59250);
    b.walls.rect(-27.62, z, 1.014, 1.478);
  }
  for (const x of [-40.183, -34.728]) {
    for (const v of [-197.695, -200.483]) armchair(b, x, v, PI, 0xe9ad36);
  }
  partition(b, [-41.414, -204.325], [-34.21, -211.391], 5.294, 0xeeeae3);
  partition(b, [-31.303, -211.656], [-22.517, -211.656], 5.29, 0xdbb38e);
  b.box(-32.764, 4.107, -211.451, 3.412, 2.329, 0.271, chalk);
  b.sign(-32.748, 3.073, -211.194, 2.281, 0.302, 0, "CLIMBING WALL");
}
// Frosted film on the Black & Gold Room's folding glass wall. The
// illustrated geese are original motifs, drawn in alternating profiles.
function flockFilm(g, w, h) {
  g.fillStyle = "rgba(223,224,218,.62)";
  g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++)
    for (let j = 0; j < 4; j++) {
      const i = j + 4 * r;
      g.save();
      g.translate(((j + 0.5) * w) / 4, ((r + 0.51) * h) / 4);
      g.rotate(
        [0.32, -0.341, 0.04, -0.256, 0.126, -0.212, 0.153, -0.035][i % 8],
      );
      g.scale((j + r) % 2 ? -1 : 1, 1);
      g.fillStyle = ["#4c5150", "#544d4a", "#453933", "#655748", "#343735"][
        i % 5
      ];
      g.beginPath();
      g.moveTo(-15, 14);
      g.bezierCurveTo(-10, 1, -19, -13, -5, -16);
      g.bezierCurveTo(3, -18, 8, -12, 10, -7);
      g.lineTo(19, -2);
      g.lineTo(11, 0);
      g.bezierCurveTo(5, 2, -4, -4, -3, 5);
      g.lineTo(1, 15);
      g.fill();
      g.fillStyle = "#eee6ce";
      g.beginPath();
      g.ellipse(-4, -5, 5, 3, 0.422, 0, 2 * PI);
      g.fill();
      g.beginPath();
      g.arc(2, -10, 1.62, 0, 2 * PI);
      g.fill();
      if (i === 3 || i === 8 || i === 13) {
        g.fillStyle = i === 8 ? "#bf7a6b" : "#8c9baa";
        g.fillRect(-14, -15, 23, 3);
        g.fillRect(-10, -19, 15, 5);
      }
      g.restore();
    }
}
