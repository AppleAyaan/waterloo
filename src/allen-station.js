import { allenBatches } from "./allen-station-finish.js";
import { at, benches, deck, machines, validators } from "./allen-station-seats.js";

const iron = 0x626467,
  silver = 0xb5b7b4,
  pewter = 0x898989,
  trim = 0x45474a;
const posts = [48.91, 52.31, 55.71, 59.11, 63.76, 67.41, 71.92, 76.12];

function anchor({ frame: f, glass: g }) {
  const a = 51.545,
    b = 56.395,
    l = -0.585,
    r = 0.065;
  const left = a + 1.94,
    right = b - 0.97;
  f.box(a, b, l - 0.01, r + 0.01, -0.003, 0.154, "plinth");
  f.block(a + 0.295, b - 0.295, (l + r) / 2, 0.336, 5.2);
  for (const [side, dx] of [
    [l, 1],
    [r, -1],
  ]) {
    const panel = (v, u, low, high, skin) =>
      f.panel(dx > 0 ? v : u, side, dx > 0 ? u : v, side, low, high, skin);
    panel(a, b, 3.06, 5.16, dx > 0 ? "reverse" : "anchor");
    panel(a, b, 2.1, 3.06, dx > 0 ? "back" : "wall");
    panel(a, a + 0.97, 0.154, 2.1, "olive");
    panel(a + 0.97, left, 0.154, 2.1, "stone");
    panel(right, b, 0.154, 2.1, "scarlet");
  }
  f.panel(a, r, a, l, 0.154, 5.16, "apron");
  f.panel(b, l, b, r, 0.154, 5.16, "metal");
  f.box(a - 0.01, b + 0.01, l - 0.01, r + 0.01, 5.16, 5.202, silver);
  for (const s of [left, right - 0.064]) f.box(s, s + 0.064, l, r, 0.154, 2.1, "metal");
  for (const h of [0.155, 1.102, 2.038])
    f.box(left + 0.064, right - 0.064, l + 0.001, r - 0.001, h, h + 0.062, "metal");
  g.panel(left + 0.063, -0.26, right - 0.063, -0.26, 0.212, 2.041, "reflector");
}

