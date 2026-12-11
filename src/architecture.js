import { PI, rand, textures as tx, mid, bounds } from "./build";
import { places } from "./places";
const steel = 0x41494c,
  white = 0xd5d4ca,
  cream = 0xb8b1a1,
  red = 0xbb2633;
const glass = ["E5", "PSE", "STC", "SLC", "QNC", "EIT", "EV3", "AHS", "EC5"];
function pane(b, a, c, base, h, num, code) {
  const [x, z] = a,
    [u, v] = c,
    w = Math.hypot(x - u, z - v);
  if (w < 0.2) return;
  const angle = -Math.atan2(v - z, u - x),
    t = code === "M4",
    dc = code === "DC";
  b.wall(a, c, base, h, tx.glass);
  const n = Math.max(1, Math.round(w / (t ? 1.7 : dc ? 1.45 : 1.85)));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b.box(
      x + (u - x) * k,
      base + h / 2,
      z + (v - z) * k,
      t && i % 3 !== 0 ? 1.23 : 0.09,
      h,
      t ? 0.35 : code === "SLC" ? 0.46 : 0.19,
      t
        ? [0x9e8b77, 0xb4aaa2, 0x8c827a, 0xccc6be][i % 4]
        : dc
          ? 0x95a59e
          : white,
      angle,
    );
  }
  for (let i = 0; i <= num; i++)
    b.line(
      a,
      c,
      base + (h * i) / num,
      0.24,
      dc ? 0.065 : t ? 0.12 : 0.23,
      dc ? white : steel,
    );
}
function shell(b, p, levels, code, material, base = 0) {
  const h = levels * 3.85,
    full = glass.includes(code),
    isBrick =
      material === "brick" ||
      (!full &&
        material !== "concrete" &&
        code !== "DC" &&
        code !== "LIB" &&
        code !== "PAC");
  b.floor(p, base + h, tx.stone);
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      c = p[i],
      dx = c[0] - a[0],
      dz = c[1] - a[1],
      w = Math.hypot(dx, dz);
    if (w < 0.06) continue;
    const angle = -Math.atan2(dz, dx);
    if ((full && w > 3) || (code === "M3" && w > 7 && i % 3 !== 0)) {
      pane(b, a, c, base, h, levels * 2, code);
      if (code === "QNC" || code === "PSE") {
        for (let k = 0; k < w - 2; k += 3) {
          const offset = code === "QNC" ? (Math.floor(k / 3) % 2 ? 1 : -1) : 1;
          b.box(
            a[0] + (dx * (k + 1.5)) / w,
            base + h * 0.53,
            a[1] + (dz * (k + 1.5)) / w,
            code === "QNC" ? 0.23 : 1.6,
            h * 0.89,
            0.52,
            code === "QNC" ? 0xbcbfc0 : 0xc9cfd1,
            angle,
            0,
            offset * 0.12,
          );
        }
      }
    } else {
      b.wall(a, c, base, h, isBrick ? tx.brick : tx.stone);
      if (w >= 2.6) {
        const n = Math.ceil(w / 5);
        for (let j = 0; j < levels; j++) {
          const y = base + 2.12 + 3.85 * j;
          if (code === "DC" && levels === 1) continue;
          b.box(
            (a[0] + c[0]) / 2,
            y,
            (a[1] + c[1]) / 2,
            w - 0.8,
            1.96,
            0.17,
            0x819ba9,
            angle,
            0,
            0,
            tx.glass,
          );
          b.line(a, c, y - 1, 0.31, 0.12, cream);
        }
        for (let k = 1; k < n; k++)
          b.box(
            a[0] + (dx * k) / n,
            base + h / 2,
            a[1] + (dz * k) / n,
            0.2,
            h,
            0.24,
            steel,
            angle,
          );
      }
    }
    b.line(a, c, base + h, 0.36, 0.34, code === "M3" ? white : steel);
  }
}
function math(b) {
  // MC's recessed podium, external stair cores and rows of flared window fins.
  b.box(60.5, 5.85, -105, 58, 11.7, 74, 0x68665e);
  b.box(60.5, 17.85, -105, 63, 12.3, 80, 0xada697);
  for (let side = 0; side < 4; side++) {
    let a = (side * PI) / 2,
      s = Math.sin(a),
      c = Math.cos(a),
      w = side % 2 ? 80 : 63,
      d = side % 2 ? 31.5 : 40;
    const piece = (x, y, z, W, H, D, col, r = 0) =>
      b.box(60.5 + c * x + s * z, y, -105 - s * x + c * z, W, H, D, col, a, r);
    for (let j = 0; j < 3; j++) {
      piece(0, 13.4 + 3.48 * j, d, w - 2, 2.5, 0.17, 0x344147);
      const n = Math.floor(w / 2.18);
      for (let i = 1; i < n; i++)
        piece(
          -w / 2 + (w * i) / n,
          13.47 + 3.48 * j,
          d + 0.29,
          0.44,
          2.64,
          1.03,
          white,
          -0.22,
        );
    }
    for (let i = 3; i < w; i += 7)
      piece(i - w / 2, 5.86, d - 1, 1.26, 11.72, 2.35, 0x978e80);
    piece(0, 7.7, d - 1.5, w - 3, 1.95, 0.35, 0x353a39);
    piece(0, 4.6, d - 1.5, w - 3, 2.7, 0.38, 0xa19a8e);
  }
  for (const x of [38.5, 82.5])
    for (const z of [-62, -144]) {
      b.box(x, 13, z, 7.6, 26, 9.6, 0xb6ae9e);
      for (let i = 1; i < 7; i++)
        b.box(x, i * 3.68, z, 7.7, 0.065, 9.7, 0x857f74);
    }
  b.box(60, 4, -61, 42, 8, 8, 0xaca595);
  b.sign(60, 6, -56.91, 16, 1.3, 0, "MATHEMATICS & COMPUTER", "#373b39");
}
function m4(b) {
  b.box(137, 3.58, -120.5, 61, 7.16, 38, 0x45575a);
  for (let i = 0; i < 13; i++) {
    b.pole(107 + i * 5, 3.7, -100.5, 0.63, 7.4, cream);
    b.box(
      107 + i * 5,
      1,
      -98.4,
      4.96,
      2,
      0.15,
      i % 4 === 0 ? 0x252c31 : 0x52645d,
    );
  }
  b.box(137, 7.31, -120.5, 64, 1, 40.4, white);
  b.box(137, 21.24, -120.5, 64, 0.64, 40.4, white);
  const p = [
    [105, -100.6],
    [169, -100.6],
    [169, -140.4],
    [105, -140.4],
    [105, -100.6],
  ];
  for (let i = 1; i < p.length; i++)
    pane(b, p[i - 1], p[i], 7.75, 13.3, 4, "M4");
  for (let x of [105, 169]) b.box(x, 14.36, -100.5, 0.61, 14.1, 0.62, white);
  b.sign(
    137,
    1.2,
    -98.28,
    8,
    1.28,
    0,
    "M4    /    MATHEMATICS 4",
    "#191b1e",
    "#ffcd33",
  );
  b.walls.add([105, -98.4], [169, -98.4]);
}
function davis(b, data) {
  for (const [m, f, p] of data.dc)
    if (m !== "glass" || bounds(p)[0] > 210) shell(b, p, +f, "DC", m);
  // Glazed spine with quarter-round shoulders on both sides.
  for (let side of [-1, 1]) {
    const X = 216.2 + 16.2 * side;
    for (let i = 0; i <= 10; i++) {
      const point = (k) => [
        X + side * 5 * Math.cos((k * PI) / 20),
        10.5 + 5 * Math.sin((k * PI) / 20),
      ];
      const [x, y] = point(i),
        [u, v] = i ? point(i - 1) : [x, 0];
      b.face(
        [
          [x, y, -156.5],
          [x, y, -35.8],
          [u, v, -35.8],
          [u, v, -156.5],
        ],
        tx.atrium,
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
      );
      b.box(x, y, -96.15, 0.086, 0.084, 120.7, white);
      for (let j = 0; j < 74; j++) {
        const z = -156.4 + j * 1.65,
          thick = j % 12 === 2;
        b.tube(
          [x, y, z],
          [u, v, z],
          thick ? 0.36 : 0.092,
          thick ? 0x537378 : 0xc0c6bf,
        );
      }
    }
    for (let k = 1; k < 8; k++)
      b.box(X + side * 5, 1.32 * k, -96.15, 0.097, 0.08, 120.75, 0xb2b8af);
    const x = X + side * 5;
    for (const z of [-113.6, -110.3, -102.1, -98.8]) {
      b.pole(x + side * 0.78, 4, z, 0.25, z === -110.3 ? 11 : 8, red);
      for (const y of [1, 3.4, 6.8])
        b.pole(x + side * 0.78, y, z, 0.32, 0.12, 0xd03d42);
    }
    b.box(x + side * 2.3, 3.39, -106, 5, 0.18, 8.1, red);
    for (let z of [-109.75, -102.25]) {
      b.pole(x + side * 4.45, 2, z, 0.17, 4, red);
      b.tube([x + side * 0.78, 6, z], [x + side * 4.45, 3.55, z], 0.12, red);
    }
  }
  // Visible mezzanines, services and roof ribs behind the curtain wall.
  for (let y of [4.6, 8.9, 12.4]) {
    b.box(216.2, y, -96, 31, 0.32, 120, cream);
    for (let x of [200, 232]) {
      b.box(x, y + 1.1, -96, 0.065, 0.088, 119, 0xe6ae42);
      b.box(x, y - 0.27, -96, 0.21, 0.21, 119, 0x285358);
      for (let j = 0; j < 40; j++) {
        b.box(x, y + 0.6, -154 + j * 3, 0.064, 1.14, 0.061, steel);
        b.box(x, y - 0.5, -154 + j * 3, 0.26, 0.084, 1.74, 0xffe8bb);
      }
    }
  }
  for (let z = -154; z < -35; z += 6) {
    for (let x of [202, 230]) b.pole(x, 6.2, z, 0.31, 12.4, 0x46615e);
    b.box(216.2, 13.2, z, 32, 0.47, 0.22, white);
  }
  b.box(216, 6.22, -96, 19, 12.45, 119, 0x314c50);
  b.box(216.2, 15.45, -96, 32.5, 0.15, 121, 0x688584);
  for (const z of [-156.5, -35.8])
    pane(b, [195, z], [237.4, z], 0, 14.45, 10, "DC");
  b.sign(
    237.6,
    4.23,
    -106,
    8.55,
    0.88,
    PI / 2,
    "WILLIAM G. DAVIS CENTRE",
    "#20393c",
  );
}
function landmark(b, p) {
  const { id, x, z, angle: a, name } = p,
    s = Math.sin(a),
    c = Math.cos(a);
  if (id === "ION" || id === "LZ" || id === "M4") return;
  if (p.interior) {
    b.walls.add(
      [x - 2.1 * c + 0.3 * s, z + 2.1 * s + 0.3 * c],
      [x + 2.1 * c + 0.3 * s, z - 2.1 * s + 0.3 * c],
    );
    b.box(x, 0.05, z, 5, 0.1, 2, cream, a);
    for (let i = -1; i <= 1; i++) {
      b.box(
        x + i * 1.38 * c,
        1.38,
        z - i * 1.38 * s,
        1.38,
        2.76,
        0.36,
        0x343b3b,
        a,
      );
      b.box(
        x + i * 1.38 * c + 0.2 * s,
        1.39,
        z - i * 1.38 * s + 0.2 * c,
        1.25,
        2.48,
        0.06,
        0x61838a,
        a,
        0,
        0,
        tx.glass,
      );
      b.box(
        x + i * 1.38 * c + 0.25 * s,
        1.12,
        z - i * 1.38 * s + 0.25 * c,
        1.04,
        0.06,
        0.09,
        white,
        a,
      );
    }
  }
  const X = x + 6 * s - 4 * c,
    Z = z + 6 * c + 4 * s;
  b.box(X, 1.52, Z, 1.2, 3.04, 0.22, 0x171819, a);
  b.walls.add([X, Z], [X, Z], 0.46);
  b.panel(X + 0.118 * s, 1.62, Z + 0.118 * c, 1.18, 2.8, a, (g, W, H) => {
    g.fillStyle = "#151719";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "white";
    g.font = "bold 57px Arial";
    g.fillText("UNIVERSITY OF", 28, 82);
    g.font = "bold 76px Arial";
    g.fillText("WATERLOO", 24, 163, W - 48);
    ["#ffed85", "#ffda41", "#ffcb05", "#edab00"].forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect((i * W) / 4, 194, W / 4, 36);
    });
    g.fillStyle = "white";
    g.font = "bold 222px Arial";
    g.fillText(id, 22, 535, W - 50);
    g.font = "48px Arial";
    name
      .split(" ")
      .forEach((word, i) => g.fillText(word, 30, 635 + i * 55, W - 52));
    g.fillStyle = "#ffcc00";
    g.fillRect(0, H - 208, W, 208);
    g.fillStyle = "#16171b";
    g.font = "bold 112px Arial";
    g.fillText("↑", 34, H - 70);
  });
}
export function architecture(b, data) {
  for (const [code, name, levels, material, p] of data.buildings) {
    if (code !== "DC") b.walls.poly(p);
    if (code === "MC") math(b);
    else if (code === "M4") m4(b);
    else if (code === "DC") {
      for (const [m, f, q] of data.dc) b.walls.poly(q);
      davis(b, data);
    } else if (code === "LIB") {
      shell(b, p, 2, code, "concrete");
      b.box(62, 24, 190, 32, 32, 32, 0xebe5d6);
      for (let j = 0; j < 4; j++)
        for (let i = -14; i <= 14; i += 2) {
          const a = (j * PI) / 2,
            x = 62 + 16 * Math.sin(a) + i * Math.cos(a),
            z = 190 + 16 * Math.cos(a) - i * Math.sin(a);
          for (let k = 0; k < 8; k++)
            b.box(x, 10 + k * 4, z, 0.34, 3.36, 0.22, 0x4a4e4d, a);
          b.box(
            x + 0.5 * Math.cos(a),
            24,
            z - 0.5 * Math.sin(a),
            0.22,
            32,
            0.58,
            white,
            a,
          );
        }
    } else
      shell(
        b,
        p,
        Math.min(+levels || { PAC: 3, SCH: 3, HH: 4 }[code] || 2, 19),
        code,
        material,
      );
  }
  for (const path of data.bridges)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        c = path[i];
      b.line(a, c, 7.6, 3.7, 4.2, 0x507581, tx.glass);
      for (const h of [5.5, 9.7]) b.line(a, c, h, 4, 0.28, white);
      const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2);
      for (let j = 0; j < n; j++)
        b.box(
          a[0] + ((c[0] - a[0]) * j) / n,
          7.6,
          a[1] + ((c[1] - a[1]) * j) / n,
          0.1,
          4.2,
          3.96,
          white,
          -Math.atan2(c[1] - a[1], c[0] - a[0]),
        );
    }
  for (const [name, p] of data.shops) {
    const [a, c, d, e] = bounds(p),
      x = (a + c) / 2,
      w = Math.min(15, c - a);
    if (x < 380 || x > 540) continue;
    const main = name.startsWith("Lazeez");
    const z = main ? 60.9 : e + 0.12;
    b.box(x, 1.6, z, w, 3.2, 0.18, 0x344b51);
    for (let i = 0; i < w; i += 1.5)
      b.box(x - w / 2 + i, 1.6, z + 0.12, 0.09, 3.2, 0.2, steel);
    b.walls.add([x - w / 2, z + 0.26], [x + w / 2, z + 0.26]);
    if (main) {
      b.box(x, 1.47, z + 0.18, 1.56, 2.94, 0.16, 0x1d2123);
      b.box(x, 1.51, z + 0.29, 1.39, 2.67, 0.1, 0x91b4bb, 0, 0, 0, tx.glass);
      b.box(x + 0.55, 1.28, z + 0.38, 0.041, 0.64, 0.072, white);
      b.sign(
        x - 2.36,
        1.94,
        z + 0.27,
        1.4,
        0.49,
        0,
        "O P E N",
        "#171820",
        "#ff6048",
      );
      b.box(x, 3.19, z + 0.43, w, 0.12, 1.04, red);
    }
    b.sign(
      x,
      3.9,
      z + 0.22,
      w,
      1.25,
      0,
      main ? "LAZEEZ   SHAWARMA" : name,
      main ? "#ba2228" : "#252c30",
    );
  }
  places.forEach((p) => landmark(b, p));
}
