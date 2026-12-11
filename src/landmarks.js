import * as T from "three";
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
// Each triangular folded-aluminium facet is flat shaded, rather than a decal.
export function facets(b, a, c, height, west = false) {
  const dx = c[0] - a[0],
    dz = c[1] - a[1],
    len = Math.hypot(dx, dz),
    n = west ? Math.round(len / 5) : Math.max(1, Math.round(len / 5.15)),
    rows = 10;
  const point = (i, k, r = 0.21) => [
    a[0] + (dx * i) / n + (dz * r) / len,
    7.6 + ((height - 7.6) * k) / rows,
    a[1] + (dz * i) / n - (dx * r) / len,
  ];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      if (
        west
          ? ((a[1] > 0 ? i === n - 1 : i === 0) && k < 7) || k === 8
          : n >= 5 &&
            ((i === Math.floor(n * 0.28) && k < 6) ||
              (dz > -0.8 &&
                dx < 0 &&
                k % 3 !== 2 &&
                k < 5 &&
                i > 0 &&
                i < n - 1))
      )
        continue;
      const corners = [
        point(i, k),
        point(i + 1, k),
        point(i + 1, k + 1),
        point(i, k + 1),
      ];
      const apex = point(i + 0.5, k + 0.5, 0.66);
      for (let j = 0; j < 4; j++) {
        const p = corners[j],
          q = corners[(j + 1) % 4];
        const mesh = (facetMaterial[j] ??= new T.MeshStandardMaterial({
          color: [0x7e949e, 0xadc3cb, 0xe4edf0, 0xced8dd][j],
          roughness: 0.36,
          metalness: 0.28,
          side: T.DoubleSide,
        }));
        b.face(
          [p, q, apex],
          mesh,
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          [0, 1, 2],
        );
      }
    }
}
const facetMaterial = [];
export function quantum(b) {
  // Hexagonal exoskeleton stands proud of the nano tower; the computing wing has dark vertical fins.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const x = 4 + i * 7.63,
        z = 8.91,
        y = 9.8 + j * 6.9 + (i % 2) * 3.45;
      const points = Array.from({ length: 6 }, (_, k) => [
        x + 4.99 * Math.cos((k * PI) / 3),
        y + 3.97 * Math.sin((k * PI) / 3),
        z,
      ]);
      points.forEach(([u, v, w], k) => {
        const next = points[(k + 1) % 6];
        if (next[1] > 27 || v > 27) return;
        b.tube([u, v, w], next, 0.136, graphite);
        b.tube([u, v, w], [u, v, w - 0.91], 0.17, 0x707a7c);
        b.box(u, v, w, 0.41, 0.32, 0.18, 0x676c6e);
      });
    }
  b.box(-14, 2.25, 8.55, 20, 4.5, 0.91, 0x362d22);
  for (let i = 0; i < 14; i++) {
    b.box(-23.12 + i * 1.4, 2.15, 9.04, 1.32, 3.72, 0.13, 0xd34213);
    b.box(
      -23.12 + i * 1.4,
      0.38,
      9.17,
      1.31,
      0.092,
      0.09,
      0xffc77c,
      0,
      0,
      0,
      t.lit,
    );
  }
}
export function slc(b) {
  b.box(-18.45, 3.41, -123, 3.28, 0.31, 31, silver);
  for (let z = -112; z > -144; z -= 5.8)
    b.pole(-17.47, 1.68, z, 0.26, 3.38, white);
  for (let i = 0; i < 6; i++) {
    const z = -113 - i * 5.48,
      x = -13.5;
    b.pole(x, 1.37, z, 0.056, 2.72, graphite);
    const dome = new T.ConeGeometry(1.92, 0.56, 8);
    b.shape(dome, x, 2.68, z, 1, 1, 1, white);
    b.pole(x, 0.72, z, 1.27, 0.082, 0x716952);
    for (let s of [-1, 1]) {
      b.box(x + s * 0.92, 0.43, z, 0.47, 0.064, 0.49, graphite);
      b.pole(x + s * 0.92, 0.22, z, 0.07, 0.43, graphite);
      b.box(x + s * 1.13, 0.71, z, 0.059, 0.56, 0.51, graphite);
    }
    b.walls.add([x, z], [x, z], 1.12, false);
  }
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
