import * as T from "three";
import { PI, textures as t } from "./build";
import { axes } from "./plan";
import { white } from "./student-room";

const steel = 0xacaaa6;
// In the east window the low bouldering wall folds out over the mat.
// Each section runs from the foot to the crest. Adjacent sections share
// their corner vertices, including the projecting charcoal prow.
function boulderWall(b, grip, tones) {
  const sand = 0xf4c639,
    charcoal = 0x39393b,
    ice = 0xd4d6d8,
    chalk = 0xefece3;
  const strips = [
    [
      -223.057,
      [-23.282, 0.046],
      [-23.374, 1.651],
      [-24.122, 2.496],
      [-24.272, 3.733],
    ],
    [
      -221.782,
      [-23.942, 0.046],
      [-23.604, 1.387],
      [-25.163, 2.632],
      [-25.431, 3.914],
    ],
    [
      -219.541,
      [-23.781, 0.046],
      [-24.012, 1.315],
      [-25.643, 2.754],
      [-25.411, 4.117],
    ],
    [
      -217.797,
      [-23.558, 0.046],
      [-23.597, 1.453],
      [-26.143, 2.913],
      [-25.724, 4.258],
    ],
    [
      -216.607,
      [-23.694, 0.046],
      [-23.902, 1.864],
      [-25.385, 2.719],
      [-25.529, 4.133],
    ],
    [
      -215.259,
      [-23.934, 0.046],
      [-24.446, 1.524],
      [-24.762, 2.861],
      [-24.846, 4.093],
    ],
  ].map(([z, ...p]) => p.map(([x, y]) => new T.Vector3(x, y, z)));
  const colours = [
    [charcoal, ice, chalk],
    [charcoal, charcoal, chalk],
    [sand, ice, charcoal],
    [sand, ice, charcoal],
    [charcoal, chalk, ice],
  ];
  const pos = [],
    rgb = [];
  function panel(q, colour) {
    const c = new T.Color(colour);
    for (const j of [0, 1, 2, 0, 2, 3]) {
      pos.push(...q[j].toArray());
      rgb.push(c.r, c.g, c.b);
    }
  }
  // Distribute the holds on their actual facets, including the inverse
  // slope below the overhang. The diagonal splits differ between bays.
  function hold(q, u, v, tone, size) {
    const [a, c, d] = u > v ? [q[0], q[1], q[2]] : [q[0], q[2], q[3]];
    const p = a.clone().multiplyScalar(1 - Math.max(u, v));
    p.addScaledVector(c, u > v ? u - v : u);
    p.addScaledVector(d, u > v ? v : v - u);
    const normal = new T.Triangle(a, c, d).getNormal(new T.Vector3());
    p.addScaledVector(normal, 0.029);
    b.shape(
      grip,
      p.x,
      p.y,
      p.z,
      0.162 * size,
      0.13 * size,
      0.218 * size,
      tones[tone],
      v * 1.96,
      u * PI,
      1.12 * v,
    );
  }
  const runs = [
    [
      [0.126, 0.47, 1, 0.8],
      [0.294, 0.266, 2, 1.13],
      [0.451, 0.812, 2, 1.31],
      [0.688, 0.166, 4, 0.74],
      [0.641, 0.631, 2, 0.84],
      [0.799, 0.477, 5, 1.489],
      [0.866, 0.759, 5, 0.83],
    ],
    [
      [0.215, 0.328, 2, 1.15],
      [0.17, 0.709, 1, 0.91],
      [0.289, 0.698, 1, 1.322],
      [0.52, 0.411, 4, 0.64],
      [0.697, 0.616, 2, 1.123],
      [0.853, 0.859, 3, 0.72],
      [0.775, 0.173, 0, 1.142],
    ],
    [
      [0.211, 0.54, 5, 1.61],
      [0.336, 0.237, 5, 0.778],
      [0.334, 0.785, 5, 1.46],
      [0.721, 0.329, 2, 0.981],
      [0.644, 0.622, 0, 0.897],
      [0.837, 0.884, 4, 1.003],
    ],
  ];
  const back = (p) => new T.Vector3(-22.964, p.y, p.z);
  for (let j = 1; j < strips.length; j++) {
    const left = strips[j - 1],
      right = strips[j];
    for (let i = 0; i < 3; i++) {
      const q = [left[i], right[i], right[i + 1], left[i + 1]];
      panel(q, colours[j - 1][i]);
      for (const [u, v, t, size] of runs[(i + j) % 3])
        hold(
          q,
          j % 2 ? u : 1 - u,
          i % 2 ? 1 - v : v,
          (t + j + 2 * i) % 6,
          size,
        );
      if (j === 1)
        panel([q[0], q[3], back(q[3]), back(q[0])], i === 1 ? sand : ice);
      if (j === strips.length - 1)
        panel([q[1], back(q[1]), back(q[2]), q[2]], charcoal);
    }
    panel([left[3], right[3], back(right[3]), back(left[3])], charcoal);
    panel(
      [back(left[0]), back(left[3]), back(right[3]), back(right[0])],
      charcoal,
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  b.shape(
    g,
    0,
    0,
    0,
    1,
    1,
    1,
    white,
    0,
    0,
    0,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.867,
      side: T.DoubleSide,
    }),
  );
  b.walls.poly([
    [-22.954, -223.057],
    [-23.528, -223.057],
    [-23.996, -221.782],
    [-24.281, -219.541],
    [-24.179, -217.797],
    [-24.214, -216.607],
    [-24.546, -215.259],
    [-22.954, -215.259],
    [-22.954, -223.057],
  ]);
}
export function climbing(b) {
  const grey = 0xb4b6b7,
    sand = 0xf5c43c,
    light = 0xecebe4;
  // Cut panels turn several times between the tall wall and bouldering
  // end. The back volume sits behind the diagonal north wall of the PAC.
  const wall = [
    [-43.141, -215.744],
    [-38.077, -220.588],
    [-34.373, -224.518],
    [-31.622, -227.116],
    [-27.414, -231.501],
  ];
  const mats = [grey, light, sand, light],
    tones = [0x13588e, 0x92a645, 0xd85746, 0x73346a, 0x2e2d32, 0xedd72b];
  const pads = wall.concat([
    [-22.761, -224.957],
    [-22.641, -212.218],
    [-33.141, -211.776],
  ]);
  b.floor(pads, 0.069, t.broadloom);
  for (const [x, z, len] of [
    [-32.028, -222.218, 9.181],
    [-29.742, -219.944, 13.733],
    [-27.456, -218.787, 11.478],
    [-25.17, -218.965, 10.674],
  ])
    b.box(x, 0.074, z, 0.031, 0.009, len, 0x252729);
  const triangle = new T.Shape();
  triangle.moveTo(-0.5, -0.5);
  triangle.lineTo(0.5, -0.5);
  triangle.lineTo(0, 0.5);
  triangle.closePath();
  const cover = new T.ExtrudeGeometry(triangle, {
    depth: 1,
    bevelEnabled: false,
  });
  const grips = [
    [0.14, 0.96, 0],
    [0.46, 0.68, 1],
    [0.686, 1.62, 3],
    [0.832, 1.121, 3],
    [0.442, 2.223, 0],
    [0.096, 2.531, 1],
    [0.361, 3.644, 2],
    [0.73, 3.096, 4],
    [0.86, 3.981, 2],
    [0.418, 4.64, 2],
    [0.286, 5.427, 3],
    [0.677, 5.854, 2],
    [0.86, 5.493, 4],
    [0.783, 6.901, 1],
    [0.399, 7.241, 4],
    [0.219, 8.112, 3],
    [0.483, 8.553, 4],
    [0.769, 9.139, 1],
    [0.373, 9.664, 0],
    [0.16, 10.431, 0],
    [0.643, 10.806, 2],
    [0.857, 11.274, 4],
  ];
  const grip = new T.IcosahedronGeometry(0.5, 0);
  for (let j = 0; j < 4; j++) {
    const first = wall[j],
      last = wall[j + 1],
      len = Math.hypot(last[0] - first[0], last[1] - first[1]);
    const a = Math.atan2(first[1] - last[1], last[0] - first[0]);
    const { point } = axes(...first, a);
    const h = j === 0 ? 6.854 : 11.561;
    const c = point(0.5 * len, 0.108);
    b.box(c[0], h * 0.5 + 0.047, c[1], len + 0.047, h, 0.266, mats[j], a);
    const [base, top] = [point(0, 0.244), point(len, 0.244)];
    b.walls.add(base, top);
    for (let line = 1; line < h / 1.51; line++)
      b.line(base, top, line * 1.51, 0.009, 0.011, 0xa8a8a1);
    const count = j === 2 ? 2 : 3;
    for (let line = 1; line < count; line++) {
      const [x, z] = point((line * len) / count, 0.244);
      b.box(x, h / 2, z, 0.011, h, 0.008, 0x969692, a);
    }
    for (const [k, y, i] of grips) {
      if (y > h) continue;
      const size = 0.86 + 0.27 * Math.cos(y * 3);
      const [x, z] = point((j % 2 ? k : 1 - k) * len, 0.269);
      b.shape(
        grip,
        x,
        y,
        z,
        (0.23 + 0.14 * k) * size,
        0.158 * size,
        0.178,
        tones[(i + j) % 6],
        a,
        y * 0.348,
        k * PI,
      );
      const [x2, z2] = point((j % 2 ? 1 - k : k) * len, 0.268);
      b.shape(
        grip,
        x2,
        y + 0.219,
        z2,
        0.148,
        0.122,
        0.164,
        tones[(i + 2 * j + 3) % 6],
        a,
        k * PI,
        0.78 * y,
      );
      const [x3, z3] = point(
        (0.126 + ((k + 0.27 * j) % 1) * 0.713) * len,
        0.259,
      );
      b.shape(
        grip,
        x3,
        y - 0.331,
        z3,
        0.094,
        0.122,
        0.081,
        tones[(i + j + 1) % 6],
        a,
        k * PI,
        1.16 * y,
      );
    }
    if (j !== 2) {
      const [x, z] = point([0.512, 0.283, 0, 0.669][j] * len, 0.308);
      b.shape(
        grip,
        x,
        h * [0.683, 0.221, 0, 0.588][j],
        z,
        1.091,
        1.217,
        0.718,
        j === 1 ? 0x618097 : 0x838380,
        a,
        0.31,
        0.664,
      );
    }
    // Belay lines, top brackets and the orange triangular floor covers.
    for (const anchor of j === 2 ? [0.57] : [0.189, 0.811]) {
      const [x, z] = point(len * anchor, 0.439);
      b.box(x, h - 0.133, z, 0.159, 0.227, 0.322, 0x373434, a);
      const [u, v] = point(len * anchor, 0.551);
      b.tube([x, h - 0.061, z], [u, 0.988, v], 0.019, 0x393638);
      b.shape(cover, u, 0.565, v, 1.031, 1.016, 0.047, 0xf2673d, a, -0.215);
      b.box(u, 0.557, v, 0.211, 0.132, 0.041, 0x443535, a, -0.215);
      b.walls.add([u, v], [u, v], 0.13, false);
    }
  }
  for (const [x, z] of [
    [-27.615, -220.075],
    [-30.196, -217.41],
    [-32.364, -214.97],
  ]) {
    b.pole(x, 11.761, z, 0.022, 3.122, steel);
    b.pole(x, 10.23, z, 0.695, 0.174, 0xc7c7c1);
    b.pole(x, 10.133, z, 0.642, 0.037, white, 0, 0, 0, t.lit);
  }
  boulderWall(b, grip, tones);
}
