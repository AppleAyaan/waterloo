import { shops, facets, quantum, slc, porter } from "./landmarks";
import { math, m4 } from "./math";
import { davis } from "./davis";
import { PI, textures as tx, bounds } from "./build";
import { places } from "./places";
const steel = 0x41494c,
  white = 0xd5d4ca,
  cream = 0xb8b1a1;
const glass = ["E5", "PSE", "STC", "SLC", "QNC", "EIT", "EV3", "AHS", "EC5"];
function pane(b, a, c, base, h, num, code) {
  const [x, z] = a,
    [u, v] = c,
    w = Math.hypot(x - u, z - v);
  if (w < 0.2) return;
  const angle = -Math.atan2(v - z, u - x);
  b.wall(a, c, base, h, tx.windows);
  const n = Math.max(1, Math.round(w / 1.85));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    b.box(
      x + (u - x) * k,
      base + h / 2,
      z + (v - z) * k,
      0.09,
      h,
      code === "SLC" ? 0.46 : 0.19,
      white,
      angle,
    );
  }
  for (let i = 0; i <= num; i++)
    b.line(a, c, base + (h * i) / num, 0.24, 0.23, steel);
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
      if (code === "PSE" && w > 6) facets(b, a, c, h);
      if (code === "QNC" && a[1] < 6) {
        for (let k = 0; k < w - 2; k += 3) {
          b.box(
            a[0] + (dx * (k + 1.5)) / w,
            base + h * 0.53,
            a[1] + (dz * (k + 1.5)) / w,
            1.05,
            h * 0.89,
            0.52,
            0x2e3841,
            angle,
            0,
            0,
          );
        }
      }
    } else {
      b.wall(a, c, base, h, isBrick ? tx.brick : tx.stone);
      if (w >= 2.6) {
        const n = Math.ceil(w / 5);
        for (let j = 0; j < levels; j++) {
          const y = base + 2.12 + 3.85 * j;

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
            tx.windows,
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
        tx.windows,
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
  const X = x + (id === "DC" ? 20 : 6) * s - 4 * c,
    Z = z + 6 * c + (id === "DC" ? 6.6 : 4) * s;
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
  for (const [code, name, levels, material, footprint] of data.buildings) {
    const p =
      code === "SLC"
        ? footprint.filter(([x, z]) => x < 0 || z < -150 || z > -144)
        : footprint;
    if (code !== "DC") b.walls.poly(p);
    if (!code && p.some(([x, z]) => x > 422 && x < 467 && z > 40 && z < 62)) {
      shops(b);
      continue;
    }
    if (code === "QNC") quantum(b);
    if (code === "SLC") slc(b);
    if (code === "LIB") porter(b);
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
  for (const path of [
    ...data.bridges,
    [
      [-19, -146.8],
      [34, -146.8],
    ],
  ])
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        c = path[i];
      b.line(a, c, 7.6, 3.7, 4.2, 0xb4d1dc, tx.windows);
      if (a[0] > 300 && a[0] < 380 && a[1] > 7 && a[1] < 40) {
        const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
        for (let q = 6; q < len; q += 19) {
          const x = a[0] + ((c[0] - a[0]) * q) / len,
            z = a[1] + ((c[1] - a[1]) * q) / len;
          if (x > 331 && x < 354) continue;
          b.pole(x, 2.72, z, 1.18, 5.5, cream);
          b.walls.add([x, z], [x, z], 0.59);
        }
      }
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
    if (x > 422 && x < 467 && e > 40 && e < 62) continue;
    const z = e + 0.12;
    b.box(x, 1.6, z, w, 3.2, 0.18, 0x344b51);
    for (let i = 0; i < w; i += 1.5)
      b.box(x - w / 2 + i, 1.6, z + 0.12, 0.09, 3.2, 0.2, steel);
    b.walls.add([x - w / 2, z + 0.26], [x + w / 2, z + 0.26]);
    b.sign(x, 3.9, z + 0.22, w, 1.25, 0, name, "#252c30");
  }
  places.forEach((p) => landmark(b, p));
}
