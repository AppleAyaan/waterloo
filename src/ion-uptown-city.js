import land from "./ion-uptown-land.json" with { type: "json" };
import { tileSize } from "./city-plan.js";

// The first three outlines are the full street plates. Subsequent loops
// describe the raised walks, islands and gutters. Plan coordinates are
// 50 mm units from [950,1280], simplified at curb scale.
const rings = land.rings.map((row) => {
  const p = row.map((v, i) => v / 20 + (i % 2 ? 1280 : 950));
  let x0 = Infinity,
    x1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    z0 = Math.min(z0, p[i + 1]);
    z1 = Math.max(z1, p[i + 1]);
  }
  return { p, x0, x1, z0, z1 };
});
const streets = rings.slice(0, land.paving);
const walks = rings.slice(land.paving);

function inside(list, x, z) {
  for (const ring of list) {
    if (x < ring.x0 || x > ring.x1 || z < ring.z0 || z > ring.z1) continue;
    const p = ring.p;
    let crossed = false;
    for (let j = p.length - 2, i = 0; i < p.length; j = i, i += 2) {
      const a = p[i + 1];
      const b = p[j + 1];
      if (a > z !== b > z && x < p[i] + ((z - a) * (p[j] - p[i])) / (b - a))
        crossed = !crossed;
    }
    if (crossed) return true;
  }
  return false;
}

export function streetHeight(x, z) {
  if (x < 954 || x > 1307 || z < 1283 || z > 1841) return;
  if (inside(walks, x, z)) return 0.16;
  if (inside(streets, x, z)) return 0.025;
}

// A map way can cross the entire junction between two vertices. Split it
// at each entry and exit, retaining the continuations on the surrounding
// city grid. The map still uses the original, continuous OSM ways.
function crossings(x, z, dx, dz) {
  const cuts = [0, 1];
  for (const { p, x0, z0, x1, z1 } of streets) {
    if (
      Math.min(x, x + dx) > x1 ||
      Math.max(x, x + dx) < x0 ||
      Math.min(z, z + dz) > z1 ||
      Math.max(z, z + dz) < z0
    )
      continue;
    for (let j = p.length - 2, i = 0; i < p.length; j = i, i += 2) {
      const a = p[i] - x,
        b = p[i + 1] - z;
      const u = p[j] - p[i],
        v = p[j + 1] - p[i + 1];
      const det = dx * v - dz * u;
      if (Math.abs(det) < 1e-8) continue;
      const t = (a * v - b * u) / det;
      const r = (a * dz - b * dx) / det;
      if (t > 0 && t < 1 && r >= 0 && r <= 1) cuts.push(t);
    }
  }
  return cuts.sort((a, b) => a - b);
}

export function uptownTile(key, data) {
  if (!/^[23]_[34]$/.test(key)) return data;
  const [X, Z] = key.split("_").map((i) => Number(i) * tileSize);
  const roads = [];
  for (const row of data.r) {
    // The former single map ribbon straddles the park join. Keep the
    // freight spur to the east and the rails beyond the William crossings.
    if (row[0] === 9 && key === "2_3") continue;
    let part = [row[0]];
    const end = () => {
      if (part.length >= 5) roads.push(part);
      part = [row[0]];
    };
    for (let i = 3; i < row.length; i += 2) {
      const x = X + row[i - 2] / 10,
        z = Z + row[i - 1] / 10;
      const dx = (row[i] - row[i - 2]) / 10,
        dz = (row[i + 1] - row[i - 1]) / 10;
      const cuts = crossings(x, z, dx, dz);
      for (let k = 1; k < cuts.length; k++) {
        const lo = cuts[k - 1],
          hi = cuts[k],
          mid = (lo + hi) / 2;
        if (hi - lo < 1e-7) continue;
        if (inside(streets, x + mid * dx, z + mid * dz)) {
          end();
          continue;
        }
        if (part.length === 1)
          part.push(row[i - 2] + 10 * lo * dx, row[i - 1] + 10 * lo * dz);
        part.push(
          hi === 1 ? row[i] : row[i - 2] + 10 * hi * dx,
          hi === 1 ? row[i + 1] : row[i - 1] + 10 * hi * dz,
        );
      }
    }
    end();
  }
  return { ...data, r: roads };
}
