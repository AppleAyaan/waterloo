import * as T from "three";
import { Build, textures as t, PI } from "./build";
import { auditorium, scienceFloors } from "./science-floor.js";

// A single bent shell. Stations from the raised lip over the seat pan,
// through the lumbar curve, to the rounded shoulders of the chair back.
export function swivelChair() {
  const profile = [
    [0.041, -0.266, 0.172, 0.043],
    [0.037, -0.248, 0.218, 0.029],
    [0.018, -0.136, 0.231, 0.023],
    [0, 0.044, 0.225, 0.019],
    [0.012, 0.119, 0.207, 0.018],
    [0.039, 0.164, 0.193, 0.022],
    [0.149, 0.182, 0.19, 0.027],
    [0.271, 0.205, 0.224, 0.033],
    [0.354, 0.234, 0.225, 0.034],
    [0.386, 0.243, 0.208, 0.027],
    [0.405, 0.243, 0.149, 0.021],
  ];
  const positions = [],
    indices = [];
  for (const [j, [y, z, w, r]] of profile.entries()) {
    // The moulded edge rolls under the seat. Each station describes
    // a closed transverse section rather than a double sided sheet.
    const prev = profile[Math.max(0, j - 1)],
      next = profile[Math.min(profile.length - 1, j + 1)];
    const a = Math.atan2(next[0] - prev[0], next[1] - prev[1]);
    for (const [i, [u, d]] of [
      [-w, 0.04],
      [-w * 0.79, r + 0.016],
      [w * 0.79, r + 0.016],
      [w, 0.04],
      [w * 0.981, -r],
      [-w * 0.981, -r],
    ].entries()) {
      positions.push(u, y + d * Math.cos(a), z - d * Math.sin(a));
      if (!j) continue;
      const k = 6 * (j - 1),
        n = (i + 1) % 6;
      indices.push(k + i, k + i + 6, k + n, k + n, k + i + 6, k + n + 6);
    }
  }
  const k = (profile.length - 1) * 6;
  for (let n = 1; n < 5; n++) indices.push(0, n, n + 1, k, k + n + 1, k + n);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}
export function lecture(b) {
  const [, g, m] = scienceFloors;
  const { front, back, rows, banks } = auditorium;
  const pitch = (back - front) / rows,
    step = (m - g) / (2 * rows);
  const charcoal = 0x323336,
    maple = 0xdebb81,
    facing = 0xc9a36d,
    metal = 0xabab9f,
    black = 0x171b22;
  const floor = (x, z, xx, zz, h) =>
    b.floor(
      [
        [x, z],
        [xx, z],
        [xx, zz],
        [x, zz],
      ],
      h,
      t.broadloom,
    );
  floor(-2.107, 68.621, 23.061, 70.274, m + 0.005);
  floor(-2.094, 54.403, 23.061, 57.045, g + 0.009);
  const seating = new Build(100);
  const chair = swivelChair();
  for (let j = 0; j < rows; j++) {
    const z = front + pitch * j,
      y = g + step * (j * 2 + 1);
    for (const [a, c] of [
      [3.19, 4.65],
      [9.69, 11.15],
      [16.19, 17.65],
    ]) {
      for (let s = 0; s < 2; s++) {
        const rise = y + s * step,
          edge = z + (s * pitch) / 2;
        b.box(
          (a + c) / 2,
          rise - step * 0.57,
          edge + pitch / 4,
          c - a,
          step * 1.14,
          pitch / 2,
          charcoal,
        );
        b.box(
          (a + c) / 2,
          rise + 0.004,
          edge + 0.022,
          c - a,
          0.008,
          0.044,
          0x938c7e,
        );
        floor(a, edge + 0.046, c, edge + pitch / 2, rise + 0.003);
      }
    }
    for (const [start, end] of banks) {
      const x = (start + end) / 2,
        w = end - start;
      b.box(x, y - 0.18, z + pitch / 2, w, 0.36, pitch, charcoal);
      floor(start, z, end, z + pitch, y + 0.004);
      // The first row keeps a clear place at the end of each outer table.
      const trimLeft = !j && start < 0,
        trimRight = !j && end > 20;
      const leg = (pos) =>
        seating.box(pos, y + 0.359, z + 0.192, 0.063, 0.733, 0.165, metal);
      leg(start + 0.059);
      leg(x);
      leg(end - 0.059);
      seating.box(x, y + 0.734, z + 0.194, w - 0.017, 0.061, 0.402, 0x474947);
      seating.box(x, y + 0.775, z + 0.194, w - 0.014, 0.026, 0.407, maple);
      seating.box(x, y + 0.564, z + 0.064, w - 0.034, 0.273, 0.038, facing);
      seating.box(x, y + 0.286, z + 0.214, w - 0.164, 0.094, 0.098, black);
      for (let i = trimLeft ? 1 : 0; i < (trimRight ? 7 : 8); i++) {
        const u = start + ((i + 0.5) * w) / 8;
        seating.shape(chair, u, y + 0.448, z + 0.578, 1, 1, 1, 0x555a61);
        seating.box(u, y + 0.301, z + 0.401, 0.065, 0.061, 0.393, black);
        seating.box(u, y + 0.376, z + 0.546, 0.082, 0.117, 0.084, black);
      }
    }
  }
  const room = seating.finish();
  room.userData.center = new T.Vector3(10.42, 3, 63.811);
  room.userData.range = 29;
  for (const part of room.children) part.castShadow = false;
  b.group.add(room);
  // Black line at the upper door, flush clock, lectern with a wedge
  // monitor and a gooseneck, and the skirting below the chalkboards.
  b.box(10.421, 6.629, 70.093, 2.587, 0.176, 0.069, metal);
  b.pole(12.247, 6.481, 69.858, 0.428, 0.069, 0xe3e1db, 0, PI / 2);
  b.box(12.245, 6.564, 69.817, 0.012, 0.177, 0.017, charcoal);
  b.box(12.308, 6.448, 69.815, 0.124, 0.019, 0.013, charcoal, 0, 0, -0.489);
  for (const [x, z, y, rotation] of [
    [10.421, 69.94, m, PI],
    [0.445, 54.534, g, 0],
    [19.683, 54.534, g, 0],
  ]) {
    b.sign(
      x,
      y + 2.779,
      z,
      0.385,
      0.158,
      rotation,
      "EXIT",
      "#a52022",
      "#fff4e8",
    );
  }
  b.sign(12.189, 5.516, 70.414, 0.731, 0.377, 0, "STC 1012");
  b.box(6.236, g + 0.519, 55.433, 2.286, 1.038, 0.689, 0x936e47);
  b.box(6.236, g + 1.061, 55.45, 2.438, 0.071, 0.794, charcoal);
  b.box(6.234, g + 0.544, 55.792, 2.217, 0.883, 0.042, maple);
  b.box(6.814, g + 1.215, 55.495, 0.113, 0.259, 0.118, charcoal);
  b.box(6.814, g + 1.415, 55.525, 0.598, 0.342, 0.054, black, 0, 0.265);
  b.box(6.814, g + 1.411, 55.481, 0.561, 0.303, 0.018, 0x3a434a, 0, 0.265);
  b.box(6.157, g + 1.108, 55.286, 0.621, 0.032, 0.271, 0x2a2b2c);
  b.tube(
    [5.302, g + 1.075, 55.554],
    [5.441, g + 1.461, 55.369],
    0.021,
    charcoal,
  );
  b.tube([5.441, g + 1.461, 55.369], [5.516, g + 1.476, 55.244], 0.043, black);
  b.box(10.151, g + 0.103, 54.441, 15.618, 0.206, 0.079, black);
}
