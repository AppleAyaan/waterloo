import { PI, bounds, textures as t } from "./build";
const cap = 0x394447,
  champagne = 0xcbbda6,
  scarlet = 0xc82d30,
  teal = 0x33575d;
// Low metal-clad lecture wings. The perimeter windows tuck below the horizontal fascia.
function pavilion(b, p, levels) {
  const h = levels * 3.91;
  b.floor(p, h, t.stone);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      c = p[i],
      dx = c[0] - a[0],
      dz = c[1] - a[1],
      w = Math.hypot(dx, dz);
    if (w < 0.07) continue;
    const rot = -Math.atan2(dz, dx);
    const panel = (u, y, width, height, d, col, m) =>
      b.box(
        a[0] + (dx * u) / w,
        y,
        a[1] + (dz * u) / w,
        width,
        height,
        d,
        col,
        rot,
        0,
        0,
        m,
      );
    b.wall(a, c, 0, h, t.stone);
    for (let j = 0; j < levels; j++) {
      const y = j * 3.91;
      panel(w / 2, y + 0.16, w, 0.32, 0.13, 0x877c69);
      panel(w / 2, y + 3.18, w, 1.33, 0.14, champagne, t.zinc);
      for (let k = 0; k < 6; k++)
        panel(w / 2, y + 2.58 + k * 0.215, w, 0.018, 0.152, 0x877f74);
      const n = Math.max(1, Math.round(w / 1.29)),
        span = w / n;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * span;
        if (
          w > 2.4 &&
          ((j > 0 && k % 4 < 2) ||
            (j === 0 && k >= Math.floor(n * 0.16) && k < Math.ceil(n * 0.68)))
        ) {
          panel(u, y + 1.43, span - 0.025, 2.22, 0.18, 0x423d34);
          panel(u, y + 1.44, span - 0.108, 2.1, 0.19, 0x9a927a, t.windows);
          panel(u, y + 0.36, span, 0.055, 0.32, 0xb8aa93);
        } else {
          panel(u, y + 1.42, span - 0.015, 2.19, 0.14, 0xc6b697, t.zinc);
          for (let l = 0; l < 4; l++)
            panel(
              u + span * (l / 4 - 0.5),
              y + 1.42,
              0.018,
              2.18,
              0.166,
              0xa89880,
            );
        }
      }
    }
    panel(w / 2, h, w + 0.08, 0.19, 0.35, cap, t.zinc);
    for (let k = 0; k < w; k += 1.3)
      panel(k, h - 0.7, 0.014, 1.4, 0.158, 0x716a63);
  }
}
// Extruded round elbow in the transverse section, continuous with the vertical riser.
function duct(b, x, z, side) {
  const R = 4.9;
  const at = (a) => [x + side * R * Math.cos(a), 10.5 + R * Math.sin(a), z];
  b.pole(x + side * R, 5.25, z, 0.78, 10.5, teal, 0, 0, 0, t.painted);
  for (let i = 0; i < 24; i++) {
    const a = (i * PI) / 48,
      c = ((i + 1) * PI) / 48;
    b.tube(at(a), at(c), 0.78, teal);
    if (i % 6 === 0) b.tube(at(a), at(a + 0.023), 0.89, 0x29454a);
  }
  for (let y of [3.7, 8.95]) b.pole(x + side * R, y, z, 0.96, 0.15, cap);
}
function portico(b, x, side) {
  const post = (u, z, h, d) => {
    b.pole(u, h / 2, z, d, h, scarlet, 0, 0, 0, t.painted);
    b.pole(u, 0.14, z, d + 0.15, 0.28, 0x9d9484);
    for (let y = 0.46; y < h; y += 3.28) {
      b.pole(u, y, z, d + 0.084, 0.066, 0x851c23);
      b.pole(u, y + 0.048, z, d + 0.105, 0.03, scarlet);
    }
  };
  for (const s of [-1, 1]) {
    const z = -106 + s * 3.45,
      u = x + side * 5.14;
    post(u, z, 3.89, 0.19);
    post(x + 0.48 * side, z, 8.87, 0.21);
    b.tube([u, 3.59, z], [x + 0.51 * side, 6.14, z], 0.104, scarlet);
    b.tube([u, 3.59, z], [x + 0.51 * side, 5.34, z], 0.05, 0x553a37);
    b.box(x + side * 2.82, 3.41, z, 5.56, 0.29, 0.25, scarlet);
    b.pole(u, 3.58, z, 0.33, 0.106, 0xb74941);
    b.walls.add([u, z], [u, z], 0.1);
  }
  b.box(x + side * 2.76, 3.29, -106, 5.57, 0.19, 7.1, 0x5c4b43);
  b.box(x + side * 5.52, 3.42, -106, 0.15, 0.33, 7.2, scarlet);
  for (let z = -109.2; z < -102.6; z += 0.41)
    b.box(x + side * 2.74, 3.18, z, 5.48, 0.045, 0.031, 0x302c28);
  for (let z of [-108.5, -106, -103.5])
    b.box(x + side * 3, 3.15, z, 1.2, 0.046, 0.21, 0xffeec6, 0, 0, 0, t.lit);
  for (let z of [-113, -100.4]) {
    post(x + side * 2.03, z, 10.26, 0.32);
    b.tube([x, 7.75, z], [x + side * 2.03, 7.75, z], 0.135, scarlet);
  }
}
// Both approaching views show the exposed floors and the diagonal yellow rails through the glazing.
export function davis(b, data) {
  for (const [m, f, p] of data.dc) {
    if (m === "glass" && bounds(p)[0] < 210) continue;
    if (m === "glass") {
      b.floor(p, 10, t.stone);
      for (let i = 1; i < p.length; i++)
        b.wall(p[i - 1], p[i], 0, 10, t.windows);
    } else pavilion(b, p, +f);
  }
  for (const side of [-1, 1]) {
    const X = 216.2 + side * 16.2,
      x = X + 5 * side;
    const curve = (a) => [X + side * 5 * Math.cos(a), 10.5 + 5 * Math.sin(a)];
    for (let k = 0; k <= 12; k++) {
      const [a, y] = curve((k * PI) / 24),
        [u, v] = k ? curve(((k - 1) * PI) / 24) : [a, 0];
      b.face(
        [
          [a, y, -156.5],
          [a, y, -35.8],
          [u, v, -35.8],
          [u, v, -156.5],
        ],
        t.atrium,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
      if (k % 2 === 0) b.box(a, y, -96.15, 0.073, 0.074, 120.71, 0x9aa9a0);
      for (let j = 0; j <= 68; j++) {
        const z = -156.48 + j * 1.774;
        if (k === 0) b.box(a, 5.25, z, 0.147, 10.5, 0.069, 0xa4b3ac);
        else
          b.box(
            (a + u) / 2,
            (y + v) / 2,
            z,
            Math.hypot(a - u, y - v),
            0.073,
            0.073,
            0xb8c4be,
            0,
            0,
            Math.atan2(v - y, u - a),
          );
      }
    }
    for (let i = 1; i < 8; i++)
      b.box(x, i * 1.31, -96.15, 0.102, 0.058, 120.68, 0x9faea8);
    for (let z of [-149, -129, -110, -85, -62, -42])
      duct(b, X + side * 0.65, z, side);
    portico(b, x, side);
    for (let i = 0; i < 4; i++) {
      const y = 3.5 + i * 3.05;
      b.box(x - side * 6, y, -96.15, 8, 0.225, 120.5, 0x7a8984);
      b.box(x - side * 2, y - 0.115, -96.15, 0.18, 0.34, 120.5, 0xb9bdb0);
      b.box(x - side * 2, y + 1.02, -96.15, 0.08, 0.075, 120.5, 0xe99d32);
      for (let z = -155; z < -36; z += 1.2)
        b.box(x - side * 2, y + 0.54, z, 0.038, 1.01, 0.039, cap);
      for (let k = 0; k < 30; k++) {
        const z = -154 + k * 4;
        b.box(
          x - side * 5.2,
          y - 0.24,
          z,
          0.17,
          0.064,
          2.5,
          0xfff0cd,
          0,
          0,
          0,
          t.lit,
        );
        b.pole(x - side * 3.72, y - 0.14, z, 0.135, 3, 0x1a7177, 0, PI / 2);
        b.box(
          x - side * 7.86,
          y + 1.48,
          z,
          0.18,
          2.78,
          3.74,
          k % 3 === 0 ? 0x658281 : 0x2c464b,
        );
      }
    }
    for (let j = 0; j < 3; j++)
      for (let s of [1, -1]) {
        const z = -114.5 - s * 1.32,
          y = 3.55 + j * 3.05;
        b.box(
          x - side * (3.2 + j * 0.44),
          y + 1.52,
          z,
          0.96,
          0.26,
          6.88,
          0xe1b95b,
          0,
          s * 0.46,
        );
        b.tube(
          [x - side * (2.66 + j * 0.44), y + 0.96, z + 3 * s],
          [x - side * (2.66 + j * 0.44), y + 4, z - 3 * s],
          0.08,
          0xf1b935,
        );
      }
    for (let z = -154; z < -35; z += 5.93)
      b.pole(x - side * 1.84, 6.82, z, 0.22, 13.64, teal);
  }
  b.box(216.2, 6.62, -96.15, 16.6, 13.24, 120.35, 0x233839);
  b.box(216.2, 15.43, -96.15, 32.4, 0.14, 120.65, 0x5f7e84);
  for (let z of [-156.5, -35.8]) {
    b.wall([195, z], [237.4, z], 0, 10.5, t.windows);
    b.wall([200, z], [232.4, z], 10.5, 5, t.windows);
    for (let i = 0; i <= 24; i++)
      b.box(195.1 + i * 1.757, 5.25, z, 0.082, 10.5, 0.17, 0xaab9ae);
    for (let i = 0; i <= 8; i++)
      b.box(216.2, 1.31 * i, z, 42.4, 0.067, 0.14, 0xacbeba);
  }
  // Freestanding red vents by the bike corral
  for (let j = 0; j < 4; j++) {
    const x = 254.4 - j * 0.73,
      z = -114.8,
      h = 6.35 - j * 0.64;
    b.pole(x, h / 2, z, 0.42, h, scarlet, 0, 0, 0, t.painted);
    for (let y = 0.38; y < h; y += 2.22) b.pole(x, y, z, 0.5, 0.063, 0x9e2028);
    b.box(x, h * 0.46, z + 0.23, 0.31, h * 0.83, 0.092, 0xaabbaf);
    b.walls.add([x, z], [x, z], 0.21);
  }
}
