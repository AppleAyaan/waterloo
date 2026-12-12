import { crossings } from "./east-grade.js";
import { drape } from "./paving";
import { eastGrade, engineeringDatum, shopDatum } from "./east-grade.js";
import { columns } from "./skywalk-floor.js";
import { PI, textures as t } from "./build";
import { bank, foot, rise, flights, north, south, stairs } from "./engineering";
const graphite = 0x303a40,
  ivory = 0xe2dfd3;

// Surface details below the E3 to E5 overpass. The bridge, tower and
// piers belong to the E3 model and share a route in skywalk-floor.js.
export function skywalk(world) {
  const b = world.raised(shopDatum);
  for (const [x, z] of columns)
    world.contact(x, z, 4.25, 4.25, eastGrade(x, z) + 0.043);
  // The long crossing runs over the E3 loading drive. The shorter
  // crossing meets its north curb return just clear of the first pier.
  const paint = 0xe1ded1,
    curb = 0xbab4a6;
  const drive = [
    [304.5, 35.125],
    [308.46, 35.125],
    [309.21, 35.271],
    [312.03, 34.628],
    [313.981, 33.529],
    [314.88, 32.128],
    [315.211, 30.241],
    [317.295, 29.741],
    [318.287, 34.429],
    [323.981, 49.689],
    [322.201, 50.592],
    [320.643, 49.897],
    [319.518, 49.857],
    [316.443, 50.312],
    [316.443, 44.938],
    [306.26, 44.938],
    [306.26, 43.688],
    [304.5, 43.688],
  ];
  const slab = t.road.clone();
  slab.color.setRGB(2.948, 2.753, 2.529);
  slab.normalScale.setScalar(0.163);
  b.floor(drive, 0.034, slab);
  b.floor(
    [
      [312.21, 44.924],
      [316.567, 44.924],
      [316.567, 49.912],
      [323.948, 49.713],
      [328.778, 62.812],
      [321.381, 63.759],
      [321.381, 62.406],
      [312.21, 62.406],
    ],
    0.037,
    t.path,
  );
  b.floor(
    [
      [308.411, 35.166],
      [308.411, 20.162],
      [311.52, 20.33],
      ...drive.slice(2, 7).reverse(),
    ],
    0.037,
    t.path,
  );
  b.floor(
    [
      [320.85, 19.376],
      [323.262, 18.818],
      [327.571, 30.275],
      [333.481, 47.246],
      [339.52, 63.87],
      [336.76, 64.371],
      [325.178, 33.011],
    ],
    0.033,
    t.path,
  );
  for (const i of [1, 2, 3, 4, 5, 11, 12])
    b.line(drive[i], drive[i + 1], 0.071, 0.166, 0.107, curb);
  for (let i = 0; i < 19; i++) {
    const u = i / 18;
    b.line(
      [314.863 + u * 5.532, 33.605 + u * 16.128],
      [317.124 + u * 5.591, 32.819 + u * 16.046],
      0.048,
      0.535,
      0.009,
      paint,
    );
  }
  for (let i = -5; i <= 5; i++)
    b.box(
      321.05 + i * 0.648,
      0.047,
      31.527 - i * 0.154,
      0.392,
      0.012,
      2.61,
      paint,
      0.236,
    );
  // Dropped curbs and the paired yellow detectable plates.
  for (const [x, z, a] of [
    [315.83, 32.848, 0.331],
    [321.951, 50.21, 0.334],
    [316.923, 32.042, 1.899],
    [325.006, 30.411, 1.914],
  ]) {
    b.box(x, 0.051, z, 1.844, 0.019, 0.579, 0xcfa154, a);
    for (const d of [-0.294, 0.294])
      b.box(
        x + d * Math.cos(a),
        0.063,
        z - d * Math.sin(a),
        0.012,
        0.005,
        0.578,
        0x947648,
        a,
      );
  }
  b.box(312.013, 0.05, 34.693, 0.492, 0.017, 0.511, 0x534b41, 0.329);
  for (let i = -3; i <= 3; i++)
    b.box(
      312.013 + 0.055 * i,
      0.06,
      34.693 - 0.019 * i,
      0.036,
      0.009,
      0.44,
      0x282827,
      0.329,
    );
  for (const [x, z] of [
    [316.089, 45.718],
    [316.089, 53.671],
    [316.089, 61.827],
  ]) {
    b.pole(x, 0.561, z, 0.529, 1.066, curb);
    for (const y of [0.683, 0.766, 0.968])
      b.pole(x, y, z, 0.536, 0.067, 0xe4b143);
    b.contact(x, z, 1.593, 1.593, 0.054);
    b.walls.between(-1.2, 1.491).add([x, z], [x, z], 0.266, false);
  }
  // Painted service zone and the return outside the aluminium doors.
  for (let i = 0; i < 5; i++)
    b.line(
      [305.519 + i * 1.014, 35.822],
      [306.496 + i * 1.014, 37.851],
      0.042,
      0.077,
      0.008,
      0xcaa660,
    );
  b.line([306.458, 37.844], [310.629, 37.844], 0.042, 0.067, 0.008, 0xcaa660);
  b.contact(305.114, 36.874, 1.513, 3.677, 0.049);
  b.contact(307.221, 35.759, 2.595, 1.381, 0.049);
  // Diagonal infill on both sides of the Ring Road crossing.
  function fence(a, c, n) {
    for (const y of [0.174, 1.076])
      b.tube([a[0], y, a[1]], [c[0], y, c[1]], 0.053, 0x797e79);
    let start;
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((c[0] - a[0]) * i) / n,
        z = a[1] + ((c[1] - a[1]) * i) / n;
      b.pole(x, 0.552, z, 0.069, 1.09, 0x808581);
      if (i)
        b.tube([start[0], 1.066, start[1]], [x, 0.183, z], 0.035, 0x858985);
      start = [x, z];
    }
    b.walls.between(-1.4, 1.5).add(a, c, 0.033, false);
  }
  fence([326.038, 32.443], [330.43, 44.319], 10);
  fence([324.617, 28.137], [321.15, 18.092], 9);
  fence([320.296, 51.439], [322.216, 56.81], 5);
  fence([317.409, 60.502], [319.917, 60.49], 3);
  for (const z of [56.22, 57.414, 58.634]) {
    for (const x of [318.147, 318.922])
      b.pole(x, 0.453, z, 0.062, 0.864, steel);
    b.tube([318.147, 0.863, z], [318.922, 0.863, z], 0.062, steel);
    b.walls.between(-1.36, 1.2).add([318.147, z], [318.922, z], 0.062, false);
  }
  // A single hooked lamp above the fence and the grate by the east ramp.
  b.pole(331.69, 3.997, 46.061, 0.149, 7.987, steel);
  b.tube([331.69, 7.95, 46.061], [331.461, 8.354, 46.121], 0.11, steel);
  b.tube([331.461, 8.354, 46.121], [329.682, 8.622, 46.592], 0.096, steel);
  b.box(329.32, 8.637, 46.675, 0.855, 0.139, 0.334, graphite, 0.243);
  b.box(329.32, 8.561, 46.675, 0.763, 0.028, 0.266, ivory, 0.243);
  for (const sign of [-1, 1]) {
    const x = sign > 0 ? 325.893 : 316.727,
      z = sign > 0 ? 32.411 : 30.68;
    b.pole(x, 1.47, z, 0.073, 2.94, 0x767c7c);
    const a = sign > 0 ? 0.344 : 0.344 + PI;
    const offset = Math.sin(a) * 0.039,
      depth = Math.cos(a) * 0.039;
    b.box(x, 2.437, z, 0.642, 1.121, 0.053, 0x575852, a);
    b.panel(
      x + offset,
      2.081,
      z + depth,
      0.608,
      0.361,
      a,
      (g, w, h) => {
        g.fillStyle = "#e5e4df";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#232226";
        g.textAlign = "center";
        g.font = "bold 107px Arial";
        g.fillText("STOP", w / 2, 119);
        g.font = "bold 68px Arial";
        g.fillText("FOR", w / 2, 191);
        g.fillText("PEDESTRIANS", w / 2, 267, w * 0.936);
      },
      512,
    );
    b.panel(x + offset, 2.647, z + depth, 0.608, 0.663, a, (g, w, h) => {
      g.fillStyle = "#e5e4df";
      g.fillRect(0, 0, w, h);
      g.lineWidth = 9;
      g.strokeStyle = "#25262a";
      g.strokeRect(9, 9, w - 18, h - 18);
      g.translate(0, 24);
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
    world.contact(x, z, 3.46, 3.46, eastGrade(x, z) + 0.042);
  }
  // Two track crossings. The walk surface finishes flush with the rails.
  for (const [x, z, a, width] of crossings) {
    const b = world.raised(eastGrade(x, z));
    const slab = (u, v, y, length, depth, h, m, rx = 0, rz = 0) =>
      b.box(
        x + u * Math.cos(a) + v * Math.sin(a),
        y,
        z - u * Math.sin(a) + v * Math.cos(a),
        length,
        h,
        depth,
        m,
        a,
        rx,
        rz,
      );
    slab(0, 0, 0.056, 14.42, width - 0.72, 0.17, 0xb3a699);
    for (const k of [-1, 1]) {
      slab(
        7.402 * k,
        0,
        0.057,
        0.415,
        width - 0.72,
        0.086,
        0xb1a698,
        0,
        -k * 0.219,
      );
      slab(
        0,
        (width / 2 - 0.186) * k,
        0.062,
        14.393,
        0.402,
        0.081,
        0xae9e8a,
        k * 0.235,
      );
      slab(6.862 * k, 0, 0.144, 0.116, width - 0.764, 0.007, 0xcba751);
      slab(6.567 * k, 0, 0.144, 0.028, width - 0.752, 0.007, 0x6f655b);
    }
    for (const v of [-1, 1])
      slab(0, (v * (width - 0.72)) / 6, 0.143, 14.39, 0.018, 0.004, 0x73685d);
    for (let s of [-1, 1]) {
      const u = x + s * 7.42,
        v = z - s * 7.42 * Math.sin(a) + s * (width * 0.5 + 0.26);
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
export function engineeringWest(world) {
  const b = world.raised(engineeringDatum);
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
  drape(
    world,
    [
      [338.15, -35.3],
      [347.65, -36.74],
      [350.88, -36.74],
      [350.88, -27.94],
      [347.65, -27.94],
      [338.15, -29.057],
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
