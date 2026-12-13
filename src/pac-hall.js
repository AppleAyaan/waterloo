import {
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  Vector2,
} from "three";
import { Build, canvas, textures as t } from "./build";
import { floorWalls } from "./plan.js";
import { pacFrame } from "./pac.js";
import {
  playing,
  firePairs,
  eastWing,
  ramp,
  entryBounds,
  stair,
  cabinets,
  laneU,
} from "./pac-entry.js";
import { concourse, partyWall } from "./pac-concourse";
import { turnstiles } from "./pac-turnstiles.js";
import { arenaWalls } from "./pac-court-floor.js";
import { heldPair } from "./pac-doors";
import { pane } from "./door-joinery";
import { maple } from "./door-panels";

const steel = 0xb0ada8,
  chalk = 0xecebe3,
  black = 0x252527,
  graphite = 0x373535;
const side = Math.PI / 2;
const [right, outer, inner, left] = entryBounds;
// Real module sizes keep the ceramic courses in line through the returns.
// A bevel in the normal map gives each tile a lip without separate meshes.
function tile(black) {
  const sample = (normal) => {
    const map = canvas(256, 256, (g, w, h) => {
      g.fillStyle = normal ? "#8080ff" : black ? "#aa9c8b" : "#96897a";
      g.fillRect(0, 0, w, h);
      const rise = black ? h / 4 : h;
      for (let i = 0; i < h; i += rise) {
        g.fillStyle = normal
          ? "#8080ff"
          : black
            ? ["#2a292b", "#2d2b2a", "#2a2829", "#272728"][i / rise]
            : "#e6e0d4";
        g.fillRect(0.94, i + 0.95, w - 1.88, rise - 1.9);
        if (normal) {
          g.fillStyle = "#5990f4";
          g.fillRect(1, i + 1, 1.1, rise - 2);
          g.fillStyle = "#ac86f3";
          g.fillRect(w - 2.1, i + 1, 1.1, rise - 2);
          g.fillStyle = "#80b0f1";
          g.fillRect(1, i + 1, w - 2, 1.1);
          g.fillStyle = "#8051f6";
          g.fillRect(1, i + rise - 2.1, w - 2, 1.1);
        }
      }
    });
    if (normal) map.colorSpace = NoColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    return map;
  };
  const material = new MeshStandardMaterial({
    map: sample(false),
    normalMap: sample(true),
    normalScale: new Vector2(0.53, 0.53),
    roughness: black ? 0.27 : 0.43,
  });
  material.userData.scale = 0.608;
  return material;
}

