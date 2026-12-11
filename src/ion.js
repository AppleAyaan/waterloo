import * as T from "three";
import { Build, PI, textures as t } from "./build";

const blue = 0x0065a9,
  ink = 0x151e24,
  white = 0xeaeae4,
  steel = 0x7d8584;
const enamel = (color) =>
  new T.MeshStandardMaterial({
    color,
    roughness: 0.26,
    metalness: 0.14,
    side: T.DoubleSide,
  });
const shell = enamel(white),
  trim = enamel(blue),
  seal = enamel(ink);
function cab(b, s) {
  // Rounded cross sections of the cab skirt, windscreen and roof.
  const glass = t.glass.clone();
  glass.color.set(0x192127);
  glass.envMapIntensity = 0.49;
  glass.roughness = 0.067;
  const profile = [
    [0.34, 1.19, 3.72, shell],
    [0.47, 1.28, 3.89, shell],
    [0.79, 1.32, 3.99, shell],
    [1, 1.32, 3.98, seal],
    [1.22, 1.32, 3.96, glass],
    [1.93, 1.31, 3.84, glass],
    [2.69, 1.29, 3.58, glass],
    [3.07, 1.26, 3.37, glass],
    [3.27, 1.19, 3.14, glass],
    [3.34, 1.1, 2.91, trim],
  ];
  function section([y, r, z]) {
    const p = [[-r, y, 2.3 * s]];
    for (let j = 0; j <= 16; j++) {
      const a = (j * PI) / 16;
      p.push([
        -r * Math.cos(a),
        y,
        s * (2.38 + (z - 2.38) * Math.pow(Math.sin(a), 0.59)),
      ]);
    }
    p.push([r, y, 2.3 * s]);
    return p;
  }
  for (let i = 0; i < profile.length - 1; i++) {
    const a = section(profile[i]),
      c = section(profile[i + 1]);
    for (let j = 0; j < a.length - 1; j++) {
      const stripe = i > 2 && (j === 2 || j === 15);
      const m = stripe || (i > 6 && (j <= 1 || j >= 16)) ? trim : profile[i][3];
      b.face([a[j], a[j + 1], c[j + 1], c[j]], m, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
    }
  }
  for (const j of [-1, 1]) {
    for (const r of [0.61, 0.83])
      b.pole(
        j * r,
        1.1,
        s * (3.99 - 0.34 * r * r),
        0.12,
        0.069,
        white,
        0,
        PI / 2,
        0,
        r === 0.61 ? t.lit : t.painted,
      );
    b.tube([j * 0.38, 1.25, s * 3.98], [j * 0.8, 1.86, s * 3.72], 0.025, ink);
  }
  b.sign(
    0,
    2.67,
    s * 3.64,
    1.05,
    0.23,
    s === 1 ? 0 : PI,
    s === 1 ? "301  FAIRWAY" : "301  CONESTOGA",
    "#11171b",
    "#ffb53a",
  );
  b.sign(
    0,
    1.1,
    4 * s,
    0.58,
    0.15,
    s === 1 ? 0 : PI,
    s === 1 ? "504A" : "504B",
    "#111820",
  );
}
export function vehicle(i) {
  const b = new Build(),
    end = i === 0 || i === 4,
    dir = i === 0 ? 1 : -1;
  const length = end ? 5.21 : 5.79,
    mid = end ? -0.29 * dir : 0;
  const part = (y, w, h, color, m) =>
    b.box(0, y, mid, w, h, length, color, 0, 0, 0, m);
  part(0.81, 2.65, 0.96, white, t.painted);
  part(2.055, 2.65, 1.55, ink);
  part(2.985, 2.61, 0.32, white);
  part(3.24, 2.53, 0.21, blue, t.painted);
  part(3.38, 2.19, 0.13, steel);
  part(0.295, 2.23, 0.19, ink);
  for (const s of [-1, 1]) {
    b.pole(s * 1.23, 3.2, mid, 0.27, length, blue, 0, PI / 2, 0, t.painted);
    const rot = (PI / 2) * s;
    const panel = (z, y, w, h, c, m, r = 1.334) =>
      b.box(s * r, y, z, w, h, 0.024, c, rot, 0, 0, m);
    for (let j = -2; j <= 2; j++) {
      const z = mid + (j * length) / 5;
      panel(z, 2.05, length / 5 - 0.078, 1.39, 0x282e30, t.glass);
      panel(z, 2.55, length / 5, 0.048, ink, undefined, 1.352);
    }
    const doors = end ? [-0.74 * dir] : i === 2 ? [] : [0];
    for (const z of doors) {
      panel(z, 1.58, 1.58, 2.47, ink, t.painted, 1.366);
      for (let k of [-1, 1]) {
        panel(z + k * 0.38, 1.63, 0.647, 1.88, 0x263138, t.glass, 1.38);
        panel(z + k * 0.38, 0.43, 0.721, 0.08, steel, t.zinc, 1.38);
      }
    }
    if (i !== 2)
      b.panel(
        s * 1.37,
        0.975,
        end ? 0.73 * dir : 1.47,
        0.88,
        0.46,
        rot,
        (g, W, H) => {
          g.fillStyle = "#0068a5";
          g.font = "bold italic 255px Arial";
          g.textAlign = "center";
          g.fillText("ion", W / 2, H * 0.85);
          g.fillStyle = "#85af35";
          g.fillRect(87, 19, 36, 39);
        },
      );
    for (const z of [-1.97, 1.97])
      b.pole(s * 1.01, 0.39, z, 0.553, 0.19, ink, 0, 0, PI / 2);
  }
  if (i !== 4) {
    b.box(0, 1.79, -3.025, 2.48, 2.85, 0.34, ink);
    for (let k = 0; k < 5; k++)
      b.box(0, 1.78, -2.9 - k * 0.06, 2.58, 2.91, 0.029, 0x404349);
  }
  if (end) cab(b, dir);
  if (i === 2) {
    for (const x of [-0.46, 0.46]) {
      b.tube([x, 3.42, 1.17], [x, 4.46, -0.86], 0.048, ink);
      b.tube([x, 4.46, -0.86], [x, 5.65, 0.55], 0.046, ink);
    }
    b.box(0, 5.64, 0.55, 1.77, 0.083, 0.21, ink);
  }
  return b.finish();
}

export function station(b) {
  const a = -1.419,
    x = 309.95,
    z = -124,
    s = Math.sin(a),
    c = Math.cos(a);
  const point = (u, d) => [x + u * c + d * s, z - u * s + d * c];
  const panel = (u, y, offset, w, h, d, col, m) => {
    const [X, Z] = point(u, offset);
    b.box(X, y, Z, w, h, d, col, a, 0, 0, m);
  };
  const colors = [0xd4d5bf, 0x526562, 0x273f43, 0x7f9785, 0x91978c, 0x28363a];
  panel(0, 2.99, 0, 5.06, 5.72, 0.64, steel, t.zinc);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      panel(
        i - 2,
        0.75 + j * 1.13,
        0,
        0.994,
        1.117,
        0.69,
        colors[(i * 3 + j * 5 + i * j) % 6],
        t.painted,
      );
    }
  for (const side of [1, -1]) {
    const [X, Z] = point(0, 0.36 * side);
    b.sign(
      X,
      5.27,
      Z,
      5,
      0.83,
      side === 1 ? a : a + PI,
      "ion    University of Waterloo    GRT",
      "#19252a",
    );
  }
  b.walls.add(point(-2.5, 0), point(2.5, 0), 0.34);
  for (const k of [-1, 1]) {
    panel(13 * k, 3.52, 0, 21, 0.15, 3.07, steel, t.zinc);
    panel(13 * k, 3.61, 0, 21, 0.11, 3.15, 0x395950, t.glass);
    for (let j = 4; j <= 24; j += 4) {
      const u = k * j;
      panel(u, 1.79, 0, 0.15, 3.46, 0.15, steel, t.zinc);
      panel(u, 3.34, 0, 0.11, 0.16, 3, ink);
      if (j < 24) {
        panel(u + k * 2, 3.43, 0.94, 3.31, 0.036, 0.12, white, t.lit);
        const [X, Z] = point(u + k * 2, 0.03);
        b.wall(point(u, 0), point(u + k * 4, 0), 0.37, 2.73, t.atrium);
        b.box(X, 0.67, Z, 3.41, 0.12, 0.71, steel, a);
        b.walls.add(point(u, 0), point(u + k * 4, 0), 0.32);
      }
    }
  }
}
