import { PI, textures as t } from "./build";
const graphite = 0x2e383e,
  silver = 0xbac2c3,
  white = 0xe3e1d8;

// Five bays with a common hip roof. The fascia and ceiling continue under the Williams gable.
export function shops(b) {
  const slope = -0.037;
  const front = (x) => 60.62 + (x - 452.8) * slope;
  const A = [423.62, 4.41, front(423.62) + 0.6],
    B = [465.75, 4.41, front(465.75) + 0.6];
  const C = [465.1, 4.41, 40.49],
    D = [422.9, 4.41, 42.02],
    L = [428, 6.8, 52],
    R = [460.5, 6.8, 50.9];
  for (const [a, c, d, e] of [
    [A, B, R, L],
    [C, D, L, R],
  ]) {
    b.face([a, c, d, e], t.shingle, [
      [0, 0],
      [39, 0],
      [34, 10],
      [5, 10],
    ]);
  }
  for (const [a, c, d] of [
    [A, D, L],
    [B, C, R],
  ])
    b.face(
      [a, c, d],
      t.shingle,
      [
        [0, 0],
        [19, 0],
        [9, 6],
      ],
      [0, 1, 2],
    );
  b.wall([423, 42], [465, 40.5], 0, 4.41, t.brick);
  for (const x of [423.62, 465.6])
    b.wall([x - 0.74, front(x) - 20], [x, front(x)], 0, 4.41, t.brick);
  for (const x of [431.4, 439.3, 446, 452, 455]) {
    b.pole(x, 6.51, 55, 0.29, 1.87, silver);
    b.pole(x, 7.39, 55, 0.41, 0.15, graphite);
  }
  const signs = [
    "Reni Chettinand",
    "SEOUL  SOUL",
    "iPOTATO",
    "Lazeez",
    "Williams",
  ];
  for (let j = 0; j < 5; j++) {
    const x = 428.05 + j * 8.24,
      z = front(x),
      a = -slope;
    const detail = (u, y, d, w, h, depth, c, m) =>
      b.box(x + u, y, z + u * slope + d, w, h, depth, c, a, 0, 0, m);
    detail(0, 1.62, -5.32, 8.26, 3.24, 0.19, 0x65402d);
    detail(-4.06, 1.62, -2.7, 0.14, 3.22, 5.22, 0x5c5141);
    detail(0, 1.72, -3.69, 6.76, 0.58, 0.16, 0x202328);
    detail(0, 0.56, -3.26, 6.77, 1.12, 1.03, j === 3 ? 0x932821 : 0x785641);
    detail(0, 1.12, -3.26, 6.94, 0.1, 1.13, 0xc7b8a1);
    for (let u = -3; u < 4; u += 1.38) {
      detail(u, 1.73, -3.58, 0.98, 0.29, 0.02, 0xffddaa, t.lit);
      detail(u, 2.69, -1.56, 0.061, 1.04, 0.061, graphite);
      detail(u, 2.2, -1.56, 0.29, 0.13, 0.31, white, t.lit);
    }
    detail(0, 3.69, 0.17, 8.31, 1.4, 1.16, 0x7d6c5e);
    detail(0, 4.4, 0.67, 8.3, 0.12, 0.24, 0x372f2b);
    detail(0, 2.98, 0.57, 8.3, 0.16, 0.5, 0x302f2e);
    for (let u = -3.6; u < 4; u += 1.2) {
      detail(u, 1.57, 0, 1.13, 2.7, 0.08, 0xb8b1a3, t.atrium);
      detail(u - 0.582, 1.59, 0.06, 0.063, 2.86, 0.13, 0x28282a);
      detail(u, 2.47, 0.04, 1.18, 0.049, 0.11, 0x696058);
      detail(u, 2.94, 0.19, 0.37, 0.035, 0.19, white, t.lit);
    }
    detail(-4, 1.49, 0.05, 0.31, 3, 0.44, 0xbba48a);
    detail(-0.5, 1.28, 0.15, 1.55, 2.56, 0.18, 0x171c1c);
    detail(-0.5, 1.3, 0.25, 1.34, 2.29, 0.05, 0xb9a99a, t.windows);
    detail(0.02, 1.1, 0.32, 0.05, 0.53, 0.07, silver, t.zinc);
    detail(-0.5, 0.17, 0.28, 1.47, 0.14, 0.046, silver, t.zinc);
    if (j === 4) {
      b.face(
        [
          [x - 5, 4.3, z + 0.8],
          [x + 4.6, 4.3, z + 0.8],
          [x, 6.45, z + 0.8],
        ],
        t.shingle,
        [
          [0, 0],
          [9.6, 0],
          [5, 2.15],
        ],
        [0, 1, 2],
      );
    }
    b.panel(
      x,
      j === 4 ? 4.66 : 3.71,
      z + 0.87,
      j === 4 ? 6.9 : 7.92,
      j === 4 ? 1.94 : 1.03,
      a,
      (g, W, H) => {
        g.fillStyle = ["#242022", "#1b1c21", "#9f856e", "#ae1d16", "#40372f"][
          j
        ];
        if (j !== 4) g.fillRect(0, 0, W, H);
        g.fillStyle = ["#ffca82", "#fff4ed", "#ffdb72", "#fff5d8", "#f2ebc8"][
          j
        ];
        g.font =
          j === 3
            ? "italic bold 85px Georgia"
            : j === 4
              ? "italic 151px Georgia"
              : "bold 69px Arial";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(
          signs[j],
          j === 3 ? 244 : W / 2,
          j === 4 ? H * 0.4 : H * 0.5,
          j === 3 ? 400 : W * 0.92,
        );
        if (j === 3) {
          g.font = "bold 30px Arial";
          g.fillText("MEDITERRANEAN GRILL", 724, H * 0.5);
        }
        if (j === 4) {
          g.fillStyle = "#abd8a1";
          g.font = "bold 48px Arial";
          g.fillText("Fresh Café", W / 2, H * 0.81);
        }
      },
      1024,
    );
    if (j === 3) {
      b.sign(
        x - 2.42,
        1.9,
        z + 0.28,
        1.05,
        0.37,
        a,
        "O P E N",
        "#191925",
        "#ff6648",
      );
      b.sign(x + 2.57, 1.74, z + 0.09, 1.36, 0.76, a, "SHAWARMA", "#ad2c21");
    }
    b.walls.add([x - 4.12, z + 0.44], [x + 4.12, z + 0.14]);
  }
}
export function slc(b) {
  b.floor(
    [
      [-51.3, -74.03],
      [-47.85, -82.1],
      [-45.25, -87.92],
      [-41.12, -91.74],
      [-30.67, -100.21],
      [-26.66, -99.94],
      [-26.18, -74.02],
    ],
    0.035,
    t.pavers,
  );
  b.walls.poly([
    [-49.51, -74.23],
    [-26.34, -74.23],
    [-26.52, -91.29],
  ]);
  b.walls.add([-26.54, -96.24], [-26.64, -99.76]);
  for (const [x, z] of [
    [-64.05, -149.12],
    [-60.6, -152.59],
    [-57.26, -156.06],
    [-49.54, -160.17],
    [-45.03, -163.38],
    [-64.04, -158.02],
    [-61.24, -161.74],
    [-57.77, -165.46],
    [-54.51, -168.98],
    [-44.43, -76.44],
    [-41.45, -77.86],
    [-38.13, -78.01],
    [-34.03, -78.53],
    [-29.09, -82.63],
    [-29.09, -85.99],
    [-29.11, -89.11],
    [-40.66, -83.62],
  ]) {
    b.walls.add([x, z], [x, z], 1.06, false);
    b.contact(x, z, 3.65, 3.71);
  }
  b.floor(
    [
      [-27, -106.6],
      [-27, -98.6],
      [-17.9, -98.6],
      [-11.47, -103.77],
      [-11.86, -108],
      [-16.09, -108],
      [-16.56, -143.57],
      [-19.87, -143.46],
      [-19.69, -106.6],
    ],
    0.036,
    t.pavers,
  );
  b.floor(
    [
      [-20.06, -141.6],
      [-13.6, -141.6],
      [-14.34, -176.93],
      [-17.33, -211.45],
      [-22.37, -211.21],
      [-19.08, -175.82],
    ],
    0.034,
    t.pavers,
  );
  b.floor(
    [
      [-91.5, -157.49],
      [-84.44, -163.69],
      [-77.27, -156.98],
      [-48.32, -187.75],
      [-41.24, -181.13],
      [-39.99, -159.78],
      [-50.53, -153.39],
      [-54.52, -156.13],
      [-63.06, -144.96],
      [-61.92, -143.77],
      [-64.57, -141.1],
      [-66.55, -143],
      [-70.74, -138.48],
      [-77.98, -145.49],
      [-91.69, -139.5],
      [-93.46, -140.88],
      [-81.82, -146.72],
    ],
    0.032,
    t.pavers,
  );
  for (let j = 0; j < 8; j++)
    b.walls.add(
      [-16.99, -106.9 - j * 4.94],
      [-16.99, -106.9 - j * 4.94],
      0.264,
    );
  for (const x of [-12.74, -3.26])
    for (const z of [-133.17, -128.09, -123.01, -117.93, -112.85])
      b.walls.rect(x, z, 0.114, 0.114);
  for (const x of [-8.17, 4.54, 17.12, 29.74])
    for (const z of [-148.36, -145.41]) b.walls.rect(x, z, 0.362, 0.472);
  b.walls.add([-85.61, -162.46], [-76.43, -153.8], 1.12);
  b.panel(-21.512, 7.56, -212.36, 3.37, 7.79, PI / 2, (g, w, h) => {
    g.fillStyle = "#17181b";
    g.fillRect(0, 0, w, h);
    g.textAlign = "center";
    g.fillStyle = "#ffcf0a";
    g.fillRect(0.13 * w, h * 0.044, w * 0.74, h * 0.033);
    g.font = "bold 100px Arial";
    g.fillText("WATERLOO", w * 0.5, h * 0.775, w * 0.84);
    g.fillStyle = "#fff";
    g.font = "bold 75px Arial";
    g.fillText("GO BLACK", w * 0.5, h * 0.21, w * 0.84);
    g.fillText("GO GOLD", w * 0.5, h * 0.49, w * 0.84);
    g.fillRect(w * 0.33, h * 0.825, w * 0.34, h * 0.015);
  });
}
export function porter(b) {
  b.floor(
    [
      [35, 215],
      [90, 215],
      [90, 237],
      [35, 237],
    ],
    0.031,
    t.pavers,
  );
  b.box(72, 0.38, 228, 11.8, 0.76, 0.74, 0xd3cdbf);
  b.walls.rect(72, 228, 11.8, 0.8, false);
  b.panel(
    72,
    1.85,
    228,
    11.5,
    2.34,
    0,
    (g, w, h) => {
      g.fillStyle = "#14171a";
      g.font = "bold 118px Arial";
      g.fillText("UNIVERSITY OF", 20, 128, w - 24);
      g.fillRect(0, 146, w, 9);
      g.font = "bold 288px Arial";
      g.fillText("WATERLOO", 0, h - 3, w);
    },
    2048,
  );
  for (let x of [64, 80]) {
    b.pole(x, 2.51, 229, 0.117, 5.05, graphite);
    b.pole(x, 0.34, 229, 0.56, 0.66, 0xbab8aa);
    b.pole(x, 5.08, 229, 1.08, 0.14, graphite);
    for (let side of [-1, 1])
      b.tube([x, 4.46, 229], [x + side * 0.39, 5, 229], 0.038, graphite);
  }
}