function approach(b, white) {
  // The two sets of steps flank the recessed slope. They stop at the
  // fifth tread, the upper landing itself is the sixth.
  for (const [v, w] of [
    [right, outer],
    [inner, left],
  ]) {
    b.floor(
      [
        [29.025, v],
        [42.64, v],
        [42.64, w],
        [29.025, w],
      ],
      playing,
      white,
    );
    const run = stair.run / stair.steps;
    for (let i = 0; i < stair.steps; i++) {
      const u = 44.72 - i * run;
      const top = stair.surface((i + 1) * run);
      b.box(u - run / 2, top - 0.08, (v + w) / 2, run, 0.16, w - v, 0xe9e7e2);
      b.box(
        u - 0.019,
        top + 0.003,
        (v + w) / 2,
        0.039,
        0.007,
        w - v,
        0x827b70,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(u + 0.002, top - 0.028, (v + w) / 2, 0.004, 0.021, w - v, 0xb5ada1);
    }
    b.box(
      42.237,
      playing + 0.001,
      (v + w) / 2,
      0.56,
      0.004,
      w - v,
      0xa9a297,
      0,
      0,
      0,
      t.painted,
    );
  }
  b.floor(
    [
      [29.025, outer],
      [36.18, outer],
      [36.18, inner],
      [29.025, inner],
    ],
    playing,
    white,
  );
  const v0 = outer,
    v1 = inner,
    u0 = 36.18,
    u1 = 47.73;
  b.face(
    [
      [u0, playing, v0],
      [u0, playing, v1],
      [u1, 0.052, v1],
      [u1, 0.052, v0],
    ],
    t.slateTile,
    [
      [u0, v0],
      [u0, v1],
      [u1, v1],
      [u1, v0],
    ],
  );
  // Plinth below the return rails. Keep the end of the ramp flush
  // with the atrium, including the portions exposed beside the steps.
  for (const [v, direction] of [
    [outer, -1],
    [inner, 1],
  ]) {
    const r = v + direction * 0.024;
    const edge = [
      [36.18, playing, v],
      [42.64, playing, v],
      [42.64, ramp.surface(5.09), v],
    ];
    if (direction < 0) edge.reverse();
    b.face(
      edge,
      white,
      edge.map(([u, y]) => [u, y]),
      [0, 1, 2],
    );
    for (let i = 0; i < 6; i++) {
      const right = 44.72 - (i * stair.run) / 6,
        left = right - stair.run / 6;
      const height = stair.surface(((i + 1) * stair.run) / 6);
      b.box(
        (left + right) / 2,
        (height + 0.056) / 2,
        r,
        right - left,
        height - 0.056,
        0.048,
        0xd2d0ca,
      );
    }
    const sideFace = [
      [44.718, ramp.surface(47.73 - 44.718), v],
      [47.73, 0.052, v],
      [44.718, 0.052, v],
    ];
    if (direction < 0) sideFace.reverse();
    b.face(
      sideFace,
      t.slateTile,
      sideFace.map(([u, y]) => [u, y]),
      [0, 2, 1],
    );
    const a = ramp.surface(47.73 - u0),
      slope = Math.atan2(0.96, ramp.run);
    for (const y of [0.058, 0.92]) {
      b.box(
        (u0 + u1) / 2,
        (a + 0.052) / 2 + y,
        v,
        Math.hypot(0.96, ramp.run),
        0.047,
        0.047,
        steel,
        0,
        0,
        -slope,
        t.zinc,
      );
      for (const [u, base] of [
        [u0 - 0.17, playing],
        [u1 + 0.17, 0.052],
      ])
        b.box(u, base + y, v, 0.34, 0.047, 0.047, steel, 0, 0, 0, t.zinc);
    }
    for (let i = 0; i <= 9; i++) {
      const u = i === 0 ? 35.855 : i === 9 ? 48.055 : u0 + (ramp.run * i) / 9;
      b.box(
        u,
        ramp.surface(u1 - u) + 0.47,
        v,
        0.041,
        0.899,
        0.041,
        steel,
        0,
        0,
        0,
        t.zinc,
      );
    }
    b.walls.add([35.855, v], [48.055, v], 0.043, false);
  }
  for (const v of [
    right + 0.129,
    outer - 0.175,
    inner + 0.175,
    -23.625,
    left - 0.131,
  ]) {
    const angle = Math.atan2(0.96, stair.run);
    b.box(
      43.68,
      playing + 0.462,
      v,
      Math.hypot(stair.run, 0.96),
      0.049,
      0.043,
      steel,
      0,
      0,
      -angle,
      t.zinc,
    );
    for (const [u, base] of [
      [42.463, playing],
      [44.897, 0.052],
    ]) {
      b.box(u, base + 0.942, v, 0.354, 0.049, 0.043, steel, 0, 0, 0, t.zinc);
      const at = u + (base > 0.2 ? -0.134 : 0.134);
      b.box(at, base + 0.462, v, 0.043, 0.922, 0.043, steel, 0, 0, 0, t.zinc);
      b.box(at, base + 0.009, v, 0.11, 0.017, 0.089, steel, 0, 0, 0, t.zinc);
    }
    b.box(43.68, 1.002, v, 0.044, 0.916, 0.044, steel, 0, 0, 0, t.zinc);
    if (v > -26 && v < -21) b.walls.add([42.33, v], [45.04, v], 0.041, false);
  }
}

function blade(b, u, y, v, w, h, angle, label) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  b.box(u, y, v, w, h, 0.043, black, angle);
  b.box(u, y - h / 2 + 0.009, v, w, 0.021, 0.046, 0xffd751, angle);
  b.panel(
    u + 0.024 * s,
    y + 0.005,
    v + 0.024 * c,
    w - 0.015,
    h - 0.044,
    angle,
    (g, w, h) => {
      g.fillStyle = "#ffe29c";
      g.font = "600 " + Math.round(h * 0.47) + "px Arial";
      g.textBaseline = "middle";
      g.textAlign = "center";
      g.fillText(label, w / 2, h / 2, w * 0.917);
    },
  );
}

