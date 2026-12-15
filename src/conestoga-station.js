import surface from "./conestoga-level.json" with { type: "json" };

// Preserve the GLB vertex grid at the 352 mm drop to the track.
const { points, faces, origin, scale } = surface;
const cell = (n) => Math.floor(n / 2048);
let cells;
function index() {
  cells = new Map();
  for (let j = 0; j < faces.length; j += 3) {
    const a = faces[j] * 3, b = faces[j + 1] * 3, c = faces[j + 2] * 3;
    const x = points[a], z = points[a + 1], h = points[a + 2];
    const u = points[b] - x, v = points[b + 1] - z;
    const s = points[c] - x, t = points[c + 1] - z;
    const det = u * t - v * s;
    if (!det) continue;
    const triangle = [x, z, h, u, v, s, t, det, points[b + 2] - h, points[c + 2] - h];
    const east = cell(x + Math.max(0, u, s)), south = cell(z + Math.max(0, v, t));
    for (let i = cell(x + Math.min(0, u, s)); i <= east; i++)
      for (let k = cell(z + Math.min(0, v, t)); k <= south; k++) {
        const key = i * 64 + k;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(triangle);
      }
  }
}

export function conestogaLevel(x, z) {
  if (!cells) index();
  const r = (x - origin[0]) / scale, d = (z - origin[1]) / scale;
  const list = cells.get(cell(r) * 64 + cell(d));
  if (!list) return;
  for (const [a, b, h, u, v, s, t, det, y, w] of list) {
    const p = ((r - a) * t - (d - b) * s) / det;
    if (p < -1e-8 || p > 1.00000001) continue;
    const q = (u * (d - b) - v * (r - a)) / det;
    if (q >= -1e-8 && p + q <= 1.00000001)
      return origin[2] + (h + p * y + q * w) * scale;
  }
}
