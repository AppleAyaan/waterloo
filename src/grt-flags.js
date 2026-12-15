import * as T from "three";
import { texture } from "./build.js";
import { groundY } from "./motion.js";

// Region of Waterloo stop ID, pole, approaching bus heading and route plates.
// prettier-ignore
const stops = [
  // Columbia and Hagey
  [1094, 196.34, -466.76, -0.9998, -0.0188, 9],
  [1096, -397.15, -473.39, -1.0, -0.0083, 13, 31],
  [1097, -794.61, -472.92, -1.0, -0.0073, 13, 31],
  [1099, -1307.89, -475.56, -0.9999, -0.012, 201, 13, 31],
  [1117, -1380.66, -453.75, 1.0, 0.0034, 201, 13, 31],
  [1119, -809.69, -449.56, 1.0, 0.0077, 13, 31],
  [1120, -360.74, -447.07, 1.0, 0.0058, 13, 31],
  [2512, 1352.68, -447.24, -1.0, -0.0044, 201, 31],
  [2513, 1037.2, -451.6, -1.0, -0.0076, 31],
  [2520, 207.16, -442.8, 0.9999, 0.0131, 9],
  [2523, 1002.58, -434.24, 1.0, 0.0091, 31],
  [2524, 1373.82, -435.91, 1.0, 0.005, 201, 31],
  [2526, 1803.29, -429.85, 0.9997, 0.0264, 31],
  [3629, 2.49, -1018.44, -0.0374, 0.9993, 9],
  [3630, 32.83, -975.86, 0.0129, -0.9999, 9],
  [3772, 2202.84, -451.45, -1.0, -0.0052, 31],
  [3773, 2110.73, -440.5, 1.0, 0.0065, 31],
  [3865, 25.77, -705.17, 0.0129, -0.9999, 9],
  [3870, 2.45, -828.2, 0.0338, 0.9994, 9],
  [3872, 1.52, -566.87, -0.0534, 0.9986, 9],
  [4072, 1753.45, -444.7, -1.0, 0.0073, 201, 31],
  [4074, 27.03, -499.57, 0.0086, -1.0, 9],
  // University, Westmount and Hazel
  [1166, 1570.21, 160.41, -1.0, -0.0073, 202, 29],
  [1167, 1361.57, 118.53, -0.0135, -0.9999, 19],
  [2670, 2022.74, 172.62, -0.9991, -0.0424, 202, 8, 29],
  [2671, 1791.58, 169.97, -1.0, 0.0092, 8, 29],
  [2673, 1136.32, 164.43, -0.9998, -0.0177, 12, 19, 29],
  [2677, 5.77, 604.7, -0.7383, 0.6744, 12, 29],
  [2678, -107.71, 834.12, 0.7353, 0.6777, 12],
  [2779, -100.41, 813.45, -0.3089, -0.9511, 12],
  [2780, 29.09, 618.55, 0.747, -0.6649, 12, 29],
  [2783, 1147.68, 186.06, 1.0, -0.005, 12, 19, 29],
  [2785, 1584.15, 187.35, 1.0, 0.0088, 202, 8, 12, 29],
  [2786, 1779.93, 184.69, 1.0, 0.004, 8, 29],
  [2787, 2031.08, 183.88, 0.9999, 0.0144, 202, 8, 29],
  [3589, -140.17, 738.41, -0.7567, 0.6538, 29],
  [3619, 1374.23, 164.77, -0.9998, -0.0208, 202, 12, 29],
  [3620, 1396.86, 186.7, 1.0, -0.008, 202, 12, 29],
  [3621, 1514.48, 163.5, -0.9911, 0.133, 8, 12],
  [3631, -159.61, 788.04, 0.7529, -0.6581, 29],
  [3682, 1350.56, 144.53, -0.0322, 0.9995, 19],
  [3945, 948.36, 186.22, 0.9999, 0.0141, 12, 19, 29],
  // King
  [1902, 1457.26, 2286.46, -0.6388, -0.7694, 4, 7],
  [1904, 1285.15, 1976.87, -0.3977, -0.9175, 7, 16],
  [1907, 1271.27, 1413.64, 0.272, -0.9623, 5, 7, 16],
  [1909, 1362.9, 1062.03, 0.2103, -0.9776, 7],
  [1910, 1438.89, 802.15, 0.3015, -0.9535, 7],
  [1911, 1501.21, 608.92, 0.3065, -0.9519, 7],
  [1913, 1631.84, 220.39, 0.3009, -0.9536, 7],
  [1914, 1720.94, -60.44, 0.2956, -0.9553, 7],
  [1915, 1841.96, -421.79, 0.3927, -0.9197, 7],
  [1916, 1951.88, -765.9, 0.3188, -0.9478, 201, 7],
  [1917, 2032.6, -1032.47, 0.2732, -0.9619, 7],
  [1918, 2160.51, -1437.0, 0.3106, -0.9506, 201, 7],
  [1919, 2270.22, -1772.43, 0.3219, -0.9468, 7],
  [1957, 1334.64, 1122.39, -0.2728, 0.9621, 5, 7],
  [1959, 1164.6, 1733.32, -0.274, 0.9617, 5, 7],
  [2504, 2325.95, -2020.83, -0.3089, 0.9511, 7],
  [2505, 2137.67, -1442.48, -0.2978, 0.9546, 201, 7],
  [2507, 2008.1, -1021.52, -0.2788, 0.9603, 7],
  [2508, 1944.63, -823.09, -0.297, 0.9549, 201, 7],
  [2509, 1837.21, -481.58, -0.2894, 0.9572, 7],
  [2532, 1697.66, -50.64, -0.3656, 0.9307, 7],
  [2533, 1597.66, 259.06, -0.4187, 0.9081, 7],
  [2535, 1414.37, 839.44, -0.2944, 0.9557, 7],
  [2536, 1250.6, 1954.88, 0.4133, 0.9106, 7, 16],
  [2538, 1447.28, 2309.57, 0.6299, 0.7766, 4, 7, 16],
  [3581, 1496.15, 583.97, -0.312, 0.9501, 7],
  [4048, 1249.17, 1445.04, -0.2694, 0.963, 7],
  [4073, 1864.12, -493.8, 0.283, -0.9591, 201],
  // King north of Northfield
  [2089, 2294.26, -2724.3, -0.2418, -0.9703, 21],
  [2090, 2205.15, -3107.32, -0.2231, -0.9748, 21],
  [2095, 2173.55, -3139.07, 0.2132, 0.977, 21],
  [3727, 2022.55, -3872.14, -0.2282, -0.9736, 21],
  [3728, 2016.96, -3843.53, 0.2306, 0.973, 21],
  [3847, 2220.74, -2933.04, 0.225, 0.9744, 21],
  [3848, 2250.51, -2907.94, -0.2132, -0.977, 21],
  // Northfield, Parkside and Kumpf
  [1131, 2237.5, -2673.91, -0.9996, 0.0281, 9],
  [1132, 1933.76, -2678.95, -1.0, -0.0094, 9],
  [1135, 1018.9, -2673.57, -0.9996, -0.0294, 9],
  [1136, 737.18, -2678.89, -0.9826, 0.1858, 9],
  [1137, 458.52, -2681.01, -1.0, -0.0075, 9],
  [1138, 241.12, -2688.25, -0.9997, -0.0238, 9],
  [1139, 230.14, -2842.56, -0.667, -0.7451, 9],
  [1195, 247.13, -2807.85, 0.667, 0.7451, 9],
  [1196, 257.13, -2664.87, 0.9995, 0.0306, 9],
  [1197, 471.81, -2669.35, 1.0, 0.0069, 9],
  [1198, 814.45, -2659.76, 1.0, 0.0025, 9],
  [1200, 1131.65, -2661.95, 1.0, -0.0044, 9],
  [1201, 1959.69, -2650.18, 1.0, 0.0, 9],
  [1202, 2266.41, -2646.72, 0.9996, -0.0275, 9],
  [1256, 1306.61, -2679.46, -1.0, -0.0025, 9, 19],
  [1257, 1323.42, -2652.86, 0.9997, 0.0231, 9],
  [2365, 1148.17, -2784.55, -0.0237, 0.9997, 19],
  [2574, 1141.96, -2605.81, -0.0087, 1.0, 19],
  [3323, 1438.65, -2714.46, -0.9817, -0.1905, 19],
  [3324, 1159.06, -2798.97, 0.0238, -0.9997, 19],
  [3777, 1152.84, -2641.72, 0.0087, -1.0, 19],
];

