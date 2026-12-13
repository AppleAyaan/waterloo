// Cut the OpenStreetMap features around campus into tiles for the city
// beyond the modelled campus. The README lists the osmium steps that make
// the geojsonseq input.
import { createReadStream, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { tileSize, campusRect, onCampus as inside } from "../src/city-plan.js";

const source = process.argv[2] || ".refs/city.geojsonseq";
const out = "public/city";

function project([lon, lat]) {
  const x = (lon + 80.544) * 80930,
    z = (43.471 - lat) * 111120;
  return [0.894427 * x - 0.447214 * z, 0.447214 * x + 0.894427 * z];
}
const rotated = ([x, z]) => [0.894 * x + 0.447 * z, -0.447 * x + 0.894 * z];
const onCampus = ([x, z]) => inside(x, z);
const centroid = (p) => [
  p.reduce((a, q) => a + q[0], 0) / p.length,
  p.reduce((a, q) => a + q[1], 0) / p.length,
];

function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [x0, z0] = points[a],
      [x1, z1] = points[b];
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz) || 1;
    let worst = 0,
      at = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((points[i][0] - x0) * dz - (points[i][1] - z0) * dx) / len;
      if (d > worst) [worst, at] = [d, i];
    }
    if (worst > tolerance) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

function simplifyRing(raw, tolerance) {
  const ring = raw.slice();
  const [x0, z0] = ring[0];
  if (ring.length > 1 && ring.at(-1)[0] === x0 && ring.at(-1)[1] === z0) ring.pop();
  if (ring.length < 4) return ring;
  let far = 1;
  for (let i = 1; i < ring.length; i++)
    if (Math.hypot(ring[i][0] - x0, ring[i][1] - z0) > Math.hypot(ring[far][0] - x0, ring[far][1] - z0)) far = i;
  const a = simplify(ring.slice(0, far + 1), tolerance),
    b = simplify([...ring.slice(far), ring[0]], tolerance);
  return [...a, ...b.slice(1, -1)];
}

// The outside of the campus rectangle as four convex slabs, in rotated
// coordinates, so each area polygon can be clipped with Sutherland-Hodgman.
const [E, S] = campusRect;
const slabs = [
  [[1, 0, -E]],
  [[-1, 0, -E]],
  [[0, 1, -S], [1, 0, E], [-1, 0, E]],
  [[0, -1, -S], [1, 0, E], [-1, 0, E]],
];
function clip(ring, planes) {
  let poly = ring;
  for (const [a, b, c] of planes) {
    const next = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i],
        q = poly[(i + 1) % poly.length];
      const fp = a * p[0] + b * p[1] + c,
        fq = a * q[0] + b * q[1] + c;
      if (fp >= 0) next.push(p);
      if (fp >= 0 !== fq >= 0) {
        const t = fp / (fp - fq);
        next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    poly = next;
    if (poly.length < 3) return null;
  }
  return poly;
}
const unrotate = ([e, s]) => [0.894 * e - 0.447 * s, 0.447 * e + 0.894 * s];
function outsideCampus(ring) {
  const r = ring.map(rotated);
  if (r.every(([e, s]) => Math.abs(e) >= E || Math.abs(s) >= S)) {
    const [e, s] = rotated(centroid(ring));
    if (Math.abs(e) >= E || Math.abs(s) >= S) {
      const [x0, z0] = [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1]))];
      const [x1, z1] = [Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
      if (x1 <= -E || x0 >= E || z1 <= -S || z0 >= S) return [ring];
    }
  }
  return slabs
    .map((planes) => clip(r, planes))
    .filter(Boolean)
    .map((p) => p.map(unrotate));
}

const roadClass = {
  motorway: 0, trunk: 0, motorway_link: 1, trunk_link: 1, primary: 1, primary_link: 2,
  secondary: 2, secondary_link: 3, tertiary: 3, tertiary_link: 3, unclassified: 3,
  residential: 4, living_street: 4, road: 4, service: 5, busway: 5,
  pedestrian: 6, footway: 7, path: 7, cycleway: 7, steps: 7, bridleway: 7, track: 8,
};
function areaKind(t) {
  if (t.natural === "water" || t.water || t.waterway === "riverbank") return "water";
  if (t.natural === "wood" || t.landuse === "forest" || t.natural === "scrub" || t.natural === "wetland" || t.leisure === "nature_reserve") return "wood";
  if (t.amenity === "parking" && t.parking !== "underground" && t.parking !== "multi-storey") return "lot";
  if (t.leisure === "pitch" || t.leisure === "playground" || t.leisure === "sports_centre") return "pitch";
  if (t.leisure === "park" || t.leisure === "golf_course" || ["grass", "meadow", "recreation_ground", "cemetery", "village_green", "farmland"].includes(t.landuse)) return "park";
  return null;
}
const areaOrder = ["park", "wood", "pitch", "lot", "water"];
function buildingHeight(t, area) {
  const metres = parseFloat(t.height ?? t["building:height"]);
  if (metres > 2 && metres < 200) return metres;
  const levels = parseFloat(t["building:levels"]);
  if (levels > 0 && levels < 60) return levels * 3.1 + 1;
  const kind = t.building;
  if (["garage", "garages", "shed", "carport", "hut", "roof", "kiosk"].includes(kind)) return 3;
  if (["house", "detached", "semidetached_house", "residential", "terrace", "bungalow"].includes(kind))
    return area > 220 ? 8 : 7;
  if (kind === "apartments" || kind === "dormitory") return area > 900 ? 22 : 13;
  if (["church", "industrial", "warehouse", "school", "university", "hospital"].includes(kind)) return 10;
  return area < 160 ? 6.5 : area < 700 ? 8 : 11;
}
const shoelace = (p) =>
  p.reduce((a, q, i) => {
    const r = p[(i + 1) % p.length];
    return a + q[0] * r[1] - r[0] * q[1];
  }, 0) / 2;