function canopy({ frame: f, detail: d, glass: g }) {
  const begin = 48.68,
    end = 76.38;
  const roof = (r) => deck + 3.035 + Math.abs(r) * 0.116;
  function pane(a, b, l, r) {
    g.quad(at(a, l), at(b, l), at(b, r), at(a, r), roof(l), roof(r), "canopy");
  }
  for (const [lo, hi, n] of [
    [begin, 51.545, 2],
    [51.545, 56.395, 3],
    [56.395, end, 12],
  ]) {
    const span = (hi - lo) / n;
    const middle = lo === 51.545;
    for (let k = 0; k < n; k++) {
      const a = lo + k * span,
        b = a + span;
      pane(a, b, -1.524, middle ? -0.585 : 0);
      pane(a, b, middle ? 0.065 : 0, 1.524);
    }
  }
  for (const sign of [-1, 1]) {
    const r = sign * 1.362;
    f.box(begin, end, r - 0.043, r + 0.043, 3.104, 3.181, pewter);
    const eave = sign * 1.52;
    f.box(begin, end, eave - 0.011, eave + 0.011, 3.168, 3.209, trim);
  }
  const west = ["fairway", "name", "name", "web", "info", "name", "fairway"];
  const east = ["conestoga", "name", "name", "web", "info", "name", "conestoga"];
  for (const [i, s] of posts.entries()) {
    const r = i === 1 || i === 2 ? 0.211 : 0;
    f.post(s, r, -0.003, 3.015, 0.134, pewter, 12);
    d.post(s, r, -0.005, 0.143, 0.139, silver, 12);
    f.block(s, s, r, 0.139);
    if (i) {
      const a = i === 3 ? 56.392 : posts[i - 1] + 0.079;
      const b = i === 1 ? 51.548 : s - 0.079;
      if (i === 2) {
        f.box(a, b, -0.638, -0.58, 2.68, 3.018, "name", iron, iron);
        f.box(a, b, 0.06, 0.321, 2.68, 3.018, iron, "name", iron);
      } else {
        f.box(a, b, -0.11, 0.11, 2.68, 3.018, west[i - 1], east[i - 1], iron);
      }
    }
    // The galvanized outriggers flare up towards the two glass edges.
    for (const side of [-1, 1]) {
      const a = s - 0.077,
        b = s + 0.077;
      const v = side === -1 && r ? -0.588 : r;
      const u = side * 1.448;
      const p = at(a, v),
        q = at(a, u),
        t = at(b, u),
        j = at(b, v);
      const lo = deck + 2.723,
        hi = deck + 3.008,
        x = deck + 3.098,
        y = deck + 3.18;
      const [p0, p1, p2, p3] = side > 0 ? [p, q, t, j] : [j, t, q, p];
      f.quad(p0, p1, p2, p3, [lo, x], [x, lo], iron);
      f.quad(p3, p2, p1, p0, [hi, y], [y, hi], pewter);
      f.wall(p1, p0, [x, lo], [hi, y], iron);
      f.wall(p3, p2, [lo, x], [y, hi], iron);
      f.wall(p2, p1, x, y, silver);
      if (v !== r) f.wall(p0, p3, lo, hi, iron);
      const k = 1.01 * side;
      d.box(a + 0.013, b - 0.013, k - 0.134, k + 0.134, 2.932, 3.015, 0xdad3bb);
    }
  }
  f.box(48.681, 48.789, -1.132, 1.132, 2.322, 2.667, iron, iron, "north", "info", trim);
  f.box(76.242, 76.35, -1.132, 1.132, 2.322, 2.667, iron, iron, "john", "south", trim);
  f.box(48.714, 48.832, -0.313, 0.313, 1.971, 2.239, silver, silver, "tracks", silver);
  f.box(58.875, 58.962, -1.295, 1.295, 2.277, 2.599, trim, trim, "msgN", "msgS");
  for (const x of [-0.957, 0.957]) {
    f.box(58.905, 58.942, x - 0.027, x + 0.027, 2.598, 2.999, trim);
    f.box(58.901, 59.057, x - 0.03, x + 0.03, 2.971, 3.009, iron);
  }
}

function windbreak({ frame: f, glass: g, detail: d }) {
  const a = 59.53,
    b = 63.404,
    l = -0.547,
    r = 0.17;
  for (let k = 0; k < 4; k++) {
    const s = a + (k * (b - a)) / 4;
    g.panel(s, r, s + (b - a) / 4, r, 0.09, 2.321, "screen");
  }
  f.block(a, b, r, 0.035);
  for (const s of [a, b]) {
    g.panel(s, l, s, r, 0.09, 2.321, "screen");
    f.collision(at(s, l), at(s, r), 0.035, deck, deck + 2.321);
    for (const x of [l, r]) {
      f.post(s, x, -0.003, 2.344, 0.025, silver, 6);
      d.post(s, x, -0.006, 0.079, 0.056, pewter);
    }
  }
  for (const s of [a + 0.97, a + 1.937, b - 0.97]) d.post(s, r + 0.023, -0.002, 2.334, 0.016, silver, 6);
  f.box(a - 0.018, b + 0.018, l - 0.018, r + 0.018, 2.324, 2.384, trim, trim, iron, iron, "top");
  for (const s of [a - 0.031, b - 0.031]) f.box(s, s + 0.062, r - 0.087, r + 0.017, 2.382, 2.712, iron);
}

