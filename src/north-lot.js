import { north } from "./plaza-floor.js";
import { plazaDatum as p } from "./plaza-grade.js";
import { textures as t, PI } from "./build";
const angle = 1.101;

// A straight row along the restaurants, paired diagonal rows in the middle
// and a short row facing the patio. Keep the five walking lines open.
const stalls = [
  [0, 5.636, 4.807, 3.196, 0x313645],
  [1, 8.362, 4.329, 0.022, 0xeae9ea],
  [0, 11.371, 4.646, 3.199, 0x913330],
  [1, 16.655, 4.569, 3.119, 0x222225],
  [0, 19.353, 4.617, 0.044, 0x353839],
  [0, 24.642, 4.779, 3.149, 0xbababb],
  [1, 27.271, 4.557, 3.176, 0x3b2728],
  [1, 30.086, 4.526, 0.022, 0xe9e9e3],
  [0, 35.541, 4.641, 3.172, 0xcdcdd2],
  [0, 38.266, 4.773, 0.062, 0xf4f0ed],
  [0, 41.112, 4.596, 3.17, 0x525055],
];
const rows = [
  [0, 427.27, 82.34, angle, 0x2b3038],
  [1, 428.574, 84.896, angle + PI, 0x242424],
  [1, 429.73, 87.36, angle + 0.029, 0x4b5564],
  [0, 430.949, 89.79, angle + 0.011, 0xf7f6ee],
  [0, 433.312, 80.884, angle + PI, 0xcccbc8],
  [0, 437.071, 88.034, angle + PI - 0.033, 0x232321],
  [1, 438.399, 90.538, angle + 0.006, 0x213c60],
  [0, 452.289, 76.794, angle, 0xc2c2b9],
  [0, 453.441, 79.372, angle + PI, 0x747988],
  [1, 454.923, 81.629, angle, 0x19202b],
  [0, 457.218, 86.422, angle + 0.029, 0xb0b5bd],
  [1, 458.433, 88.999, angle + PI, 0x272934],
  [0, 459.71, 91.387, angle, 0x313340],
  [1, 449.739, 84.613, angle + PI - 0.024, 0x3f434a],
  [0, 474.767, 42.622, 1.589, 0x37383d],
  [0, 474.904, 45.488, 1.62, 0x151f32],
  [0, 475.13, 48.246, -1.56, 0x1f354f],
  [1, 475.118, 51.091, 1.581, 0x9e9d9a],
];
export function parkNorth(world, parking, shadows) {
  const layer = world.walls.between(p - 0.1, p + 1.748);
  for (const [m, x, z, a, paint] of [
    ...stalls.map(([m, u, v, a, c]) => [m, ...north.point(u, v), a, c]),
    ...rows,
  ]) {
    parking[m].push([x, z, a, 0.966, paint, p + 0.038]);
    shadows.contact(x, z, 3.416, 6.12, p + 0.05, a);
    const sx = 1.321 * Math.sin(a),
      sz = 1.321 * Math.cos(a);
    layer.add([x - sx, z - sz], [x + sx, z + sz], 0.916);
  }
}
export function northLot(b) {
  const path = (pts) => pts.map((pt) => north.point(...pt));
  b.floor(
    [
      [413.93, 40.131],
      [480.041, 39.64],
      [480.603, 97.248],
      [426.142, 98.327],
      [414.573, 75.93],
    ],
    0.028,
    t.road,
  );
  b.floor(
    path([
      [-1.246, -8.409],
      [1.172, -8.336],
      [1.042, -3.681],
      [3.486, -0.456],
      [43.285, -0.464],
      [43.33, -17.976],
      [50.306, -17.976],
      [50.729, -16.441],
      [50.72, 0.467],
      [49.428, 1.985],
      [2.396, 1.985],
      [-1.138, -1.382],
    ]),
    0.052,
    t.path,
  );
  // Return and terrace. A separate curb wraps the planted triangle.
  const stripe = (a, c, paint = 0xbe984c, w = 0.084) =>
    b.line(a, c, 0.04, w, 0.007, paint);
  const curb = (pts) => {
    for (let i = 1; i < pts.length; i++)
      b.line(pts[i - 1], pts[i], 0.089, 0.148, 0.122, 0xaaa090);
  };
  const bed = path([
    [48.756, -11.393],
    [49.79, -11.19],
    [50.015, -10.316],
    [50.011, -2.06],
    [49.526, -0.361],
    [48.708, -0.399],
  ]);
  b.floor(bed, 0.111, t.humus);
  curb([...bed, bed[0]]);
  const island = path([
    [44.285, 2.143],
    [50.166, 2.145],
    [47.832, 5.863],
    [47.064, 6.37],
    [45.108, 6.404],
    [44.32, 5.838],
  ]);
  b.floor(island, 0.1, t.humus);
  curb([...island, island[0]]);
  for (let i = 0; i <= 15; i++) {
    const u = 1.531 + 2.735 * i;
    stripe(north.point(u, 2.018), north.point(u, 7.412));
  }
  for (const [x, z, n] of [
    [426.664, 81.114, 9],
    [431.523, 78.624, 9],
    [446.89, 78.166, 8],
    [451.649, 75.617, 8],
  ]) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    for (let i = 0; i <= n; i++) {
      const u = x + 2.72 * i * c,
        v = z + 2.72 * i * s;
      stripe([u - s * 2.7, v + c * 2.7], [u + s * 2.7, v - c * 2.7], 0xd2b47e);
    }
    stripe(
      [x - 2.691 * s, z + 2.691 * c],
      [x - 2.691 * s + 2.72 * n * c, z + 2.691 * c + 2.72 * n * s],
      0xd2b47e,
    );
  }
  for (let i = 0; i <= 7; i++)
    stripe(
      [471.721 + 0.081 * i, 41.284 + 2.804 * i],
      [477.796 + 0.081 * i, 41.091 + 2.804 * i],
    );
  for (let i = 0; i < 7; i++)
    stripe(
      [471.623 + 0.043 * i, 40.83 - 0.496 * i],
      [472.021 + 0.877 * i, 41.116 - 0.222 * i],
    );
  // The low sign is fixed to the pole at the edge of the patio.
  b.pole(470.076, 1.856, 49.751, 0.108, 3.713, 0x322e2c);
  b.box(470.076, 3.754, 49.751, 0.462, 0.169, 0.383, 0x29292b);
  b.sign(
    470.197,
    1.888,
    49.751,
    0.534,
    0.725,
    PI / 2,
    "PARKING",
    "#ece9df",
    "#423b30",
  );
}
