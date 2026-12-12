import * as T from "three";
import { PI, textures as t } from "./build";
import { bank, foot, rise, flights, north, south, stairs } from "./engineering";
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
  points.push([370.115, 6.63], [370.082, 5.14], [370.049, 3.633]);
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
  const center = (north + south) / 2,
    width = south - north;
  const concrete = 0xc4bcb0;
  function surface(a, c, d, e, m = t.path) {
    const vertices = [a, c, d, e];
    b.face(
      vertices,
      m,
      vertices.map(([x, y, z]) => [x, z + y * 0.34]),
    );
  }
  function retaining(a, c, cap = 0.12) {
    const [x, h, z] = a,
      [u, k, v] = c,
      length = Math.hypot(u - x, v - z);
    b.face(
      [
        [x, -0.04, z],
        [x, h + cap, z],
        [u, k + cap, v],
        [u, -0.04, v],
      ],
      t.stone,
      [
        [0, 0],
        [0, h + cap],
        [length, k + cap],
        [length, 0],
      ],
    );
    b.tube([x, h + cap, z], [u, k + cap, v], 0.118, concrete);
    b.walls.between(-0.65, 4.72).add([x, z], [u, v], 0.086);
  }
  function rail(a, c) {
    const [x, y, z] = a,
      [u, k, v] = c;
    b.tube([x, y + 0.97, z], [u, k + 0.97, v], 0.056, steel);
    const count = Math.ceil(Math.hypot(u - x, v - z) / 1.66);
    for (let j = 0; j <= count; j++) {
      const r = j / count;
      b.pole(
        x + r * (u - x),
        y + (k - y) * r + 0.461,
        z + (v - z) * r,
        0.049,
        1.055,
        steel,
      );
    }
    b.walls.between(-0.65, 4.72).add([x, z], [u, v], 0.037, false);
  }
  const tread = (from, to, z, w, h) => {
    b.box((from + to) / 2, h / 2, z, to - from, h, w, concrete);
    b.box(from + 0.039, h + 0.005, z, 0.05, 0.012, w - 0.09, 0x81796e);
  };
  for (const [a, c] of flights)
    for (let j = 0; j < 12; j++) {
      const x = a + j * 0.35;
      tread(x, x + 0.35, center, width, stairs(x + 0.35));
    }
  tread(355.08, 357.16, center, width, rise / 2);
  tread(361.36, 365.19, center, width, rise);
  const xs = [350.88, 355.08, 357.16, 361.36, 365.12];
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1],
      c = xs[i];
    // The retaining cheek ends at the glass. The diagonal footpath on its
    // north side remains at grade, all the way back to the service entrance.
    retaining([a, stairs(a), north - 0.08], [c, stairs(c), north - 0.08], 0.29);
    if (i !== 4)
      retaining(
        [a, stairs(a), south + 0.052],
        [c, stairs(c), south + 0.052],
        0.163,
      );
    for (const z of [
      north + 0.2,
      center - width / 6,
      center + width / 6,
      south - 0.2,
    ])
      if (i !== 4) rail([a, stairs(a), z], [c, stairs(c), z]);
  }
  // Paved base at the bike hoops and the lower north path.
  b.floor(
    [
      [348.35, -39.29],
      [353.82, -42.23],
      [357.98, -40.15],
      [360.82, -37.01],
      [350.88, -36.68],
    ],
    0.043,
    t.path,
  );
  for (let i = 0; i < 6; i++) {
    const x = 351.07 + i * 1.01;
    for (const z of [-38.24, -37.49]) b.pole(x, 0.448, z, 0.051, 0.81, steel);
    b.tube([x, 0.85, -38.24], [x, 0.85, -37.49], 0.053, steel);
    b.walls.between(-0.65, 4.72).add([x, -38.24], [x, -37.49], 0.035, false);
  }
  for (const x of [351.08, 352.1, 353.12, 354.14, 355.16]) {
    for (const z of [-27.28, -26.52]) b.pole(x, 0.436, z, 0.051, 0.81, steel);
    b.tube([x, 0.84, -27.28], [x, 0.84, -26.52], 0.053, steel);
    b.walls.between(-0.64, 1.17).add([x, -27.28], [x, -26.52], 0.043, false);
  }
  b.floor(
    [
      [333, -34.54],
      [347.65, -36.74],
      [350.88, -36.74],
      [350.88, -27.94],
      [347.65, -27.94],
      [333, -29.66],
    ],
    0.038,
    t.path,
  );
  for (let i = 1; i < bank.length; i++) {
    const section = ([z, l, h, r, y, e, west]) => [
      [west, h, z],
      [l, h, z],
      [r, y, z],
      [e, y, z],
    ];
    const a = section(bank[i - 1]),
      c = section(bank[i]);
    for (let j = 0; j < 3; j++)
      surface(a[j], c[j], c[j + 1], a[j + 1], j === 1 ? t.grass : t.path);
    retaining(a[0], c[0], 0.043);
    retaining(a[3], c[3], 0.08);
    if (i === bank.length - 1) rail(a[2], [361.215, 2.2, 12.79]);
    else rail(a[2], c[2]);
  }
  for (let i = 0; i < 16; i++) {
    const z = 17.1 + 1.135 * i,
      x = foot(z + 0.5675),
      h = 2 - i / 8;
    b.box(x, h / 2, z + 0.5675, 3.42, h, 1.135, concrete);
    b.box(x, h + 0.004, z + 1.086, 3.31, 0.009, 0.054, 0x81796e);
  }
  for (const s of [-1, 1]) {
    const a = [362.16 + 1.78 * s, 2, 17.1],
      c = [361.28 + 1.78 * s, 0, 35.26];
    retaining(a, c, 0.16);
    rail(a, c);
  }
  // Fill the narrow triangular return at the shared landing.
  b.floor(
    [
      [357.87, 17.1],
      [363.85, 17.1],
      [363.87, 17.16],
      [360.45, 17.16],
    ],
    1.996,
    t.path,
  );
  b.walls.between(-0.65, 4.72).add([357.87, 17.1], [360.45, 17.1], 0.05);
}
