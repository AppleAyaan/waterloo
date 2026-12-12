import { drape } from "./paving";
import { chemistryGrade } from "./chemistry-grade";
import { textures as t } from "./build";
// The Davis service lane, two bicycle courts and pre-construction west walk.
export function davisCourt(b, data) {
  const concrete = 0xb7b5a9,
    lane = 0xd4ad5a,
    aluminium = 0x9a9b92;
  const path = (l, r, n, s, h = 0.031, m = t.court) =>
    drape(
      b,
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      h,
      m,
    );
  path(169.64, 172.39, -137.55, -115.06, 0.033);
  drape(
    b,
    [
      [140.11, -137.22],
      [146.43, -137.22],
      [173.77, -111.91],
      [171.75, -106.088],
      [167.698, -108.21],
    ],
    0.032,
    t.path,
  );
  path(169.12, 175.695, -109.742, -99.184, 0.031);

  for (const [x, z] of [
    [164.34, -77.513],
    [176.14, -90.519],
    [163.59, -97.09],
    [181.12, -95.61],
    [165.09, -104.18],
    [157.17, -103.88],
    [153.482, -106.118],
    [150.072, -102.84],
    [139.8, -111.03],
    [129.63, -113.387],
    [245.82, -163.89],
  ]) {
    data.trees.push(
      x === 164.34
        ? [164.613, -78.451, 2, 0.613, 0.317]
        : x === 176.14
          ? [x, z, 2, 0.732, 0.865]
          : [x, z],
    );
    b.contact(x, z, 5.3, 5.35, (chemistryGrade(x, z) ?? 0) + 0.036);
  }
  for (const [x, z] of [
    [167.41, -110.67],
    [168.14, -109.76],
    [169.58, -107.42],
    [170.117, -106.46],
  ]) {
    b.pole(x, 0.326, z, 0.855, 0.615, concrete);
    b.pole(x, 0.637, z, 0.993, 0.107, 0xafa897);
    b.pole(x, 0.718, z, 0.92, 0.177, 0x526337);
    for (const [u, v, h, c] of [
      [0.349, 0.241, 0.29, 0xc31c42],
      [-0.346, 0.246, 0.197, 0xf7ead9],
      [-0.172, -0.334, 0.323, 0xb73727],
      [0.227, -0.444, 0.16, 0xff8e98],
      [0.091, 0.005, 0.293, 0xd63241],
      [-0.427, -0.141, 0.135, 0xb22b5d],
      [-0.064, 0.437, 0.189, 0xf1e6ca],
    ]) {
      b.pole(x + u, 0.75, z + v, 0.32, h + 0.07, 0x475f34);
      b.pole(x + u, 0.801 + h * 0.5, z + v, 0.209, 0.114, c);
    }
    b.walls.add([x, z], [x, z], 0.49, false);
    b.contact(x, z, 1.76, 1.913);
  }
  // South bridge follows the lane's small bearing change.
  const road = (x, z, u, v, w) => {
    const h = Math.hypot(u - x, v - z),
      dx = (x - u) / h,
      dz = (z - v) / h;
    const start = [x, z],
      end = [u, v];
    const at = (a, t) => [a[0] - dz * t, a[1] + dx * t];
    b.floor(
      [at(start, -w), at(start, w), at(end, w), at(end, -w)],
      0.016,
      t.road,
    );
    b.line(start, end, 0.026, 0.074, 0.009, lane);
    for (let k of [-1, 1])
      b.line(at(start, w * k), at(end, w * k), 0.052, 0.19, 0.106, concrete);
  };
  road(172.015, -20.899, 260.62, -22.49, 3.827);
  road(260.62, -22.49, 292.731, -22.024, 3.827);
  // Tutte Way parking bays end on either side of an accessible landing.
  path(154.139, 261.539, -179.86, -176.661, 0.014, t.road);
  path(173.14, 230.614, -176.726, -171.23, 0.017, t.road);
  b.floor(
    [
      [230.62, -176.696],
      [239.241, -176.642],
      [238, -174.56],
      [236.514, -157.39],
      [231.219, -157.45],
      [230.62, -170.93],
    ],
    0.034,
    t.court,
  );
  path(195.23, 238.65, -159.03, -156.504, 0.037);
  for (const x of [
    206.38, 209.84, 213.3, 216.76, 220.22, 223.68, 227.14, 230.57,
  ]) {
    b.line([x, -176.518], [x, -171.27], 0.026, 0.072, 0.009, lane);
    if (x < 222) continue;
    b.pole(x - 0.6, 1.231, -170.88, 0.049, 2.475, aluminium);
    b.box(x - 0.6, 2.112, -170.891, 0.382, 0.599, 0.034, 0xffffff);
    b.sign(x - 0.6, 2.114, -170.917, 0.289, 0.302, Math.PI, "♿", "#2056a6");
    b.box(x - 1.62, 0.029, -173.71, 1.12, 0.013, 1.173, 0x496fa8);
  }
  for (const [x, z, turn] of [
    [227.226, -170.196, 0],
    [213.923, -170.026, 0],
    [241.057, -168.717, 0.54],
    [233.565, -26.28, 3.1416],
    [219.32, -16.521, 0],
  ]) {
    b.pole(x, 3.506, z, 0.137, 7.02, aluminium);
    b.pole(x, 0.456, z, 0.329, 0.912, concrete);
    const p = (d) => [x + Math.sin(turn) * d, z - Math.cos(turn) * d];
    let prev = [x, 6.99, z];
    for (let i = 1; i < 6; i++) {
      const k = (i * Math.PI) / 11,
        [u, v] = p(1.478 * (1 - Math.cos(k))),
        next = [u, 6.99 + 1.5 * Math.sin(k), v];
      b.tube(prev, next, 0.12, aluminium);
      prev = next;
    }
    const [u, v] = p(1.585);
    b.box(u, 8.5, v, 0.309, 0.214, 0.953, 0x666e70, -turn);
    b.box(u, 8.374, v, 0.231, 0.047, 0.754, 0xf4edd3, -turn);
    b.walls.add([x, z], [x, z], 0.164);
  }
  for (const [l, z, r, v] of [
    [175.31, -118.4, 189.62, -115.404],
    [181.546, -103.232, 187.413, -103.267],
    [243.184, -112.998, 253.572, -112.993],
    [245.27, -115.527, 260.77, -118.457],
    [244.13, -102.731, 253.195, -102.727],
    [236.04, -158.198, 238.47, -158.493],
  ]) {
    b.walls.add([l, z], [r, v], 0.702, false);
    for (let x = l; x <= r; x += 1.372) {
      const a = z + ((v - z) * (x - l)) / (r - l);
      b.contact(x, a, 2.189, 2.616, 0.043);
      if (l !== 243.184) {
        for (const c of [a - 0.363, a + 0.363])
          b.pole(x, 0.449, c, 0.047, 0.839, aluminium);
        b.box(x, 0.848, a, 0.053, 0.054, 0.79, aluminium);
      }
    }
  }
}
