import * as T from "three";
import { PI, textures as t } from "./build";
const dark = 0x353a3a,
  white = 0xe1dfd5,
  bronze = 0x746b60;

function core(b, x, z) {
  // Twin exposed board-formed stair shafts, with a vertical reveal.
  for (const [offset, w, h] of [
    [-1.78, 4.23, 27.9],
    [2.45, 3.16, 26.1],
  ]) {
    const u = x + offset;
    const corners = [
      [u - w / 2, z + 4.8],
      [u + w / 2, z + 4.8],
      [u + w / 2, z - 4.8],
      [u - w / 2, z - 4.8],
    ];
    for (let i = 0; i < 4; i++)
      b.wall(corners[i], corners[(i + 1) % 4], 0, h, t.stone);
    b.box(u, h, z, w + 0.12, 0.19, 9.71, 0x8b9390);
  }
  b.box(x, 13, z, 3, 26, 8.5, dark);
  for (let i = 1; i <= 6; i++)
    b.box(x + 0.56, i * 3.7, z + 4.35, 0.82, 1.01, 0.29, 0x90887c);
  b.walls.rect(x, z, 8.09, 9.6);
}
function tie(b, x, z) {
  const satin = new T.MeshStandardMaterial({
    color: 0xe0427e,
    roughness: 0.6,
    side: T.DoubleSide,
  });
  // Add a centre fold and two smaller pleats, anchored to cables at the parapet.
  const bands = [
    [24.5, 0.98],
    [23.34, 0.54],
    [22.7, 0.565],
    [19, 0.93],
    [15.1, 1.34],
    [13.8, 1.46],
    [12.33, 0],
  ];
  const pts = bands.map(([y, r], j) =>
    [-1, -0.57, 0, 0.32, 1].map((k, i) => [
      x + k * r + 0.04 * Math.sin(j),
      y,
      z + (i % 2 ? 0.02 : 0.093) + 0.06 * Math.sin(j * 3.1 + i),
    ]),
  );
  for (let j = 1; j < pts.length; j++)
    for (let i = 1; i < 5; i++) {
      b.face(
        [pts[j - 1][i - 1], pts[j - 1][i], pts[j][i], pts[j][i - 1]],
        satin,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
    }
  for (const s of [-1, 1])
    b.tube([x + s * 0.69, 24.48, z], [x + s * 0.77, 28, z], 0.019, 0xa6a08d);
}
export function math(b) {
  b.box(60.5, 5.83, -105, 56, 11.66, 74, dark);
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2,
      s = Math.sin(a),
      c = Math.cos(a),
      w = j % 2 ? 80 : 63,
      d = j % 2 ? 31.5 : 40;
    const at = (u, v) => [60.5 + c * u + s * v, -105 - s * u + c * v];
    const piece = (u, y, v, W, H, D, color, r = 0, mat) => {
      const [x, z] = at(u, v);
      b.box(x, y, z, W, H, D, color, a, r, 0, mat);
    };
    const band = (y, h, depth, offset = 0) =>
      b.wall(
        at(offset - w / 2, depth),
        at(w / 2 - offset, depth),
        y,
        h,
        t.stone,
      );
    band(11.7, 10.8, d);
    for (let y of [14.42, 18.61]) {
      piece(0, y, d + 0.02, w - 3.6, 2.83, 0.17, 0x817974, 0, t.windows);
      piece(0, y - 1.46, d + 0.33, w - 3.4, 0.16, 0.71, bronze);
      const n = Math.round((w - 3.5) / 1.49);
      for (let i = 0; i < n; i++) {
        const u = (w - 3.5) * ((i + 0.5) / n - 0.5);
        piece(u, y, d + 0.34, 0.53, 2.83, 0.68, white, -0.105);
        piece(u + 0.51, y, d + 0.135, 0.063, 2.74, 0.12, bronze);
      }
    }
    piece(0, 22.47, d, w + 0.1, 0.14, 0.21, bronze);
    piece(0, 11.71, d - 1.68, w, 0.28, 3.44, 0x776e61);
    band(4.05, 2.01, d - 1, 2);
    band(8, 2.48, d - 1, 2);
    for (const y of [3.93, 6.11, 7.98, 10.48])
      piece(0, y, d - 1, w - 4, 0.13, 0.36, bronze);
    for (let i = 3.5; i < w; i += 7) {
      piece(i - w / 2, 5.78, d - 1.69, 1.13, 11.56, 2.79, 0x9f9482);
      b.wall(
        at(i - w / 2 - 0.57, d - 0.28),
        at(i - w / 2 + 0.57, d - 0.28),
        0,
        11.53,
        t.stone,
      );
    }
  }
  b.box(60.5, 22.41, -105, 63, 0.17, 80, bronze);
  for (const x of [38.5, 82.5]) for (const z of [-62, -144]) core(b, x, z);
  tie(b, 80.72, -57.11);
  for (let y of [1.65, 6.66]) {
    b.wall([42, -57.1], [79, -57.1], y - 1.65, 3.3, t.windows);
    for (let x = 42; x < 79; x += 1.5) b.box(x, y, -57, 0.081, 3.3, 0.16, dark);
    b.box(60.5, y + 1.6, -58, 37, 0.22, 2.72, dark);
  }
  for (const y of [3.3, 8.3])
    b.wall([42, -56.81], [79, -56.81], y, 1.73, t.stone);
  for (let x = 44; x < 79; x += 7)
    b.box(x, 4.98, -56.94, 0.47, 10, 0.53, 0x9c9385);
  b.box(63, 3.07, -55.9, 9.37, 0.31, 2.47, dark);
  b.sign(63, 3.52, -56.7, 6.46, 0.55, 0, "Mathematics & Computer", "#262528");
  for (let x = 59; x <= 67; x += 2)
    b.box(x, 2.89, -55.34, 0.95, 0.04, 0.15, white, 0, 0, 0, t.lit);
  b.floor(
    [
      [55, -57],
      [72, -57],
      [70, -51],
      [63, -38],
      [61, -38],
      [58, -51],
    ],
    0.03,
    t.path,
  );
}

