import { greatHall, lowerHall } from "./student-centre";
import { furnish } from "./furnishings";
import * as T from "three";
import { PI, textures as t } from "./build";
import { storefronts, outlets } from "./directory";
const metal = 0x343335,
  oak = 0xa66e41,
  ivory = 0xede6d6,
  chrome = 0x999ea2;
const paint = (s) => parseInt(s.paint.slice(1), 16);
const ink = (s) => parseInt(s.ink.slice(1), 16);
const base = (s) =>
  s.kind === "tim" || s.kind === "pub"
    ? 0x563928
    : s.kind === "coffee"
      ? 0x957658
      : paint(s);
const coffee = (s) => ["tim", "tea", "coffee"].includes(s.kind);

const names = new Set(storefronts.map((o) => o.name));
export function plazaShell(name, p) {
  const [x, z] = p[0];
  return (
    (x > 375 && names.has(name)) ||
    [
      [480.83, 101.52],
      [389.31, 82.66],
      [386.82, 55.51],
    ].some(([u, v]) => u === x && v === z)
  );
}
function lettering(g, w, h, s) {
  const { name, kind, subtitle, paint, ink } = s;
  g.fillStyle = paint;
  g.fillRect(0, 0, w, h);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const title = (str, x, y, size, family, color, max = 0.94 * w) => {
    g.fillStyle = color;
    g.font = family.replace("!", size + "px");
    g.fillText(str, w * x, h * y, max);
  };
  if (kind === "tim") {
    title("Tim Hortons", 0.5, 0.45, h * 0.78, "italic bold ! Georgia", ink);
    g.strokeStyle = "#eed2b3";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.21, h * 0.86);
    g.quadraticCurveTo(w * 0.47, h * 0.74, w * 0.78, h * 0.82);
    g.stroke();
  } else if (name === "Subway") {
    title(
      "SUB",
      0.293,
      0.52,
      h * 0.82,
      "italic 900 ! Arial",
      "#ffcb2d",
      0.39 * w,
    );
    title(
      "WAY",
      0.69,
      0.52,
      h * 0.82,
      "italic 900 ! Arial",
      "#faf9ee",
      0.42 * w,
    );
  } else if (name === "Aunty's Kitchen") {
    title("AUNTY’S", 0.266, 0.49, h * 0.72, "900 ! Arial", ink, w * 0.44);
    title("KITCHEN", 0.735, 0.49, h * 0.72, "900 ! Arial", "#fff6e6", w * 0.45);
  } else if (
    name === "The Alley" ||
    name === "Sweet Dreams Teashop" ||
    name === "D Spot Dessert Cafe"
  ) {
    title(
      name === "The Alley"
        ? "T H E   A L L E Y"
        : name.split(" ").slice(0, 2).join(" "),
      0.5,
      0.355,
      h * 0.62,
      "italic bold ! Georgia",
      ink,
    );
    title(
      name === "Sweet Dreams Teashop" ? "t e a s h o p" : subtitle,
      0.5,
      0.803,
      h * 0.21,
      "! Georgia",
      ink,
    );
  } else {
    const serif = kind === "coffee" || kind === "pub" || name === "Kismet";
    const line = subtitle && w > h * 2.5;
    title(
      name.startsWith("青") ? "青蔬麻辣烫" : serif ? name : name.toUpperCase(),
      0.5,
      line ? 0.39 : 0.51,
      h * (line ? 0.565 : 0.69),
      serif ? "bold ! Georgia" : "900 ! Arial",
      ink,
    );
    if (line)
      title(
        subtitle.toUpperCase().split("").join(" "),
        0.5,
        0.815,
        h * 0.173,
        "bold ! Arial",
        ink,
        0.82 * w,
      );
  }
}
// Four distinct arcades. Face each window and lease line towards the pedestrian aisle.
export function arcades(b) {
  for (const { store: s, id, x, z, width: w, angle: a } of storefronts) {
    if (["RC", "SS", "IP", "WF"].includes(id)) continue;
    const c = Math.cos(a),
      r = Math.sin(a);
    const at = (u, d) => [x + c * u + r * d, z - r * u + c * d];
    const box = (u, y, d, W, H, D, col, m) => {
      const [X, Z] = at(u, d);
      b.box(X, y, Z, W, H, D, col, a, 0, 0, m);
    };
    const west = x < 444,
      north = z < 55,
      slats = x > 539 && z > 118 && x < 550;
    const half = w / 2,
      extent = Math.min(9, w + 2);
    const dark = slats ? 0x373739 : west ? 0x817165 : 0x775741;
    const door = west ? w * 0.21 : north ? -w * 0.196 : w * 0.16;
    const [X, Z] = at(0, 1.065);
    box(0, 3.59, 0.24, w + 0.012, 1.41, 1.37, dark);
    box(0, 4.36, 0.16, w + 0.034, 0.155, 1.65, slats ? metal : 0x43362e);
    box(0, 2.91, 0.33, w + 0.013, 0.105, 1.44, metal);
    box(0, 4.16, -extent / 2, w, 0.32, extent, 0x67584c);
    if (slats || west)
      for (let i = 0; i < 9; i++)
        box(
          0,
          3.02 + i * 0.145,
          0.931,
          w,
          0.032,
          0.043,
          slats ? 0x5f6061 : 0x635248,
        );
    if (!north && !slats) {
      b.face(
        [
          [...at(-half, 1.02)],
          [...at(half, 1.02)],
          at(half, -4.5),
          at(-half, -4.5),
        ].map(([u, v], i) => [u, i < 2 ? 4.41 : 5.49, v]),
        t.shingle,
        [
          [0, 0],
          [w, 0],
          [w, 5.6],
          [0, 5.6],
        ],
      );
      box(0, 4.73, -5.15, w, 1.34, 1.33, dark);
    }
    // Recesses are real geometry, including the display, ceiling and back wall.
    box(0, 1.63, -4.38, w, 3.26, 0.19, base(s));
    box(0, 1.02, -3.15, w * 0.84, 0.98, 0.84, 0x79543a);
    box(0, 1.51, -3.15, w * 0.86, 0.081, 0.91, ivory);
    box(0, 2.94, -2, w, 0.19, 4.11, 0xafa294);
    for (const k of [-1, 1]) {
      box(k * (half - 0.068), 1.51, -2.03, 0.13, 3.01, 4.45, dark);
      box(
        k * (half - 0.16),
        1.5,
        0.13,
        0.24,
        3,
        0.66,
        west ? 0xb6a083 : 0xa88a67,
      );
      for (let y = 0.4; y < 2.88; y += 0.33)
        box(k * (half - 0.16), y, 0.463, 0.24, 0.015, 0.016, 0x74614b);
    }
    for (let i = -1; i <= 1; i++) {
      box(i * w * 0.26, 2.07, -4.26, w * 0.216, 0.65, 0.06, 0x171616);
      box(i * w * 0.26, 2.26, -4.215, w * 0.18, 0.069, 0.018, ivory, t.lit);
      box(i * w * 0.267, 2.56, -1.31, 0.024, 0.64, 0.026, metal);
      b.pole(
        ...[at(i * w * 0.267, -1.31)[0], 2.22, at(i * w * 0.267, -1.31)[1]],
        0.28,
        0.153,
        paint(s),
      );
      box(i * w * 0.267, 2.13, -1.31, 0.215, 0.036, 0.213, ivory, t.lit);
    }
    for (const [lo, hi] of [
      [-half + 0.23, door - 0.76],
      [door + 0.76, half - 0.23],
    ]) {
      const n = Math.max(1, Math.round((hi - lo) / 1.35)),
        step = (hi - lo) / n;
      for (let i = 0; i < n; i++) {
        const u = lo + (i + 0.5) * step;
        b.wall(
          at(u - step * 0.5, 0),
          at(u + step * 0.5, 0),
          0.21,
          2.63,
          t.atrium,
        );
        box(u - step / 2, 1.49, 0.042, 0.065, 2.84, 0.12, metal);
        box(u, 2.41, 0.039, step, 0.045, 0.09, metal);
        box(u, 0.154, 0.01, step, 0.309, 0.13, metal);
      }
    }
    box(door, 1.46, 0.04, 1.565, 2.91, 0.12, metal);
    box(door, 1.38, 0.115, 1.37, 2.51, 0.055, 0x958776, t.glass);
    box(door + 0.54, 1.17, 0.208, 0.048, 0.64, 0.067, chrome, t.zinc);
    box(door, 0.175, 0.167, 1.37, 0.2, 0.063, chrome, t.zinc);
    const width = Math.min(w - 0.65, west ? 7.2 : 8.03);
    box(0, 3.62, 0.99, width + 0.08, 1.11, 0.128, metal);
    b.panel(
      X,
      3.62,
      Z,
      width,
      1.052,
      a,
      (g, W, H) => lettering(g, W, H, s),
      768,
    );
    const [U, V] = at(-Math.sign(door) * w * 0.25, 0.094);
    b.panel(
      U,
      1.44,
      V,
      Math.min(1.08, w * 0.21),
      1.21,
      a,
      (g, W, H) => {
        g.fillStyle = s.paint;
        g.fillRect(0, 0, W, H);
        g.fillStyle = s.ink;
        g.textAlign = "center";
        g.font = "900 41px Arial";
        g.fillText(s.menu[0]?.title || s.subtitle, W / 2, 62, W - 18);
        g.fillRect(28, 89, W - 56, 4);
        g.font = "bold 43px Arial";
        g.fillText(s.menu.length ? "OPEN" : "WELCOME", W / 2, H * 0.68, W - 18);
        g.font = "18px Arial";
        g.fillText("UNIVERSITY PLAZA", W / 2, H * 0.88);
      },
      256,
    );
    b.floor(
      [at(-half, 0.1), at(half, 0.1), at(half, 2.68), at(-half, 2.68)],
      0.033,
      t.path,
    );
    b.walls.add(at(-half, 0.2), at(half, 0.2));
  }
  // Back and party walls of the three continuous retail blocks.
  for (const p of [
    [
      [480.03, 81.17],
      [480.83, 101.52],
      [541.69, 102.1],
      [541.88, 108.6],
      [576.82, 108.34],
    ],
    [
      [404.54, 75.91],
      [393.4, 77.23],
      [389.31, 82.66],
      [423.47, 159.07],
      [441.77, 159.18],
    ],
    [
      [490, 51],
      [490, 38],
      [570, 34.4],
      [570.59, 47.68],
    ],
    [
      [540.55, 155.5],
      [563.18, 155.44],
      [563, 126.23],
      [557.4, 126.24],
      [557.4, 118.64],
      [540.37, 118.69],
    ],
    [
      [572.72, 143.35],
      [572.72, 153.06],
      [593.48, 153.24],
      [593.53, 143.53],
    ],
    [
      [576.3, 50.45],
      [576, 36.2],
      [588.37, 35.97],
      [588.68, 50.23],
    ],
  ]) {
    for (let j = 1; j < p.length; j++) b.wall(p[j - 1], p[j], 0, 4.28, t.brick);
    b.floor(p, 4.28, t.stone);
  }
}
// Counter components use shop-local metres. All counters are approachable on +Z.
function counter(b, s, x, z, w, face = 0, dc = false) {
  const dcTim = dc && s.kind === "tim";
  const c = Math.cos(face),
    r = Math.sin(face);
  const at = (u, d) => [x + u * c + d * r, z - u * r + d * c];
  function box(u, y, d, W, H, D, col, m) {
    const [X, Z] = at(u, d);
    b.box(X, y, Z, W, H, D, col, face, 0, 0, m);
  }
  function pole(u, y, d, D, H, col, m) {
    const [X, Z] = at(u, d);
    b.pole(X, y, Z, D, H, col, 0, 0, 0, m);
  }
  const screen = (u, y, d, W, H, draw, px = 512) => {
    const [X, Z] = at(u, d);
    b.panel(X, y, Z, W, H, face, draw, px);
  };
  const dark = base(s),
    accent = paint(s),
    tim = s.kind === "tim";
  box(0, 1.73, -2.48, w, 3.46, 0.16, dark);
  box(0, 3.32, -1.06, w, 0.16, 3.14, 0x453b32);
  box(0, 2.978, 0.29, w, 0.765, 0.34, dcTim ? 0xe7e3d9 : dark);
  if (dcTim) {
    box(0, 3.521, 0.245, w, 0.367, 0.385, 0xe7e3d9);
    for (let k of [-1, 1])
      box(k * (w / 2 - 0.321), 1.355, 0.297, 0.683, 2.578, 0.434, 0xeee9df);
  }
  box(0, 2.591, 0.28, w - 0.08, 0.033, 0.09, ivory, t.lit);
  screen(
    0,
    2.99,
    0.475,
    Math.min(w - 0.2, 6.1),
    0.71,
    (g, W, H) =>
      lettering(
        g,
        W,
        H,
        dcTim ? { ...s, paint: "#e8e4de", ink: "#be1323" } : s,
      ),
    768,
  );
  for (const side of [-1, 1]) {
    box(side * (w / 2 - 0.1), 1.32, -1, 0.199, 2.65, 2.99, dark);
    box(side * (w / 2 - 0.17), 1.36, 0.52, 0.06, 2.41, 0.084, chrome, t.zinc);
  }
  box(0, 0.53, 0, w - 0.3, 1.06, 0.82, dark);
  box(0, 1.057, 0, w - 0.2, 0.071, 0.92, tim ? 0xba3121 : ivory);
  box(0, 0.1, 0.425, w - 0.28, 0.18, 0.084, metal);
  box(0, 1.01, 0.428, w - 0.34, 0.023, 0.034, ink(s), t.zinc);
  for (let i = 0.29; i < w - 0.24; i += 0.123)
    box(i - w / 2, 0.596, 0.425, 0.012, 0.817, 0.021, 0x42362f);
  box(0, 0.46, -2.09, w - 0.38, 0.92, 0.63, chrome, t.zinc);
  box(0, 0.951, -2.09, w - 0.37, 0.064, 0.75, metal);
  const n = s.kind === "desk" ? 0 : s.menu.length;
  for (let i = 0; i < n; i++) {
    const W = (w - 0.56) / n,
      u = (i - (n - 1) / 2) * W;
    box(u, 2.14, -1.67, W - 0.023, 0.647, 0.079, metal);
    screen(
      u,
      2.14,
      -1.622,
      W - 0.067,
      0.59,
      (g, W, H) => {
        const item = s.menu[i];
        g.fillStyle = tim ? "#fff0cc" : "#211f1c";
        g.fillRect(0, 0, W, H);
        g.fillStyle = tim ? "#972227" : "#fff3d7";
        g.fillRect(0, 0, W, H * 0.11);
        g.textAlign = "center";
        g.font = "bold " + H * 0.22 + "px Arial";
        g.fillText(item?.title || s.subtitle, W / 2, H * 0.419, W * 0.91);
        g.font = "bold " + H * 0.3 + "px Georgia";
        g.fillText(
          item ? "$" + item.cost.toFixed(2) : "",
          W / 2,
          H * 0.84,
          W * 0.9,
        );
      },
      256,
    );
  }
  // Card terminal, customer display and receipt slot.
  const register = -w * 0.18;
  box(register, 1.26, 0.046, 0.055, 0.33, 0.061, metal);
  box(register, 1.428, 0.046, 0.53, 0.35, 0.094, metal);
  box(register, 1.428, 0.098, 0.476, 0.288, 0.017, 0x305454);
  box(register, 1.462, 0.11, 0.352, 0.035, 0.007, 0x8cc4a4);
  box(register - 0.437, 1.158, 0.219, 0.17, 0.129, 0.245, metal);
  if (coffee(s) || s.kind === "oven") {
    // Glass case with offset shelves, individual baked goods and edge lighting.
    const u = w * 0.236;
    const ring = new T.TorusGeometry(0.051, 0.024, 7, 14);
    for (let j = 0; j < 3; j++) {
      const y = 1.12 + j * 0.193;
      box(u, y, 0.025, 1.51, 0.029, 0.653, chrome, t.zinc);
      for (let k = -3; k <= 3; k++) {
        if (s.kind === "oven")
          pole(u + k * 0.196, y + 0.036, 0.161, 0.183, 0.039, 0xb95b32);
        else
          b.shape(
            ring,
            at(u + k * 0.2, 0.16)[0],
            y + 0.052,
            at(u + k * 0.2, 0.16)[1],
            1,
            1,
            1,
            [0x75402a, 0xe0a359, 0xb97131][j],
            face,
            PI / 2,
          );
        box(u + k * 0.202, y + 0.009, 0.359, 0.118, 0.055, 0.021, ivory);
      }
    }
    for (let k of [-1, 1])
      box(u + k * 0.754, 1.398, 0.037, 0.042, 0.637, 0.663, chrome, t.zinc);
    box(u, 1.403, 0.383, 1.51, 0.588, 0.015, ivory, t.atrium);
    box(u, 1.714, 0.043, 1.55, 0.041, 0.74, metal);
    box(u, 1.68, 0.289, 1.45, 0.023, 0.047, ivory, t.lit);
    for (let j of [-1, 0, 1]) {
      const a = j * 0.437;
      box(a, 1.327, -1.96, 0.405, 0.658, 0.383, metal);
      box(a, 1.474, -1.744, 0.364, 0.236, 0.057, chrome, t.zinc);
      pole(a, 1.135, -1.675, 0.202, 0.279, 0x473528);
      pole(a, 1.271, -1.675, 0.219, 0.036, accent);
      for (let k = 0; k < 7; k++)
        pole(
          -w * 0.324 + a * 0.32,
          1.155 + k * 0.047,
          0.077,
          0.126,
          0.101,
          k % 2 ? ivory : accent,
        );
    }
  } else if (s.kind === "desk") {
    box(0, 1.58, -2.36, w - 0.43, 2.34, 0.061, 0xded8ca);
    box(0, 2.24, -1.54, w - 0.4, 0.925, 0.41, 0xded8ca);
    pole(0.34, 1.169, -2, 0.182, 0.353, metal);
    box(0.34, 1.351, -2, 0.657, 0.454, 0.087, metal);
    box(-0.57, 1.086, -1.99, 0.76, 0.26, 0.49, 0x55585a);
    box(-0.57, 1.238, -1.94, 0.67, 0.036, 0.44, 0xd1d4ce);
    for (let i = 0; i < 6; i++)
      box(
        0.951 + i * 0.098,
        1.184,
        -1.97,
        0.089,
        0.431,
        0.353,
        i === 3 ? accent : 0x6a7c81,
      );
    box(w * 0.28, 1.132, 0.126, 0.386, 0.069, 0.25, 0xeeeeeb);
    if (s.name === "DC Bytes") {
      box(0, 1.298, 0.565, w - 0.33, 2.57, 0.071, 0x656464);
      for (let j = 1; j < 26; j++)
        box(0, j * 0.098, 0.608, w - 0.37, 0.013, 0.027, 0x424144);
      screen(0, 1.635, 0.635, 3.4, 0.442, (g, W, H) => {
        g.fillStyle = "#ffc347";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#181b1b";
        g.font = "bold 25px Arial";
        g.textAlign = "center";
        g.fillText(s.subtitle, W / 2, H * 0.65, W * 0.92);
      });
    }
  } else if (s.kind === "retail") {
    for (let j = 0; j < 3; j++) {
      box(0, 1 + j * 0.246, -1.8, w - 0.48, 0.039, 0.44, oak);
      for (let i = 0.48; i < w - 0.43; i += 0.23)
        box(
          i - w / 2,
          1.123 + j * 0.246,
          -1.78,
          0.18,
          0.197,
          0.132,
          [ivory, accent, 0x868c79, ink(s)][Math.floor(i * 5 + j) % 4],
        );
    }
  } else {
    for (let j = 0; j < 6; j++) {
      box(0.19 + j * 0.324, 1.105, 0.017, 0.291, 0.054, 0.523, chrome, t.zinc);
      box(
        0.19 + j * 0.324,
        1.137,
        0.017,
        0.264,
        0.028,
        0.461,
        [0x729342, 0xbc4b29, 0xe0a653, 0x8d5137, 0xb6b95f, 0x974534][j],
      );
    }
    box(0.99, 1.376, 0.351, 2.15, 0.564, 0.016, ivory, t.atrium);
    box(0.99, 1.664, 0.111, 2.17, 0.047, 0.514, chrome, t.zinc);
    for (let k of [-1, 1])
      box(0.99 + k * 1.054, 1.39, 0.35, 0.032, 0.561, 0.044, metal);
    for (let k of [-1, 1]) {
      pole(k, 1.119, -2.043, 0.598, 0.284, chrome, t.zinc);
      pole(k, 1.286, -2.043, 0.638, 0.053, metal);
    }
  }
  b.walls.add(at(-w / 2, 0.42), at(w / 2, 0.42), 0.05, false);
  for (let k of [-1, 1])
    b.walls.add(at((k * w) / 2, 0.51), at((k * w) / 2, -2.52));
  b.walls.add(at(-w / 2, -2.52), at(w / 2, -2.52));
  b.contact(x, z, w * 1.26, 2.65, 0.018, face);
}
export function fitOut(b, place, actions, layout, table, couch) {
  const { id, store } = place;
  const install = (s, x, z, w = 6, face = 0) => {
    counter(b, s, x, z, w, face, id === "DC");
    const sin = Math.sin(face),
      cos = Math.cos(face);
    layout.push([
      x - sin,
      z - cos,
      Math.abs(cos) * w + Math.abs(sin) * 3,
      Math.abs(sin) * w + Math.abs(cos) * 3,
    ]);
    actions.push({
      building: id,
      name: (s.menu.length ? "Order at " : "Visit ") + s.name,
      x: x + sin * 1.31,
      z: z + cos * 1.31,
      store: s,
      face,
    });
  };
  if (store) return furnish(b, place, install, layout);
  const list = outlets[id];
  if (!list) return;
  if (id === "DC") {
    install(list[0], 208.38, -105.715, 8.37, PI);
    install(list[1], 178.21, -151.194, 6.21);
    for (const [x, name] of [
      [206.01, "PICK UP"],
      [210.73, "ORDER HERE"],
    ]) {
      b.box(x, 2.285, -106.19, 1.38, 0.315, 0.088, metal);
      b.sign(x, 2.285, -106.246, 1.31, 0.274, PI, name, "#552e26");
      for (let k of [-1, 1])
        b.pole(x + k * 0.49, 2.546, -106.19, 0.019, 0.27, metal);
    }
    for (let x of [206.44, 210.57]) {
      for (let z of [-108.17, -106.88]) {
        b.pole(x, 0.517, z, 0.047, 0.928, chrome, 0, 0, 0, t.zinc);
        b.pole(x, 0.108, z, 0.335, 0.061, metal);
      }
      b.box(x, 0.889, -107.525, 0.037, 0.089, 1.29, 0x70201a);
      b.walls.add([x, -108.17], [x, -106.88], 0.057, false);
    }
  } else if (id === "AHS") {
    install(list[0], -31.566, -304.91, 6.223, PI);
    install(list[1], -25.448, -304.91, 5.86, PI);
  } else if (id === "MC") {
    install(list[0], 33.18, -6.969, 5.14, Math.PI);
    install(list[1], -23.955, 5.998, 7.638);
  } else if (id === "LIB") install(list[0], 11, 8, 6.8);
  else if (id === "SLC")
    greatHall(b, list, install, table, couch, actions, layout);
  else if (id === "SLCB") lowerHall(b, list, install, table);
  else {
    list.forEach((s, i) =>
      install(s, (i - (list.length - 1) / 2) * 7.45, -7.06, 7.21),
    );
    for (let x of [-8, -4.5, 4.5, 8]) for (let z of [-1, 4]) table(x, z);
    for (let x of [-9, 9]) couch(x, 7.21);
  }
}
