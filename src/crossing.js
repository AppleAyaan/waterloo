import * as T from "three";
import { PI, textures as t } from "./build";
import { facets } from "./landmarks";
const silver = 0xbabdb7,
  soffit = 0x999b95,
  graphite = 0x303a40,
  ivory = 0xe2dfd3;

// Glass link from the brick E3 stair tower to the E5 atrium. Sweep each
// panel around the actual bend, including the reveal under the sill.
export function skywalk(b) {
  const glass = t.atrium.clone();
  glass.opacity = 0.65;
  glass.color.set(0x5281a3);
  glass.envMapIntensity = 1.34;
  const deck = 7.22;
  const points = [];
  for (let i = 0; i <= 38; i++)
    points.push([307 + (54.1 * i) / 38, 31.61 - (11.52 * i) / 38]);
  const start = points.at(-1),
    control = [370.09, 18.28],
    end = [370.13, 8.12];
  for (let j = 1; j <= 12; j++) {
    const r = j / 12;
    points.push(
      start.map(
        (v, k) =>
          v * (1 - r) ** 2 + 2 * r * (1 - r) * control[k] + r * r * end[k],
      ),
    );
  }
  const pt = (i, d) => {
    const a = points[Math.max(0, i - 1)],
      q = points[Math.min(i + 1, points.length - 1)];
    const dx = q[0] - a[0],
      dz = q[1] - a[1],
      w = Math.hypot(dx, dz);
    return [points[i][0] - (dz * d) / w, points[i][1] + (dx * d) / w];
  };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      c = points[i];
    const across = (d, y, w, h, col, m) =>
      b.line(pt(i - 1, d), pt(i, d), y, w, h, col, m);
    b.floor(
      [pt(i - 1, -2.03), pt(i - 1, 2.03), pt(i, 2.03), pt(i, -2.03)],
      deck,
      t.stone,
    );
    across(0, deck + 0.19, 4, 0.33, soffit);
    across(0, deck + 4.19, 4.09, 0.16, ivory);
    b.line(pt(i, -2), pt(i, 2), deck - 0.012, 0.027, 0.022, graphite);
    across(0, deck - 0.013, 0.026, 0.019, graphite);
    if (i % 2 === 0) across(0, deck + 4.055, 0.21, 0.07, ivory, t.lit);
    const angle = -Math.atan2(c[1] - a[1], c[0] - a[0]);
    for (const s of [-1, 1]) {
      const r = s * 2.02;
      b.wall(pt(i - 1, r), pt(i, r), deck + 0.96, 2.73, glass);
      across(r, deck + 0.53, 0.106, 1.06, 0x274660, t.painted);
      across(r, deck + 3.96, 0.115, 0.55, 0x254760, t.painted);
      for (let h of [0, 4.26])
        across(r, deck + h, 0.174, 0.082, silver, t.zinc);
      across(s * 1.72, deck + 1.43, 0.062, 0.073, graphite);
      across(s * 1.92, deck + 1.08, 0.097, 0.07, 0x778d9a);
      const [x, z] = pt(i, r);
      b.box(x, deck + 2.12, z, 0.059, 4.24, 0.19, silver, angle, 0, 0, t.zinc);
    }
  }
  for (const [x, z] of [
    [328.17, 27.1],
    [359.6, 20.38],
    [368.68, 14.08],
  ]) {
    b.pole(x, deck / 2, z, 1.32, deck, 0xbcb6ab);
    b.pole(x, deck - 0.14, z, 1.51, 0.25, graphite);
    b.pole(x, 0.12, z, 1.53, 0.24, 0x88877e);
    for (let y = 1.22; y < deck; y += 1.22)
      b.pole(x, y, z, 1.326, 0.018, 0x858278);
    b.contact(x, z, 4.25, 4.25);
    b.walls.add([x, z], [x, z], 0.68);
  }
  // Crosswalk just south of the span and pedestrian cut-through to Laurel Trail.
  for (let i = -5; i <= 5; i++)
    b.box(
      321.05 + i * 0.567,
      0.046,
      32.07 - i * 0.181,
      0.296,
      0.012,
      3.04,
      0xddd9c9,
      0.311,
    );
  for (const sign of [-1, 1]) {
    const x = 321.1 + sign * 4.23,
      z = 32 - sign * 1.37;
    b.pole(x, 1.47, z, 0.073, 2.94, 0x767c7c);
    b.box(x, 2.61, z, 0.65, 0.65, 0.053, 0xcad846, 0.314, 0, PI / 4);
    b.panel(x + 0.012, 2.61, z + 0.039, 0.55, 0.55, 0.314, (g, w, h) => {
      g.fillStyle = "#212628";
      g.beginPath();
      g.arc(272, 99, 40, 0, PI * 2);
      g.fill();
      g.strokeStyle = "#212628";
      g.lineWidth = 32;
      g.lineCap = "round";
      for (const p of [
        [
          [185, 417],
          [234, 277],
          [278, 157],
        ],
        [
          [244, 272],
          [328, 405],
        ],
        [
          [145, 247],
          [263, 167],
          [358, 265],
        ],
        [
          [92, 448],
          [414, 448],
        ],
      ]) {
        g.beginPath();
        p.forEach(([u, v]) => g.lineTo(u, v));
        g.stroke();
      }
    });
  }
  // Red hydrant seen from the Ring Road approach.
  b.pole(330.41, 0.46, 36.74, 0.264, 0.91, 0xb0291d);
  b.pole(330.41, 0.69, 36.74, 0.172, 0.59, 0xa21d17, 0, 0, PI / 2);
  for (const y of [0.18, 0.83, 0.92])
    b.pole(330.41, y, 36.74, 0.343, 0.065, 0xd1402b);
  b.pole(330.41, 0.996, 36.74, 0.114, 0.099, 0xe5aa52);
  for (const [x, z] of [
    [321, -6],
    [334, 54],
    [340, 69],
    [349, 87],
    [356, 106],
    [310, -38],
  ]) {
    b.contact(x, z, 3.46, 3.46);
  }
  // Two track crossings. The walk surface finishes flush with the rails.
  for (const [x, z, a] of [
    [347.42, 36.37, 0.185],
    [330.38, -31.79, 0.016],
  ]) {
    b.box(x, 0.13, z, 15.2, 0.037, 3.55, 0xb8b0a2, a);
    for (let s of [-1, 1]) {
      const u = x + s * 7.42,
        v = z - s * 7.42 * Math.sin(a) + s * 2.12;
      b.pole(u, 1.5, v, 0.125, 3, steel);
      b.box(u, 0.54, v, 0.61, 0.99, 0.48, 0x8c9191);
      for (let k of [-1, 1]) {
        b.box(u, 2.88, v, 1.37, 0.19, 0.044, ivory, PI / 2, 0, k * 0.65);
        b.pole(u, 2.16, v + k * 0.26, 0.427, 0.211, graphite, 0, 0, PI / 2);
        b.pole(u, 2.16, v + k * 0.26, 0.242, 0.217, 0x761c15, 0, 0, PI / 2);
      }
    }
  }
}
const steel = 0x737b7e;
export function engineeringWest(b) {
  // The large opening in the folded rainscreen is centred on the stair landing.
  facets(b, [368.11, 8.28], [365.14, -32.37], 23.1, true);
  facets(b, [365.14, -32.37], [363.96, -80.68], 23.1, true);
  b.box(364.32, 23.47, -40, 1.23, 1.04, 71, graphite, 0.047);
  const top = 3.12;
  for (const s of [-1, 1]) {
    const a = -32.25 + s * 4.72,
      c = -32.25 + s * (s === 1 ? 34 : 39);
    const x = (z) => 365.14 + (z + 32.37) * 0.047;
    b.walls.add([x(c) - 7.33, c], [x(c), c]);
    b.face(
      [
        [x(a), top, a],
        [x(c), top, c],
        [x(c) - 7.33, 0.014, c],
        [x(a) - 7.33, 0.014, a],
      ],
      t.grass,
      [
        [0, 0],
        [c - a, 0],
        [c - a, 8],
        [0, 8],
      ],
    );
    for (let i = 0; i < 7; i++) {
      const z = a + s * (1 + i * 4);
      b.pole(x(z) - 0.9, top + 0.34, z, 0.058, 1.16, graphite);
    }
    b.line(
      [x(a) - 0.9, a],
      [x(a) - 0.9, c],
      top + 0.86,
      0.054,
      0.062,
      graphite,
    );
  }
  for (let i = 0; i < 18; i++) {
    const y = ((i + 1) * top) / 18,
      x = 357.4 + i * 0.424;
    b.box(x, y / 2, -32.25, 0.426, y, 9.45, 0xbab8ac);
    b.box(x - 0.197, y, -32.25, 0.046, 0.016, 9.45, 0x817e78);
  }
  for (let z of [-36.81, -32.25, -27.69]) {
    b.walls.add([357.04, z], [364.88, z], 0.051, false);
    b.tube([357.04, 0.9, z], [364.88, 4.1, z], 0.065, steel);
    for (let j = 0; j <= 5; j++)
      b.pole(357.18 + j * 1.51, 0.49 + j * 0.62, z, 0.047, 1.03, steel);
  }
  for (let z = -35.71; z < -28; z += 1.21) {
    b.box(365, 4.38, z, 0.58, 2.52, 1.19, graphite);
    b.box(364.68, 4.41, z, 0.081, 2.29, 1.04, 0x648295, 0, 0, 0, t.glass);
    b.box(364.62, 4.27, z, 0.092, 0.064, 0.96, silver);
  }
  b.sign(364.42, 6.1, -32.27, 7.3, 0.52, -PI / 2, "ENGINEERING 5", "#1b292e");
}
