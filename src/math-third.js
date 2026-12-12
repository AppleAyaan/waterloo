import { PI, textures } from "./build";
// MC 03, south to the right and the SLC side at the bottom as on the
// Facilities sheet. The interior is in metres, centred at the lab block.
export function thirdFloor(b, { wall, table, zone }) {
  const burgundy = 0x7d2b4a;
  function mass(l, r, t, d) {
    wall((l + r) / 2, (t + d) / 2, r - l, d - t);
  }
  function door(x, z, a, title) {
    const s = Math.sin(a),
      c = Math.cos(a);
    function piece(dx, y, depth, w, h, d, color) {
      b.box(
        x + c * dx + s * depth,
        y,
        z - s * dx + c * depth,
        w,
        h,
        d,
        color,
        a,
      );
    }
    piece(0, 1.163, 0.041, 1.283, 2.326, 0.093, 0x423c35);
    piece(0, 1.113, 0.089, 1.114, 2.226, 0.088, 0x985432);
    piece(-0.245, 1.499, 0.14, 0.367, 0.815, 0.033, 0x272d35);
    piece(0.411, 1.038, 0.183, 0.208, 0.048, 0.137, 0xc7bda1);
    piece(0, 0.186, 0.154, 1.082, 0.287, 0.026, 0x97908a);
    b.sign(
      x + s * 0.051,
      2.634,
      z + c * 0.051,
      Math.min(4.8, Math.max(1.39, title.length * 0.163)),
      0.407,
      a,
      title,
      "#392431",
    );
  }
  // Bounded lecture/lab islands. 3086 and 3085 run uninterrupted either side.
  mass(-28.72, -16.8, -5.28, 3.38);
  mass(-16.8, -4.79, -5.28, 3.38);
  mass(-16.8, -4.79, 3.38, 12.04);
  mass(-4.21, 7.56, -5.28, 3.38);
  mass(-4.21, 7.56, 3.38, 12.04);
  mass(7.56, 19.55, -5.28, 12.04);
  for (const [x, label] of [
    [-26.26, "3018"],
    [-14.4, "3022"],
    [-1.93, "3027"],
    [15.72, "3003"],
  ])
    door(x, -5.28, PI, label);
  for (const [x, label] of [
    [-14.3, "3007"],
    [-2.92, "3005"],
    [16.68, "3003"],
  ])
    door(x, 12.04, 0, label);
  mass(-28.72, 19.55, 16.21, 24.64);
  for (const [x, label] of [
    [-26.56, "3011"],
    [-20.16, "3010"],
    [-13.47, "3008"],
    [-1.62, "3006"],
    [15.42, "3004"],
  ])
    door(x, 16.21, PI, label);
  mass(-28.72, 19.55, -17.7, -9.08);
  mass(-28.72, 19.55, -24.21, -19.57);
  door(-26.37, -9.08, 0, "3017   /   Help Centre");
  door(-12.66, -9.08, 0, "3026");
  door(13.35, -9.08, 0, "3034");
  door(16.21, -19.57, 0, "3038");
  mass(-40.22, -32.4, -24.21, 12.24);
  door(-32.4, -2.68, PI / 2, "3015");
  // 3102 projects in front of the 3089 stair. Leave the passage on
  // the north side clear from the double doors into gallery 3085.
  mass(-38.913, -33.891, 19.19, 24.65);
  mass(-38.913, -36.159, 16.787, 19.19);
  mass(-33.891, -30.9, 20.661, 24.65);
  mass(-31.642, -29.218, 16.348, 20.661);
  mass(-31.642, -28.72, 20.661, 24.65);
  door(-37.58, 16.787, PI, "3102");
  door(-34.878, 19.19, PI, "3089   /   Stairs");
  door(-30.466, 16.348, PI, "3071");
  b.sign(
    -35.02,
    2.91,
    12.261,
    3.27,
    0.385,
    0,
    "← SLC    |    3085 →",
    "#28262b",
  );
  // MC 3009 opens to 3085 across from the labs. Keep the actual shop
  // footprint and leave a continuous aisle in front of the counter.
  mass(-28.72, -28.39, 3.38, 12.04);
  mass(-18.97, -16.8, 6.23, 12.04);
  mass(-28.39, -27.49, 11.82, 12.04);
  mass(-25.64, -18.97, 11.82, 12.04);
  b.sign(
    -23.981,
    2.635,
    12.078,
    2.83,
    0.436,
    0,
    "3009   /   W Store",
    "#282628",
  );
  b.sign(-26.505, 2.494, 11.811, 1.49, 0.33, PI, "EXIT", "#245947");
  // Stair 3096 divides the lounge and C&D. Side openings on 3084.
  mass(30.63, 35.68, -4.55, 2.82);
  door(30.63, -1.84, -PI / 2, "3096");
  mass(35.68, 41.71, -9.83, 6.43);
  mass(30.66, 35.68, 2.82, 6.43);
  for (const [n, s] of [
    [-21.4, -16.3],
    [-14.03, -9.33],
    [-7, -4.44],
    [0.1, 2.95],
    [5.41, 10.28],
    [12.47, 14.17],
  ]) {
    wall(26.03, (n + s) / 2, 0.18, s - n, 0x8e8e8a, 1.02);
    b.box(
      26.03,
      2.27,
      (n + s) / 2,
      0.062,
      2.47,
      s - n,
      0x9dc2cc,
      0,
      0,
      0,
      textures.atrium,
    );
    for (let z of [n, s]) b.box(26.03, 1.86, z, 0.185, 3.72, 0.108, 0x34393a);
  }
  // View onto the porch balcony. The corridor reaches the vestibule
  // between 3070 and the open side of 3001.
  mass(29.53, 41.69, 14.17, 24.65);
  mass(26.03, 29.53, 14.17, 14.315);
  mass(29.411, 29.53, 14.17, 18.09);
  mass(21.264, 26.291, 18.07, 21.078);
  door(22.634, 18.07, PI, "3070");

  mass(26.03, 41.69, -24.66, -21.4);
  // The Faculty tour shows clusters of low upholstered chairs on grey
  // carpet, a dark window rail and the pink display case along the stair.
  b.box(33.86, 0.014, 10.28, 15.57, 0.025, 7.621, 0x454343);
  const blue = 0x31557c,
    red = 0x982b42,
    sand = 0xb49e75;
  for (const [x, z, a, c] of [
    [29.17, 7.94, 0.22, blue],
    [30.41, 7.96, 0.1, red],
    [31.42, 9.18, -1.38, sand],
    [29.36, 10.34, 2.87, sand],
    [30.43, 10.34, -2.96, blue],
    [34.17, 8.12, 0.1, sand],
    [35.33, 8.08, -0.22, red],
    [33.09, 9.24, 1.42, blue],
    [34.23, 10.54, 3.08, red],
    [35.52, 10.44, 3.39, sand],
    [39.54, 8.14, -0.55, blue],
    [38.26, 8.24, 0.17, red],
    [40.38, 9.4, -1.66, red],
    [38.74, 10.56, 3.02, blue],
    [37.22, 9.61, 1.88, sand],
    [31.72, 12.94, 3.18, red],
    [32.9, 12.88, 2.98, blue],
    [36.45, 12.91, 3.24, red],
  ]) {
    const s = Math.sin(a),
      k = Math.cos(a);
    const piece = (u, y, r, w, h, d, color, tilt = 0) =>
      b.box(x + k * u + s * r, y, z - s * u + k * r, w, h, d, color, a, tilt);
    piece(0, 0.36, 0, 0.879, 0.249, 0.797, c);
    piece(0, 0.478, 0.057, 0.706, 0.119, 0.653, c);
    piece(0, 0.683, -0.318, 0.86, 0.588, 0.191, c, -0.149);
    for (const side of [-1, 1]) {
      piece(side * 0.397, 0.577, 0.017, 0.113, 0.369, 0.739, c);
      for (const f of [-1, 1])
        piece(
          side * 0.336,
          0.155,
          f * 0.322,
          0.041,
          0.314,
          0.046,
          0xa9a498,
          -f * 0.233,
        );
    }
    b.walls.rect(x, z, 0.812, 0.772, false);
    b.contact(x, z, 1.82, 1.58, 0.044);
  }
  for (const [x, z] of [
    [29.81, 9.166],
    [34.81, 9.335],
    [38.93, 9.371],
  ]) {
    b.box(x, 0.433, z, 1.671, 0.082, 0.827, 0x80553a);
    b.box(x, 0.205, z, 1.308, 0.409, 0.647, 0x49392e);
    b.walls.rect(x, z, 1.65, 0.799, false);
  }
  for (const x of [28.41, 33.41, 38.41]) {
    b.box(x, 1.988, 14.001, 4.948, 3.602, 0.114, 0x393b41);
    for (const s of [-1, 1])
      b.box(
        x + s * 1.226,
        2.125,
        13.916,
        2.375,
        2.935,
        0.097,
        0x9fb9c3,
        0,
        0,
        0,
        textures.sidelight,
      );
    b.box(x, 0.855, 13.746, 5, 0.223, 0.313, 0x653d24);
  }
  for (const z of [7.85, 11.772])
    for (const x of [28.6, 32.3, 36.6, 40.11]) {
      b.pole(x, 3.242, z, 0.378, 0.063, 0x282623);
      b.pole(x, 3.202, z, 0.29, 0.033, 0xffffff, 0, 0, 0, textures.lit);
    }
  b.box(33.13, 1.67, 6.51, 3.56, 1.973, 0.173, 0x967358);
  b.panel(33.13, 1.67, 6.61, 3.383, 1.803, 0, (g, w, h) => {
    g.fillStyle = "#341e27";
    g.fillRect(0, 0, w, h);
    g.shadowColor = "#ff244a";
    g.shadowBlur = 19;
    g.fillStyle = "#ffe9d9";
    g.font = "54px Arial Narrow, sans-serif";
    g.textAlign = "center";
    for (const [i, line] of ["PAST", "PRESENT", "FUTURE"].entries())
      for (let j = 0; j < 2; j++) g.fillText(line, w / 2, 85 + i * 61);
  });
  b.panel(25.902, 1.805, -18.808, 4.879, 3.401, -PI / 2, (g, w, h) => {
    g.fillStyle = "#231f29";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#cc4787";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(183, 0);
    g.lineTo(72, h * 0.453);
    g.lineTo(149, h);
    g.lineTo(0, h);
    g.fill();
    g.fillStyle = "#b7a2bd";
    g.font = "bold 44px Arial";
    g.textAlign = "center";
    for (const [i, line] of ["WELCOME", "TO THE", "MATH", "C & D"].entries())
      g.fillText(line, 311, 78 + i * 65);
  });
  // Looking out from 3096 toward the MFCF labs.
  b.box(19.586, 1.709, -1.402, 0.079, 1.803, 6.65, 0x634635);
  b.panel(
    19.638,
    1.709,
    -1.402,
    6.49,
    1.649,
    PI / 2,
    (g, w, h) => {
      g.fillStyle = "#201c20";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#de4891";
      g.fillRect(0, 0, w, 7);
      g.font = "bold 17px Arial";
      g.fillStyle = "#fff";
      g.fillText("MATHEMATICS & COMPUTER    /    3", 18, 38);
      g.font = "16px Arial";
      g.fillText("←  Comfy Lounge     •     W Store", 18, 74);
      g.fillText("Math C&D     •     Help Centre   →", 246, 107);
    },
    768,
  );
  zone("Take a break in Comfy", 28.53, 10.57);
  table(30.06, -17.59);
  table(36.48, -17.59);
  table(30.06, -12.87);
  b.box(26.005, 2.923, 7.823, 0.147, 0.568, 4.491, 0x6d2142);
  b.sign(
    25.9,
    2.923,
    7.823,
    4.43,
    0.541,
    -PI / 2,
    "3001    Comfy Lounge",
    "#892a56",
  );
  b.box(26.005, 2.923, -11.812, 0.147, 0.568, 4.191, 0x6d2142);
  b.sign(
    25.9,
    2.923,
    -11.812,
    4.13,
    0.541,
    -PI / 2,
    "3002    Math C&D",
    "#892a56",
  );
  // Noticeboards along the lab corridor.
  for (const [x, title, color] of [
    [-22.15, "MathSoc", burgundy],
    [-9.08, "WiCS", 0x54275e],
    [3.32, "mathNEWS", 0x32313e],
    [11.42, "CSC", 0x25415e],
  ]) {
    b.box(x, 1.509, 16.12, 3.12, 1.572, 0.127, 0x5f4436);
    b.box(x, 1.511, 16.04, 3.01, 1.462, 0.064, 0xb48662);
    for (const [u, h, w, paper] of [
      [-0.973, 1.6, 0.664, 0xfdfbee],
      [0, 1.406, 0.788, 0xf9bdca],
      [0.899, 1.618, 0.562, 0xf4dd8b],
    ]) {
      b.box(x + u, h, 15.989, w, 0.838, 0.012, paper);
      b.box(x + u, h + 0.222, 15.966, w * 0.86, 0.25, 0.021, color);
      for (let j = 0; j < 5; j++)
        b.box(
          x + u,
          h - 0.073 - j * 0.052,
          15.971,
          w * 0.81,
          0.016,
          0.016,
          0x423039,
        );
    }
    b.sign(x, 2.014, 15.952, 1.49, 0.309, PI, title, "#332632");
  }
}