function fares({ frame: f }) {
  // station.js places the working pad on the inclined face of the reader.
  for (const [s, r, dir] of validators) {
    f.post(s, r, -0.003, 0.936, 0.088, silver, 12);
    f.block(s, s, r, 0.13, 1.18);
    const ring = [];
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6,
        u = Math.sin(t) * 0.127;
      ring.push([at(s + u, r + Math.cos(t) * 0.127), deck + 1.072 - 0.71 * (dir * u - 0.007)]);
    }
    for (let i = 0; i < 12; i++) {
      const [a, low] = ring[i],
        [b, high] = ring[(i + 1) % 12];
      f.wall(b, a, deck + 0.917, [low, high], 0x386390);
    }
    for (let i = 1; i < 11; i += 2) {
      const [a, y] = ring[0],
        [b, p] = ring[i + 2],
        [c, q] = ring[i + 1],
        [e, h] = ring[i];
      f.quad(a, b, c, e, [y, p], [q, h], 0x214578);
    }
  }
  for (const [s, side] of machines) {
    const a = s - 0.474,
      b = s + 0.474;
    f.box(a, b, -0.299, 0.299, -0.003, 0.302, "foot");
    f.box(
      a - 0.005,
      b + 0.005,
      -0.339,
      0.339,
      0.299,
      2.032,
      side < 0 ? "tvm" : "power",
      side > 0 ? "tvm" : "power",
      "metal",
    );
    f.box(a - 0.021, b + 0.021, -0.367, 0.367, 2.024, 2.107, iron);
    f.block(a + 0.13, b - 0.13, 0, 0.339, 2.107);
  }
  const m = (machines[0][0] + machines[1][0]) / 2;
  f.box(m - 0.707, m + 0.707, -0.079, 0.079, 0.151, 2.035, "diagram", "connections", "metal");
  for (const a of [m - 0.594, m + 0.594])
    f.box(a - 0.031, a + 0.031, -0.058, 0.058, -0.002, 0.156, silver);
  f.block(m - 0.693, m + 0.693, 0, 0.083, 2.035);
  f.box(67.325, 67.495, 0.116, 0.292, 0.898, 1.595, iron, "intercom", "intercom", 0x0c4d85, 0x0c4d85);
  f.box(52.232, 52.388, 0.323, 0.471, 0.91, 1.484, iron, "service", 0x094581);
}

function seating({ frame: f, detail: d }) {
  for (const [index, [s, r, sign]] of benches.entries()) {
    const a = s - 0.938,
      b = s + 0.938;
    f.box(a, b, r - 0.207, r + 0.207, 0.425, 0.462, silver, silver, pewter, pewter, "strip");
    f.block(a + 0.086, b - 0.086, r, 0.207, 0.661);
    for (const v of [s - 0.674, s + 0.674]) {
      d.box(v - 0.097, v + 0.097, r - 0.143, r + 0.143, -0.002, 0.027, pewter);
      f.box(v - 0.041, v + 0.041, r - 0.041, r + 0.041, 0.022, 0.426, iron);
      d.box(v - 0.048, v + 0.048, r - 0.172, r + 0.172, 0.387, 0.422, silver);
    }
    if (index < 2) {
      const back = r - 0.197 * sign;
      d.box(a + 0.042, b - 0.042, back - 0.017, back + 0.017, 0.46, 0.592, silver);
    }
    // The small loop at the centre of each perforated steel bench.
    let prev;
    for (let i = 0; i <= 8; i++) {
      const t = (i * Math.PI) / 8,
        c = Math.cos(t),
        h = Math.sin(t);
      const l = r + 0.17 * c,
        y = deck + 0.461 + 0.179 * h;
      const ring = [
        [-0.011, 0],
        [0, 0.012],
        [0.011, 0],
        [0, -0.012],
      ].map(([v, u]) => [at(s + v, l + c * u), y + h * u]);
      if (prev)
        for (let k = 0; k < 4; k++) {
          const next = (k + 1) % 4;
          const [a, h1] = prev[k],
            [b, h2] = prev[next],
            [c, h3] = ring[next],
            [e, h4] = ring[k];
          d.quad(b, a, e, c, [h2, h1], [h4, h3], pewter);
        }
      prev = ring;
    }
  }
}

