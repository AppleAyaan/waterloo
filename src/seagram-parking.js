import { seagramPoint } from "./seagram-east.js";

// Sparse rows from the spring aerial, in the Seagram street frame.
// Empty entries keep the accessible bays, crossing aisles and the
// clubhouse loading area open. Positive and negative entries distinguish
// opposite facing directions within the same row.
const carPaint = [
  0, 0xe2e1db, 0x262729, 0x637186, 0xa6302c, 0xb7bdc2, 0x213445, 0x827e74,
];
export function seagramBays() {
  const sets = [[], []];
  function row(u, v, dx, dz, heading, occupied) {
    occupied.forEach((paint, i) => {
      if (!paint) return;
      const [x, z] = seagramPoint(u + i * dx, v + i * dz);
      const a = 0.20718 + heading + (paint < 0 ? Math.PI : 0);
      const finish = carPaint[Math.abs(paint)];
      const body = Math.abs(paint) === 3 || Math.abs(paint) === 6 ? 1 : 0;
      sets[body].push([x, z, a, 0.963, finish, 0.05]);
    });
  }
  // Smaller lot on the Laurel Trail side. The two middle banks are
  // set slightly across the long rows at the curling club.
  row(15.02, 17.344, 2.895, -0.15, 0.0524, [4, -3]);
  row(35.22, 16.259, 2.891, -0.15, 0.0524, [1, 0, -2, 5]);
  row(21.036, 30.114, 2.899, -0.145, 0.05, [6, -2, -7, 0, 3, 0, 1]);
  row(21.306, 35.501, 2.899, -0.145, 0.05, [-5, 0, -3, 2, 0, -5, 1]);
  row(22.255, 48.381, 2.899, -0.145, 0.05, [2, 6, 0, 3, 0, 1, -3]);
  row(22.523, 53.751, 2.899, -0.145, 0.05, [3, 0, 2, -1, 0, 1, -5]);
  row(
    16.515,
    66.788,
    2.947,
    -0.097,
    0.033,
    [0, 6, -2, 1, 0, 7, -1, 0, 5, 4, 0],
  );
  row(49.32, 20.19, 0.105, 2.781, 1.531, [3, -1, 0, -2, 3]);
  row(51.41, 48.559, 0.105, 2.781, 1.531, [4, 7, 0, 3, -5]);
  // Curling club rows. The western half of each bank faces the rail.
  row(
    69.55,
    21.564,
    0,
    2.782,
    -Math.PI / 2,
    [1, 3, 4, -2, 0, 5, 0, -2, 0, 3, 4, -7, 0, 5],
  );
  row(
    75.018,
    21.564,
    0,
    2.782,
    Math.PI / 2,
    [-5, 2, 0, 6, -3, 0, 1, 0, 4, -2, 3, 0, -2, 1],
  );
  row(
    87.676,
    21.57,
    0,
    2.782,
    -Math.PI / 2,
    [1, -5, 0, 3, 0, 6, -2, 1, 0, 5, 0, -2, 3, 0, 5],
  );
  row(
    93.166,
    21.57,
    0,
    2.782,
    Math.PI / 2,
    [3, 0, -4, 1, 0, 6, 0, -7, 2, 0, 1, -3, 0, 7, -2],
  );
  row(
    104.839,
    21.54,
    0,
    2.782,
    -Math.PI / 2,
    [6, 0, 1, -3, 0, 4, 0, 7, 2, 0, 3, -2, 1, 5, 0],
  );
  row(
    110.325,
    21.54,
    0,
    2.782,
    Math.PI / 2,
    [1, -3, 0, 7, 4, 0, -2, 0, 5, 6, 0, -1, 0, 1, 2],
  );
  row(
    121.932,
    21.5,
    0,
    2.782,
    -Math.PI / 2,
    [1, 3, -2, 0, 0, -3, 0, 0, 7, 0, 0, 0, -3, 0, 1],
  );
  row(
    127.408,
    21.5,
    0,
    2.782,
    Math.PI / 2,
    [2, 0, 0, 0, -1, 0, 0, 0, 3, 0, 0, 0, 0, 5, 0],
  );
  return sets;
}

export function fieldHouseBays() {
  const sets = [[], []];
  for (const [u, v, a, m, paint] of [
    [888.122, 503.61, 0.222, 0, 2],
    [893.567, 502.47, 3.32, 0, 1],
    [924.876, 497.34, 0.216, 1, 6],
    [930.046, 496.24, 0.216, 0, 7],
    [932.642, 495.65, 3.36, 1, 2],
    [937.795, 494.51, 0.21, 0, 1],
    [940.425, 493.98, 0.208, 0, 2],
    [943.061, 493.429, 3.351, 0, 1],
    [1000.976, 479.124, 0.231, 1, 6],
    [1003.74, 478.464, 3.36, 0, 2],
    [1009.196, 477.172, 0.233, 0, 1],
    [1037.055, 526.398, 3.15, 0, 1],
    [1039.81, 526.379, 0.031, 1, 6],
    [1042.52, 526.31, 3.151, 0, 1],
  ])
    sets[m].push([u, v, a, 0.964, carPaint[paint], 0.049]);
  return sets;
}
