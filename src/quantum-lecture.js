import * as T from "three";
import { Build, textures as t, PI } from "./build";
import { swivelChair } from "./lecture";
import {
  qLevels,
  qRooms,
  teachingArc,
  rakeZ,
  retractable,
} from "./quantum-floor.js";

const [, g, up] = qLevels;
const aluminium = 0xb1b2ac,
  shell = 0x6d3730,
  black = 0x161c22,
  maple = 0xd5aa74,
  white = 0xe2e2da;
function nearby(b, source, x, y, z, distance) {
  const room = source.finish();
  room.userData.center = new T.Vector3(x, y, z);
  room.userData.range = distance;
  for (const part of room.children) part.castShadow = false;
  b.group.add(room);
}
export function courses(b) {
  const chairs = new Build(100),
    seat = swivelChair();
  for (const floor of [g, up]) {
    const { banks, left, right, mid, pitch, step, rear } = qRooms;
    // Each terrace is bounded by the same arc as the front of the table.
    // A straight edge at the back prevents a gap along the partition.
    const edge = (x, i) =>
      i === 0 ? -28.889 : i === 6 ? rear : rakeZ(x) + (i - 1) * pitch;
    for (let [j, pair] of banks.entries()) {
      const y = floor + j * step;
      const vertices = [];
      for (let k = 0; k <= 30; k++) {
        const x = left + ((right - left) * k) / 30;
        vertices.push([x, edge(x, j)]);
        if (k < 30 && j) {
          const u = x + (right - left) / 30,
            a = [x, edge(x, j)],
            c = [u, edge(u, j)];
          b.wall(c, a, y - step - 0.004, step + 0.01, t.wood);
          b.line(a, c, y + 0.012, 0.042, 0.015, 0xb6aa90);
        }
      }
      const patch = [
        ...vertices,
        ...vertices.map(([x]) => [x, edge(x, j + 1)]).reverse(),
      ];
      b.floor(patch, y + 0.007, t.broadloom);
      for (let [side, count] of pair.entries()) {
        // One more chair at the far left of the first table.
        const sign = side ? 1 : -1;
        const inner = mid + sign * (0.572 + (j === 0 ? 0.643 : 0));
        for (let k = 0; k < count; k++) {
          const x = inner + sign * (k + 0.5) * 0.675,
            z = rakeZ(x) + (j - 1) * pitch + 0.223;
          const rot = Math.atan(0.01278 * (x - mid));
          const place = (d, h, w, a, l, col) =>
            chairs.box(
              x + d * Math.sin(rot),
              y + h,
              z + d * Math.cos(rot),
              w,
              a,
              l,
              col,
              rot,
            );
          place(0.049, 0.752, 0.689, 0.034, 0.416, maple);
          place(0.035, 0.722, 0.677, 0.03, 0.381, 0x8c6943);
          place(-0.101, 0.536, 0.676, 0.318, 0.031, 0xc7965c);
          place(0.028, 0.326, 0.669, 0.072, 0.057, black);
          place(0.058, 0.364, 0.063, 0.731, 0.116, aluminium);
          place(0.219, 0.312, 0.054, 0.061, 0.53, black);
          place(0.469, 0.375, 0.079, 0.129, 0.073, black);
          chairs.shape(
            seat,
            x + 0.457 * Math.sin(rot),
            y + 0.441,
            z + 0.457 * Math.cos(rot),
            1,
            1.042,
            1,
            shell,
            rot,
          );
        }
      }
    }
    for (const [x, n] of [
      [20.017, 0],
      [30.916, 1],
    ]) {
      b.sign(
        x,
        floor + 1.622,
        -29.182,
        0.633,
        0.319,
        PI,
        floor === up ? "2502" : "1502",
      );
      b.box(x, floor + 1.414, -29.184, 0.606, 0.044, 0.022, 0xfecc22);
      b.sign(
        n ? 32.597 : 18.392,
        floor + 2.686,
        -28.881,
        0.451,
        0.211,
        0,
        "EXIT",
        "#277443",
      );
    }
    for (const x of [19.862, 31.071]) {
      b.pole(x, floor + 2.693, -28.728, 0.394, 0.072, black, 0, PI / 2);
      b.pole(x, floor + 2.693, -28.685, 0.364, 0.032, white, 0, PI / 2);
      b.box(
        x - 0.049,
        floor + 2.729,
        -28.659,
        0.144,
        0.015,
        0.016,
        black,
        0,
        0,
        -0.531,
      );
      b.box(
        x + 0.041,
        floor + 2.763,
        -28.65,
        0.013,
        0.193,
        0.017,
        black,
        0,
        0,
        -0.46,
      );
    }
    b.box(25.458, floor + 1.89, -28.802, 10.186, 2.559, 0.149, 0x656760);
    for (const x of [21.729, 24.216, 26.703, 29.19]) {
      for (const h of [1.32, 2.537]) {
        b.box(x, floor + h, -28.716, 2.443, 1.179, 0.057, 0x293b3b);
        b.box(x, floor + h - 0.582, -28.654, 2.442, 0.024, 0.118, aluminium);
      }
      b.box(x - 1.229, floor + 1.899, -28.673, 0.032, 2.457, 0.064, aluminium);
      b.box(x + 0.077, floor + 0.772, -28.56, 0.137, 0.052, 0.088, 0xe7d2a4);
    }
    b.box(25.489, floor + 3.42, -28.612, 8.783, 0.177, 0.241, white);
    b.box(25.489, floor + 3.331, -28.531, 8.716, 0.079, 0.041, black);
    b.box(25.489, floor + 3.064, -28.452, 8.637, 0.515, 0.022, white);
    b.box(25.489, floor + 2.802, -28.453, 8.694, 0.04, 0.053, black);
    // Recessed fixtures and a suspended projector in front of the rear line.
    for (const x of [17.204, 20.276, 23.487, 26.757, 29.983, 33.358]) {
      b.box(x, floor + 3.631, -23.651, 0.112, 0.047, 6.993, aluminium);
      b.box(
        x,
        floor + 3.602,
        -23.651,
        0.073,
        0.021,
        6.958,
        white,
        0,
        0,
        0,
        t.lit,
      );
    }
    b.pole(25.5, floor + 3.497, -23.369, 0.11, 0.43, aluminium);
    b.box(25.5, floor + 3.261, -23.369, 0.57, 0.166, 0.43, white);
    b.pole(25.323, floor + 3.263, -23.6, 0.106, 0.103, black, 0, PI / 2);
    b.box(25.438, floor + 2.102, -19.718, 18.019, 2.317, 0.042, 0xb5ada0);
    for (const x of [
      16.417, 18.442, 20.467, 22.492, 24.517, 26.542, 28.567, 30.592, 32.617,
      34.642,
    ]) {
      b.box(x, floor + 2.104, -19.754, 0.027, 2.326, 0.042, 0x6a665a);
    }
    b.box(21.002, floor + 0.511, -28.343, 0.819, 0.994, 0.503, 0x8b643d);
    b.box(21.002, floor + 1.036, -28.343, 1.041, 0.064, 0.683, black);
    b.box(
      20.978,
      floor + 1.197,
      -28.207,
      0.484,
      0.341,
      0.044,
      black,
      0,
      -0.499,
    );
    b.tube(
      [21.386, floor + 1.039, -28.303],
      [21.386, floor + 1.392, -28.512],
      0.023,
      black,
    );
    b.walls
      .between(floor - 0.18, floor + 1.5)
      .rect(21.005, -28.344, 1.051, 0.69, false);
  }
  nearby(b, chairs, 25.46, 2.91, -23.617, 23);
}
// QNC 0101. The removable bank folds towards the landing of 1103.
// The cloth pad curves forward at the shoulders, over a separate hard shell.
function cushion() {
  const section = new T.Shape();
  section.moveTo(-0.178, 0);
  section.quadraticCurveTo(-0.211, 0.002, -0.209, 0.092);
  section.lineTo(-0.227, 0.366);
  section.bezierCurveTo(-0.238, 0.511, -0.198, 0.564, 0, 0.565);
  section.bezierCurveTo(0.198, 0.564, 0.238, 0.511, 0.227, 0.366);
  section.lineTo(0.209, 0.092);
  section.quadraticCurveTo(0.211, 0.002, 0.178, 0);
  section.closePath();
  const shape = new T.ExtrudeGeometry(section, {
    depth: 0.039,
    steps: 1,
    curveSegments: 4,
    bevelSegments: 2,
    bevelThickness: 0.027,
    bevelSize: 0.014,
  });
  const p = shape.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, p.getZ(i) + 0.132 * p.getY(i) - 0.795 * p.getX(i) ** 2);
  }
  shape.computeVertexNormals();
  return shape;
}
export function seminar(b) {
  const bank = new Build(90),
    cloth = cushion();
  const { run, steps, low, high } = retractable;
  const stage = -48.849,
    step = (high - low) / steps,
    depth = run / steps;
  const floor = (x, z, u, v, y, m = t.broadloom) =>
    b.floor(
      [
        [x, z],
        [u, z],
        [u, v],
        [x, v],
      ],
      y,
      m,
    );
  floor(-53.946, -54.146, stage, -38.399, low, t.wood);
  floor(stage, -40.749, -42.063, -38.399, low, t.wood);
  b.box(-45.46, -1.504, -40.707, 6.788, 3.199, 0.116, 0x565d66);
  floor(-42.094, -54.162, -41.912, -40.698, g, t.wood);
  floor(-42.113, -40.709, -41.905, -38.38, g, t.terrazzo);
  b.box(-42.148, -1.551, -39.608, 0.126, 3.16, 2.246, 0xd2cfc4);
  for (const [a, c] of [
    [-54.141, -52.652],
    [-48.691, -47.479],
    [-42.077, -40.747],
  ]) {
    for (let i = 0; i < steps; i++) {
      const x = stage + depth * i,
        y = low + (i + 1) * step;
      b.box(
        x + depth * 0.5,
        y - 0.11,
        (a + c) * 0.5,
        depth,
        0.22,
        c - a,
        0x44474a,
      );
      floor(x + 0.038, a, x + depth, c, y + 0.004);
      b.box(x + 0.021, y + 0.001, (a + c) * 0.5, 0.043, 0.013, c - a, 0xc4c3bd);
    }
  }
  for (const [a, c, n] of [
    [-52.652, -48.691, 8],
    [-47.479, -42.077, 12],
  ]) {
    for (let row = 0; row < 7; row++) {
      const x = stage + depth * row * 3,
        y = low + (row * 3 + 1) * step;
      b.box(
        x + depth * 1.5,
        y - 0.278,
        (a + c) / 2,
        depth * 3,
        0.551,
        c - a,
        0x313945,
      );
      b.box(x + 0.047, y - 0.085, (a + c) / 2, 0.102, 0.166, c - a, aluminium);
      floor(x + 0.083, a, x + depth * 3, c, y + 0.003);
      const spacing = (c - a) / n;
      for (let col = 0; col < n; col++) {
        const z = a + (col + 0.5) * spacing;
        bank.box(x + 0.586, y + 0.178, z, 0.169, 0.361, 0.057, black);
        bank.box(
          x + 0.476,
          y + 0.338,
          z,
          0.494,
          0.11,
          spacing - 0.031,
          0x46494e,
        );
        bank.box(
          x + 0.449,
          y + 0.399,
          z,
          0.456,
          0.101,
          spacing - 0.037,
          0x292e35,
          0,
          0,
          -0.044,
        );
        bank.shape(
          cloth,
          x + 0.611,
          y + 0.357,
          z,
          spacing * 1.899,
          0.977,
          1,
          0x242c37,
          PI / 2,
        );
        bank.box(
          x + 0.512,
          y + 0.575,
          z + spacing * 0.479,
          0.426,
          0.054,
          0.039,
          black,
        );
        bank.box(
          x + 0.552,
          y + 0.482,
          z + spacing * 0.479,
          0.076,
          0.194,
          0.036,
          aluminium,
        );
      }
    }
    b.box(-42.145, -0.073, (a + c) / 2, 0.119, 0.341, c - a, 0x41464d);
    for (const x of [-47.268, -45.337, -43.406]) {
      const y = retractable.surface(x - stage);
      for (const z of [a + 0.011, c - 0.011]) {
        const h = y + 0.94;
        b.tube([x, h, z], [x + 0.631, h + 0.024, z], 0.046, black);
        for (const u of [x, x + 0.631])
          b.pole(u, y + 0.474, z, 0.041, 0.954, black);
      }
    }
  }
  nearby(b, bank, -45.48, -1.306, -47.717, 23);
  // Two acoustic doors and the large projection surface on the low side.
  b.box(-53.556, 1.469, -46.371, 0.211, 4.094, 13.437, black);
  b.box(-53.445, 1.443, -46.371, 0.039, 3.662, 13.044, white);
  for (const z of [-51.721, -40.969]) {
    b.pole(-52.927, low + 0.619, z, 0.048, 1.223, black);
    b.box(-52.927, low + 1.53, z, 0.235, 0.626, 0.344, black);
    b.pole(-52.927, low + 0.029, z, 0.481, 0.063, black);
    b.walls.between(-3.642, -1.291).rect(-52.927, z, 0.356, 0.477);
  }
  b.pole(-50.764, low + 0.572, -45.149, 0.169, 1.123, aluminium);
  b.box(-50.764, low + 0.023, -45.149, 0.432, 0.046, 0.471, black);
  b.box(-50.799, low + 1.132, -45.149, 0.447, 0.051, 0.638, black, 0, 0, 0.112);
  b.walls.between(-3.591, -1.62).rect(-50.764, -45.149, 0.472, 0.672, false);
  b.sign(-31.894, 1.64, -41.179, 0.862, 0.316, PI / 2, "1103A");
  b.sign(
    -31.894,
    1.386,
    -41.18,
    0.863,
    0.166,
    PI / 2,
    "0101   ·   1102   ·   1103",
  );
  b.sign(-38.317, 1.676, -40.579, 0.681, 0.298, 0, "1103");
  b.sign(-40.09, 2.761, -40.801, 0.516, 0.257, PI, "EXIT", "#23764c");
  for (const z of [-52.662, -49.494, -46.331, -43.171, -40.007]) {
    b.box(-45.421, 4.331, z, 16.576, 0.436, 0.191, 0xb7aa93);
    b.box(-45.421, 4.029, z, 14.771, 0.083, 0.117, white, 0, 0, 0, t.lit);
  }
  b.box(-46.681, 4.089, -39.412, 13.802, 0.865, 1.512, white);
}