function southernEnd({ frame: f, detail: d }) {
  for (const s of [57.96, 96.051]) {
    f.box(s - 0.534, s + 0.534, -0.288, 0.288, 0.081, 1.162, "waste", "waste", "metal");
    f.block(s - 0.382, s + 0.382, 0, 0.293, 1.17);
    for (const v of [s - 0.413, s + 0.413])
      f.box(v - 0.036, v + 0.036, -0.229, 0.229, -0.002, 0.085, pewter);
  }
  f.box(77.076, 80.154, -0.509, 0.509, -0.002, 0.127, "plinth");
  f.panel(77.105, 0.49, 77.105, -0.49, 0.127, 2.391, "metal");
  f.panel(80.125, -0.49, 80.125, 0.49, 0.127, 2.391, "metal");
  for (let k = 0; k < 3; k++) {
    const a = 77.105 + (k * 3.02) / 3,
      b = a + 3.02 / 3;
    f.panel(a, -0.49, b, -0.49, 0.127, 2.391, "power");
    f.panel(b, 0.49, a, 0.49, 0.127, 2.391, "power");
  }
  f.box(77.069, 80.161, -0.518, 0.518, 2.391, 2.444, pewter, pewter, pewter, pewter, "top");
  f.block(77.253, 79.977, 0, 0.511, 2.45);
  f.box(84.994, 86.651, -0.086, 0.086, 0.371, 2.194, "local", "diagram", "metal");
  for (const v of [85.079, 86.566]) f.post(v, 0, -0.003, 0.375, 0.054, pewter);
  f.block(85.019, 86.626, 0, 0.089, 2.194);
  d.box(84.951, 86.694, -0.107, 0.107, 2.192, 2.216, silver);
}

function lighting({ frame: f, detail: d }) {
  for (const s of [34.592, 83.872, 91.62, 101.24, 125.58]) {
    const approach = s < 40 || s > 114;
    const y = approach ? 0.16 - deck : 0;
    const h = approach ? 5.59 : 3.495;
    f.post(s, 0, y - 0.003, h, 0.069, iron);
    f.block(s, s, 0, 0.072, h, y);
    if (!approach) {
      f.box(s - 0.118, s + 0.118, -0.464, 0.464, h - 0.022, h + 0.048, iron);
      for (const side of [-1, 1]) {
        const x = 0.295 * side;
        d.box(s - 0.088, s + 0.088, x - 0.132, x + 0.132, h - 0.032, h - 0.018, 0xe5ddbf);
        d.box(s - 0.097, s + 0.097, x * 0.62 - 0.08, x * 0.62 + 0.08, h - 0.242, h - 0.063, trim);
        d.box(s - 0.033, s + 0.033, x * 0.35 - 0.04, x * 0.35 + 0.04, h - 0.17, h - 0.09, trim);
      }
    }
    if (s > 87 && s < 103) continue;
    const dir = s < 40 ? -1 : 1;
    const k = dir * 0.354,
      level = h - 0.406;
    d.box(s - 0.032, s + 0.032, Math.min(k, 0), Math.max(k, 0), level, level + 0.048, silver);
    d.post(s, k, level - 0.101, level + 0.021, 0.097, 0xdbdacf);
    d.post(s, k, level - 0.17, level - 0.099, 0.077, 0x3c4245);
  }
  for (const r of [-0.816, 0.816]) {
    d.post(59.11, r, 2.638, 3.004, 0.034, silver);
    d.post(59.11, r, 2.507, 2.647, 0.108, 0xe2e0d8);
    d.post(59.11, r, 2.423, 2.514, 0.084, trim);
  }
}

export function allenStation(group, edges, details) {
  const batches = allenBatches(group, edges);
  anchor(batches);
  canopy(batches);
  windbreak(batches);
  fares(batches);
  seating(batches);
  southernEnd(batches);
  lighting(batches);
  const frame = batches.frame.finish("Allen Station");
  const glass = batches.glass.finish("Allen canopy and windscreens");
  const fittings = batches.detail.finish("Allen platform fittings");
  glass.castShadow = fittings.castShadow = false;
  const [x, z] = at(76);
  details.push((p, phone) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    frame.visible = d < (phone ? 185 : 310) ** 2;
    glass.visible = d < (phone ? 131 : 234) ** 2;
    fittings.visible = d < (phone ? 83 : 124) ** 2;
  });
}