const tiles = new Map();
const key = (x, z) => Math.floor(x / tileSize) + "_" + Math.floor(z / tileSize);
const tile = (k) => {
  let t = tiles.get(k);
  if (!t) tiles.set(k, (t = { b: [], r: [], a: [] }));
  return t;
};
const pack = (points, [ox, oz]) =>
  points.flatMap(([x, z]) => [Math.round((x - ox) * 10), Math.round((z - oz) * 10)]);
const origin = (k) => k.split("_").map((n) => +n * tileSize);
let lo = [Infinity, Infinity],
  hi = [-Infinity, -Infinity];
const grow = ([x, z]) => {
  lo = [Math.min(lo[0], x), Math.min(lo[1], z)];
  hi = [Math.max(hi[0], x), Math.max(hi[1], z)];
};
const counts = { buildings: 0, roads: 0, areas: 0, skipped: 0 };
const outerRings = (g) =>
  g.type === "Polygon" ? [g.coordinates[0]] : g.type === "MultiPolygon" ? g.coordinates.map((p) => p[0]) : [];

const lines = createInterface({ input: createReadStream(source) });
for await (const line of lines) {
  const text = line.replace(/^\x1e/, "").trim();
  if (!text) continue;
  const { geometry: g, properties: t } = JSON.parse(text);
  if (!g) continue;
  if (t.building && !["no", "roof", "bridge", "construction"].includes(t.building) && !t["building:part"]) {
    for (const raw of outerRings(g)) {
      const ring = simplifyRing(raw.map(project), 0.3);
      if (ring.length < 3) continue;
      const c = centroid(ring);
      if (onCampus(c)) {
        counts.skipped++;
        continue;
      }
      let area = shoelace(ring);
      if (area < 0) ring.reverse();
      area = Math.abs(area);
      if (area < 8) continue;
      ring.forEach(grow);
      const k = key(...c);
      tile(k).b.push([Math.round(buildingHeight(t, area) * 10) / 10, ...pack(ring, origin(k))]);
      counts.buildings++;
    }
    continue;
  }
  const cls = roadClass[t.highway];
  if (cls !== undefined && g.type === "LineString" && t.area !== "yes" && t.tunnel !== "yes" && t.indoor !== "yes") {
    const line = simplify(g.coordinates.map(project), 0.4);
    if (onCampus(centroid(line))) continue;
    for (let i = 0; i < line.length - 1; ) {
      const k = key(...line[i]);
      let j = i + 1;
      while (j < line.length - 1 && key(...line[j]) === k) j++;
      tile(k).r.push([cls, ...pack(line.slice(i, j + 1), origin(k))]);
      i = j;
    }
    line.forEach(grow);
    counts.roads++;
    continue;
  }
  if (t.railway === "rail" || t.railway === "light_rail") {
    if (g.type !== "LineString") continue;
    const line = simplify(g.coordinates.map(project), 0.4);
    if (onCampus(centroid(line))) continue;
    for (let i = 0; i < line.length - 1; ) {
      const k = key(...line[i]);
      let j = i + 1;
      while (j < line.length - 1 && key(...line[j]) === k) j++;
      tile(k).r.push([9, ...pack(line.slice(i, j + 1), origin(k))]);
      i = j;
    }
    continue;
  }
  const kind = areaKind(t);
  if (!kind) continue;
  for (const raw of outerRings(g)) {
    const ring = simplifyRing(raw.map(project), 0.6);
    if (ring.length < 3 || Math.abs(shoelace(ring)) < 30) continue;
    for (const piece of outsideCampus(ring)) {
      const xs = piece.map((p) => p[0]),
        zs = piece.map((p) => p[1]);
      for (let i = Math.floor(Math.min(...xs) / tileSize); i <= Math.floor(Math.max(...xs) / tileSize); i++)
        for (let j = Math.floor(Math.min(...zs) / tileSize); j <= Math.floor(Math.max(...zs) / tileSize); j++) {
          const [x0, z0] = [i * tileSize, j * tileSize];
          const part = clip(piece, [[1, 0, -x0], [-1, 0, x0 + tileSize], [0, 1, -z0], [0, -1, z0 + tileSize]]);
          if (!part || Math.abs(shoelace(part)) < 4) continue;
          const k = i + "_" + j;
          tile(k).a.push([areaOrder.indexOf(kind), ...pack(part, [x0, z0])]);
          counts.areas++;
        }
    }
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out + "/t", { recursive: true });
const index = [],
  digest = createHash("sha256");
for (const [k, t] of [...tiles].sort(([a], [b]) => (a < b ? -1 : 1))) {
  if (!t.b.length && !t.r.length && !t.a.length) continue;
  t.a.sort((a, b) => a[0] - b[0]);
  const text = JSON.stringify(t);
  writeFileSync(`${out}/t/${k}.json`, text);
  digest.update(k + text);
  index.push(k);
}
const extent = [lo[0], lo[1], hi[0], hi[1]].map((v) => Math.round(v));
writeFileSync(`${out}/index.json`, JSON.stringify({ tiles: index.sort(), extent, v: digest.digest("hex").slice(0, 12) }));
writeFileSync(
  "src/city-extent.js",
  `// Written by scripts/city.mjs from the OpenStreetMap extract.\nexport const cityExtent = ${JSON.stringify(extent)};\n`,
);
console.log(counts, index.length, "tiles", extent);