function canopy(b) {
  const slat = maple();
  b.box(36.073, 4.365, -26.435, 14.113, 0.921, 12.141, 0x50382b);
  // Open maple baffle array along the direction of travel. The lengths
  // follow the service counter as it cuts into the side of the field.
  for (let i = 0; i < 99; i++) {
    const v = -32.415 + 0.122 * i;
    const end = v < -23.757 ? 29.04 : 40.195;
    b.box(
      (43.02 + end) / 2,
      3.835,
      v,
      43.02 - end,
      0.145,
      0.058,
      0xc89153,
      0,
      0,
      0,
      slat,
    );
  }
  for (const u of [30.175, 34.238, 38.42, 42.326]) {
    const end = u < 40 ? -23.754 : -20.392;
    b.box(u, 3.743, (end + right) / 2, 0.129, 0.072, end - right, 0x353432);
    b.box(
      u,
      3.701,
      (end + right) / 2,
      0.076,
      0.026,
      end - right - 0.027,
      0xffffe7,
      0,
      0,
      0,
      t.lit,
    );
  }
  // Face of the lowered lobby ceiling against the larger SLC atrium.
  b.box(43.061, 4.589, -26.43, 0.261, 1.348, 12.132, chalk);
  b.box(43.14, 3.861, -26.43, 0.244, 0.127, 12.132, 0xe5e1d8);
  blade(b, 43.259, 3.655, -28.913, 3.72, 0.363, side, "PAC");
  blade(b, 43.209, 3.655, -28.913, 3.72, 0.363, -side, "←  SLC");
  blade(
    b,
    36.88,
    3.495,
    -23.853,
    3.278,
    0.344,
    Math.PI,
    "Athletics & Recreation Service Desk",
  );
}