export function m4(b) {
  // Ribbon of glazing with a continuous radiused corner towards Davis.
  const corners = [
    [105, -100.61],
    [166.3, -100.61],
  ];
  for (let i = 1; i <= 10; i++)
    corners.push([
      166.3 + 2.7 * Math.sin((i * PI) / 20),
      -103.31 + 2.7 * Math.cos((i * PI) / 20),
    ]);
  corners.push([169, -140.4], [105, -140.4], [105, -100.61]);
  b.floor(corners, 13.1, t.stone);
  for (let j = 1; j < corners.length; j++) {
    const a = corners[j - 1],
      q = corners[j],
      dx = q[0] - a[0],
      dz = q[1] - a[1],
      w = Math.hypot(dx, dz);
    b.wall(a, q, 0, 13.1, t.atrium);
    const n = Math.ceil(w / 1.55);
    for (let i = 0; i < n; i++) {
      const x = a[0] + (dx * i) / n,
        z = a[1] + (dz * i) / n;
      if (w < 1 && j % 3) continue;
      b.box(x, 6.5, z, 0.1, 13, 0.19, dark, -Math.atan2(dz, dx));
    }
    for (const [y, h] of [
      [0.19, 0.36],
      [3.96, 0.86],
      [8.53, 0.22],
      [13.08, 0.26],
    ])
      b.line(a, q, y, 0.4, h, dark);
  }
  for (let y of [3.87, 8.54, 12.94]) {
    b.box(136, y, -120, 60, 0.3, 36, white);
    for (let x = 109; x < 167; x += 4)
      b.box(x, y - 0.21, -120, 0.13, 0.095, 35, white, 0, 0, 0, t.lit);
  }
  for (let x = 108; x < 168; x += 5.68)
    for (let z = -103; z > -140; z -= 5.8) b.pole(x, 6.5, z, 0.41, 13, white);
  b.box(136, 6.5, -120.5, 45, 13, 24, 0xba9b7f);
  b.box(134.5, 17.63, -122, 59, 9.1, 37, white);
  for (let x = 106; x < 164; x += 1.51) {
    b.box(x, 17.66, -103.45, 1.48, 9.14, 0.22, 0xbfb7aa);
    if (x < 153)
      for (let y of [15.6, 18.8])
        b.box(x, y, -103.32, 0.55, 1.64, 0.12, 0x4d5352, 0, 0, 0, t.windows);
  }
  for (let z = -104; z > -140; z -= 1.52)
    b.box(164.01, 17.63, z, 0.18, 9.13, 1.49, 0xb4afa2);
  for (let [x, y, z, w] of [
    [134.5, 22.21, -103.34, 59.34],
    [134.5, 13.14, -103.34, 59.34],
  ])
    b.box(x, y, z, w, 0.19, 0.29, white);
  b.sign(
    159,
    3.98,
    -100.38,
    12,
    0.75,
    0,
    "F A C U L T Y   O F   M A T H E M A T I C S",
    "#272e31",
  );
  for (let j = 0; j < 16; j++) {
    const x = 107 + j * 4;
    b.box(x, 0.97, -98.4, 4, 1.94, 0.08, j % 5 === 1 ? 0x242725 : 0x42554f);
    b.pole(x - 2, 1.06, -98.4, 0.067, 2.12, 0x99938a);
    if (j % 5 === 1)
      b.sign(
        x,
        1,
        -98.34,
        3.98,
        1.17,
        0,
        "M4   /   MATHEMATICS 4",
        "#202223",
        "#ffca37",
      );
    if (j % 3 === 0) {
      b.pole(x, 0.1, -97.68, 0.69, 0.2, dark);
      for (let i = 0; i < 5; i++)
        b.pole(
          x,
          0.265 + 0.158 * i,
          -97.68,
          0.56 - i * 0.027,
          0.16,
          i % 2 ? 0x383531 : 0xee5c17,
        );
    }
  }
  b.walls.add([105, -98.4], [169, -98.4]);
}