export function grtFlags(b) {
  const positions = [],
    uv = [],
    indices = [],
    shafts = [],
    ranges = [];
  function face(a, c, d, e, u, v, right, bottom) {
    const k = positions.length / 3;
    positions.push(...a, ...c, ...d, ...e);
    uv.push(u, bottom, right, bottom, right, v, u, v);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }

  for (const [id, x, z, dx, dz, ...routes] of stops) {
    const y = groundY(x, z),
      start = indices.length;
    const at = (u, h, d) => [x - dz * u + dx * d, y + h, z + dx * u + dz * d];
    const ring = (r, h) =>
      Array.from({ length: 8 }, (_, i) =>
        at(r * Math.cos((i * Math.PI) / 4), h, r * Math.sin((i * Math.PI) / 4)),
      );
    const foot = ring(0.119, -0.055),
      base = ring(0.115, 0.04),
      collar = ring(0.051, 0.103),
      top = ring(0.049, 3.104);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8,
        a = 375 + i * 16;
      face(foot[i], foot[j], base[j], base[i], a, 370, a + 16, 398);
      face(base[i], base[j], collar[j], collar[i], a, 353, a + 16, 370);
      shafts.push([positions.length / 3, x, z]);
      face(collar[i], collar[j], top[j], top[i], a, 4, a + 16, 353);
    }
    for (let i = 1; i < 7; i += 2)
      face(top[0], top[i], top[i + 1], top[i + 2], 390, 80, 403, 93);
    b.walls.between(y - 0.08, y + 3.104).add([x, z], [x, z], 0.052);

    // Each printed rectangle occupies its own part of the plate. Both sides
    // face out, with the sign cantilevered towards the kerb.
    for (const side of [-1, 1]) {
      const mount = (a, h) => at(a, h, side * 0.013);
      const a = side < 0 ? -0.087 : -0.038,
        c = -0.125 - a;
      face(
        mount(a, 2.39),
        mount(c, 2.39),
        mount(c, 2.944),
        mount(a, 2.944),
        406,
        50,
        425,
        210,
      );
      const point = (u, v) =>
        at(
          -0.232 - side * (u - 100.5) * 0.002,
          3.1 - (v - 2) * 0.002,
          side * 0.005,
        );
      const rect = (x, y, w, h, u, v, r, s) =>
        face(
          point(x, y + h),
          point(x + w, y + h),
          point(x + w, y),
          point(x, y),
          u,
          v,
          r,
          s,
        );
      const trim = routes[0] >= 200 ? 184 : 0;
      const sign = (x, y, w, h) =>
        rect(x, y, w, h, x + trim, y, x + w + trim, y + h);
      sign(19, 2, 163, 118);
      sign(19, 120, 14, 181);
      sign(166, 120, 16, 214);
      sign(19, 301, 72, 33);
      sign(19, 334, 163, 68);
      function number(n, x, y, w, h) {
        const text = String(n),
          pitch = Math.min(h * 0.55, w / text.length);
        const wide = pitch * text.length,
          tall = Math.min(h, pitch * 1.88);
        const left = x + (w - wide) / 2,
          upper = y + (h - tall) / 2;
        if (w - wide > 0.001) {
          rect(x, y, left - x, h, 85, 180, 94, 200);
          rect(left + wide, y, left - x, h, 85, 180, 94, 200);
        }
        if (h - tall > 0.001) {
          rect(left, y, wide, upper - y, 85, 180, 94, 200);
          rect(left, upper + tall, wide, upper - y, 85, 180, 94, 200);
        }
        for (let j = 0; j < text.length; j++) {
          const u = 3 + 51 * Number(text[j]);
          rect(left + j * pitch, upper, pitch, tall, u, 415, u + 47, 505);
        }
      }
      number(id, 91, 301, 75, 33);
      const h = 181 / routes.length;
      routes.forEach((n, i) => number(n, 33, 120 + h * i, 133, h));
    }
    ranges.push({ x, z, start, end: indices.length, visible: true });
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      uv.map((n) => n / 512),
      2,
    ),
  );
  g.setIndex(indices);
  g.computeVertexNormals();
  const p = g.attributes.position;
  for (const [first, x, z] of shafts) {
    for (let i = first; i < first + 4; i++) {
      const dx = p.getX(i) - x,
        dz = p.getZ(i) - z,
        r = Math.hypot(dx, dz);
      g.attributes.normal.setXYZ(i, dx / r, 0, dz / r);
    }
  }
  g.computeBoundingBox();
  const map = texture("art/GRTFlags");
  map.flipY = false;
  const mesh = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      map,
      roughness: 0.61,
      metalness: 0.12,
      alphaTest: 0.47,
    }),
  );
  mesh.name = "GRT stop markers";
  mesh.receiveShadow = true;
  b.group.add(new T.Group().add(mesh));
  const index = g.index.setUsage(T.DynamicDrawUsage);
  const all = index.array.slice();
  return (x, z, mobile) => {
    const limit = mobile ? 95 * 95 : 150 * 150;
    let changed = false;
    for (const r of ranges) {
      const near = (r.x - x) ** 2 + (r.z - z) ** 2 < limit;
      if (near !== r.visible) {
        r.visible = near;
        changed = true;
      }
    }
    if (!changed) return;
    let count = 0;
    for (const r of ranges)
      if (r.visible) {
        index.array.set(all.subarray(r.start, r.end), count);
        count += r.end - r.start;
      }
    mesh.visible = count > 0;
    g.setDrawRange(0, count);
    if (count) {
      index.clearUpdateRanges();
      index.addUpdateRange(0, count);
      index.needsUpdate = true;
    }
  };
}