function reception(b, blackTile) {
  // Recessed service desk. The staff counter behind it sits below the
  // higher public ledge, with one lowered end by the concrete column.
  b.box(36.57, 3.816, -22.012, 7.273, 0.247, 3.492, chalk);
  b.box(36.57, 1.413, -23.345, 7.075, 0.804, 0.705, chalk);
  b.box(
    36.57,
    1.838,
    -23.224,
    7.209,
    0.054,
    0.996,
    0xf9f6ed,
    0,
    0,
    0,
    t.painted,
  );
  b.box(37.001, 1.952, -23.588, 6.349, 0.221, 0.318, chalk);
  b.box(
    37.001,
    2.067,
    -23.603,
    6.372,
    0.033,
    0.337,
    0xfaf7f2,
    0,
    0,
    0,
    t.painted,
  );
  b.box(36.57, 1.066, -23.697, 7.076, 0.108, 0.022, 0xc1bbb2, 0, 0, 0, t.zinc);
  b.walls.rect(36.57, -23.362, 7.12, 0.785, false);
  b.wall([40.235, -20.79], [32.897, -20.79], playing, 2.77, blackTile);
  b.wall([32.895, -20.79], [32.895, -23.324], playing, 2.77, blackTile);
  b.box(40.24, 2.368, -21.927, 0.157, 2.739, 3.178, black);
  b.walls.add([40.25, -20.39], [40.25, -23.54]);
  b.pole(32.779, 2.43, -23.662, 0.773, 2.856, 0xcdc9bd);
  b.walls.add([32.779, -23.662], [32.779, -23.662], 0.388);
  b.walls.add([32.679, -24.526], [32.679, -20.4]);
  b.box(32.685, 2.386, -21.91, 0.238, 2.752, 3.034, 0x333132);
  b.box(36.596, 2.588, -20.855, 1.285, 0.729, 0.084, black);
  b.panel(36.596, 2.588, -20.904, 1.234, 0.672, Math.PI, (g, w, h) => {
    g.fillStyle = "#141a24";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffdd58";
    g.fillRect(0, 0, 8, h);
    g.font = "bold 24px Arial";
    g.fillText("PAC     /    FACILITY ACCESS", 26, 39);
    g.font = "20px Arial";
    g.fillStyle = "#e7e8e8";
    g.fillText("Fitness Centre", 27, 101);
    g.fillText("Main Gym", 27, 162);
    g.fillText("Small Gym", 27, 222);
    for (const y of [78, 138, 198]) {
      g.fillStyle = "#254362";
      g.fillRect(297, y, 183, 32);
      g.fillStyle = "#dceff2";
      g.fillText("Level 1", 309, y + 23);
    }
  });
  // Adjacent tiled pilaster, staff access and solid side returns.
  b.wall([29.024, right], [43.159, right], playing, 2.925, blackTile);
  b.wall([40.21, left], [29.024, left], playing, 2.921, blackTile);
  b.walls.add([29.025, right], [43.188, right]);
  b.walls.add([29.025, left], [44.96, left]);
  for (const [v, s] of [
    [right, -1],
    [left, 1],
  ]) {
    const end = s < 0 ? 42.138 : 44.744;
    b.box(
      (29.026 + end) / 2,
      2.655,
      v + s * 0.114,
      end - 29.026,
      5.206,
      0.226,
      chalk,
    );
  }
  // Clear safety returns between the outside units and the adjacent wall.
  for (const [v, to] of [
    [cabinets[0], right],
    [cabinets.at(-1), -23.662],
  ]) {
    b.walls.add([laneU, v], [laneU, to], 0.024, false);
    pane(
      b,
      laneU,
      playing + 0.51,
      (v + to) / 2,
      Math.abs(to - v),
      0.927,
      t.insideGlass,
      0xffffff,
      side,
    );
    b.box(
      laneU,
      playing + 0.983,
      (v + to) / 2,
      0.037,
      0.038,
      Math.abs(to - v),
      steel,
      0,
      0,
      0,
      t.zinc,
    );
  }
}

