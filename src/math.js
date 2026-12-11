import { PI, textures as t } from "./build";
const dark = 0x353a3a,
  white = 0xe1dfd5;

export function math(b) {
  // Only the approach and collision are authored here. See models/MC.blend.
  b.walls.rect(60, -150.03, 11.3, 5.74);
  for (const z of [-74.42, -71.38, -68.37])
    b.walls.add([28.73, z], [35.59, z], 0.076, false);
  b.floor(
    [
      [61.21, -58.84],
      [65.78, -58.84],
      [65.48, -53.52],
      [62.52, -53.62],
    ],
    0.029,
    t.path,
  );
  for (const [x, z, w, d] of [
    [63.44, -58.45, 8.2, 4.52],
    [28.84, -81.41, 13, 16],
    [31, -71.38, 11, 8],
    [89, -80.37, 9, 13],
  ])
    b.contact(x, z, w, d);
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