function rear(b, blackTile, porcelain) {
  const [one, two] = firePairs,
    post = (one + two) / 2;
  for (const [a, c] of [
    [right, one - 1.05],
    [one + 1.05, two - 1.05],
    [two + 1.05, left],
  ]) {
    b.box(29.025, 2.437, (a + c) / 2, 0.186, 2.868, c - a, black);
    b.wall([29.125, c], [29.125, a], playing, 2.859, blackTile);
    b.walls.add([29.025, a], [29.025, c]);
  }
  heldPair(b, one);
  heldPair(b, two);
  b.box(29.15, 3.136, post, 0.111, 0.248, 0.363, 0x243635);
  b.sign(29.21, 3.136, post, 0.316, 0.172, side, "EXIT", "#077c57");
  b.box(29.138, 2.785, post, 0.033, 0.191, 0.295, 0x67322e);
  b.box(29.152, 2.344, post, 0.043, 0.155, 0.056, 0xbebcb2);
  // PAC East between the original diagonally-set courtside entrance
  // and the two pairs of held-open doors into the addition.
  b.floor(eastWing, playing, porcelain);
  const cover = porcelain.clone();
  cover.map = cover.normalMap = null;
  cover.color.set(0xe1dfd6);
  b.floor(eastWing, 3.877, cover, [], true);
  const wall = (a, c, finish) => {
    if (finish) b.wall(a, c, playing, 2.936, finish);
    else b.line(a, c, 2.439, 0.119, 2.854, 0xd8d4ca);
    b.walls.add(a, c);
    b.line(a, c, 1.081, 0.145, 0.136, 0x555455);
  };
  wall([20, -21.44], [20, -31.56]);
  wall([20, -31.56], [29.026, -31.56], blackTile);
  wall([29.025, -20.39], [29.025, -18.29]);
  wall([29.025, -18.29], [26.645, -17.64]);
  wall([26.645, -17.64], [23.96, -17.64]);
  // A folded soffit and a flush direction board are visible through
  // the right-hand pair from just inside the readers.
  for (const u of [22.104, 25.795, 28.064]) {
    for (const v of u > 25
      ? [-20.62, -24.226, -27.88, -30.24]
      : [-22.537, -26.557, -30.24]) {
      b.box(u, 3.864, v, 1.163, 0.027, 0.294, 0xe7e5de);
      b.box(u, 3.845, v, 1.09, 0.014, 0.203, 0xf0f5f5, 0, 0, 0, t.lit);
    }
  }
  b.sign(
    25.474,
    2.467,
    -31.547,
    1.693,
    0.331,
    0,
    "←  Main Gym   /   Small Gym",
    "#181817",
    "#f4c548",
  );
  b.box(20.123, 2.051, -27.491, 0.171, 2.202, 2.742, 0x615c53);
  for (const s of [-1, 1]) {
    b.box(
      20.215,
      2.067,
      -27.491 + s * 0.487,
      0.04,
      2.091,
      0.961,
      0x383737,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      20.242,
      2.094,
      -27.491 + s * 0.487,
      0.036,
      0.064,
      0.77,
      steel,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(20.237, 2.496, -27.491 + s * 0.263, 0.021, 0.49, 0.143, 0x4a5661);
  }
  b.box(20.236, 3.353, -27.49, 0.127, 0.224, 0.333, 0xdadcd2);
  b.sign(20.304, 3.353, -27.49, 0.311, 0.185, side, "EXIT", "#178362");
  // Keep the sides of the lower opening continuous from the stacked
  // porcelain corner to the first chamfer of the hardwood.
  b.box(22.362, 2.421, -30.824, 0.939, 2.821, 1.386, 0xc5bba9);
  b.walls.rect(22.362, -30.824, 0.939, 1.386);
  b.box(22.377, 2.497, -30.119, 0.79, 0.89, 0.047, black);
  b.panel(
    22.378,
    2.497,
    -30.092,
    0.76,
    0.86,
    0,
    (g, w, h) => {
      g.fillStyle = "#272729";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffdc60";
      g.font = "600 36px Arial";
      g.fillText("PAC    /    EAST", 29, 62);
      g.font = "bold 24px Arial";
      const lines = [
        "01   Main Gym",
        "        Small Gym",
        "        Fitness Centre",
        "02   Fitness Centre",
        "        Athletics Office",
        "03   Warrior Zone",
      ];
      for (let i = 0; i < lines.length; i++) {
        g.fillStyle = i % 2 ? "#fff" : "#e6e1d5";
        g.fillText(lines[i], 30, 143 + 64 * i, w - 60);
      }
    },
    288,
  );
}

export function installPAC(world) {
  const b = new Build(Infinity);
  b.walls = floorWalls(world.walls.between(-0.475, 2.982), pacFrame);
  const porcelain = tile(false),
    charcoal = tile(true);
  approach(b, porcelain);
  reception(b, charcoal);
  const ceramic = tile(true);
  ceramic.color.setRGB(11.13, 11.08, 10.064);
  ceramic.roughness = 0.446;
  concourse(b, charcoal, ceramic);
  partyWall(b);

  canopy(b);
  rear(b, charcoal, porcelain);
  arenaWalls(world.walls);
  const lanes = turnstiles(b, b.walls);
  const group = b.finish();
  group.name = "PAC East";
  group.add(lanes.group);
  group.position.set(-97, 0, -206);
  group.rotation.y = pacFrame.angle;
  world.group.add(group);
  const [x, z] = pacFrame.point(37, -26);
  group.visible = false;
  const update = (p) => {
    group.visible = p.y < 9 && (x - p.x) ** 2 + (z - p.z) ** 2 < 64 ** 2;
  };
  return { ...lanes, update };
}
