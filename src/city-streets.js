import { wayID } from "./city-plan.js";
import { Float32BufferAttribute, ShapeUtils, Vector2 } from "three";
import { asset } from "./asset.js";
import keys from "./street-tiles.json" with { type: "json" };

const streets = new Set(keys);

export async function streetTile(key) {
  if (!streets.has(key)) return;
  try {
    const response = await fetch(asset("/city/streets/" + key + ".json"));
    if (response.ok) return await response.json();
  } catch {
    // An unavailable detail file must never hide the base city or roads.
  }
}

export function streetWidths(rows, detail) {
  if (!detail) return;
  const byLine = new Map(detail.ways);
  return rows.map((r) => (byLine.get(wayID(r)) || 0) / 100);
}

// Use local two-centimetre coordinates so neighbouring tiles meet at the
// exact same float. Triangulate holes before clipping to the terrain grid.
export function streetFaces(detail, [x, z], draw) {
  function ring(flat) {
    const points = [];
    for (let i = 0; i < flat.length; i += 2)
      points.push(new Vector2(flat[i], flat[i + 1]));
    return points;
  }
  for (const [layer, polys] of detail.surfaces.entries()) {
    for (const poly of polys) {
      const rings = Array.isArray(poly[0]) ? poly.map(ring) : [ring(poly)];
      const triangles = ShapeUtils.triangulateShape(rings[0], rings.slice(1));
      const points = rings.flat().map((p) => [x + p.x / 50, z + p.y / 50]);
      draw(layer, points, triangles);
    }
  }
}

// Height above the ground mesh and diffuse reflectance relative to the
// concrete scan. Gutters, curb lips, both paint colours and cycle dividers
// share one material and one draw per tile.
const finish = [
  [0.022],
  [0.019],
  [0.028, 1.04, 1.15, 1.32],
  [0.055, 1.94, 2.08, 2.35],
  [0.033, 3.63, 4.02, 4.71],
  [0.033, 3.86, 2.06, 0.31],
  [0.057, 2.54, 2.69, 2.91],
  [0.061, 1.39, 1.39, 1.48],
  [0.068, 2.42, 2.51, 2.87],
  [0.069, 0.68, 2.04, 0.73],
];

export function layStreets(
  detail,
  origin,
  Surface,
  flat,
  road,
  path,
  material,
) {
  const paint = new Surface(material.userData.scale);
  const colours = [];
  streetFaces(detail, origin, (layer, points, tris) => {
    const sheet = layer === 0 ? road : layer === 1 ? path : paint;
    const [y, r, g, b] = finish[layer];
    if (flat) {
      const base = sheet.position.length / 3;
      for (const [x, z] of points) sheet.point(x, y, z);
      for (const [i, j, k] of tris)
        sheet.index.push(base + i, base + k, base + j);
    } else {
      for (const [i, j, k] of tris)
        sheet.polygon([points[i], points[j], points[k]], y);
    }
    if (sheet === paint)
      while (colours.length < paint.position.length) colours.push(r, g, b);
  });
  const markings = paint.mesh(material);
  if (markings) {
    markings.name = "Street markings and curb returns";
    markings.geometry.setAttribute(
      "color",
      new Float32BufferAttribute(colours, 3),
    );
  }
  return markings;
}

// Clipping thin stripes to the terrain produces points closer together
// than one Float32 step at city coordinates. Decide winding in the actual
// GPU coordinates and drop collapsed faces before computing the normals.
export function groundIndices(position, indices) {
  let cursor = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2];
    const x = position[3 * a],
      z = position[3 * a + 2];
    const up =
      (position[3 * c] - x) * (position[3 * b + 2] - z) -
      (position[3 * b] - x) * (position[3 * c + 2] - z);
    if (Math.abs(up) < 1e-7) continue;
    indices[cursor++] = a;
    indices[cursor++] = up > 0 ? b : c;
    indices[cursor++] = up > 0 ? c : b;
  }
  indices.length = cursor;
  return indices;
}

// Use the same printed bicycle and arrow as the surveyed intersection.
// Each symbol is a single textured quad following the local road grade.
export function cyclePrints(stamps, [ox, oz], Sheet, height, material) {
  const batch = new Sheet();
  for (const [x, z, dx, dz, raised] of stamps) {
    const length = Math.hypot(dx, dz);
    const u = dx / length,
      v = dz / length;
    function print(start, end, half, left, top, right, bottom) {
      const first = batch.position.length / 3;
      for (const [along, across, s, t] of [
        [end, -half, left, top],
        [start, -half, left, bottom],
        [start, half, right, bottom],
        [end, half, right, top],
      ]) {
        const a = ox + x / 100 + u * along - v * across;
        const b = oz + z / 100 + v * along + u * across;
        batch.position.push(a, height(a, b) + (raised ? 0.078 : 0.044), b);
        batch.uv.push(s / 2048, t / 2048);
      }
      batch.index.push(
        first,
        first + 1,
        first + 2,
        first,
        first + 2,
        first + 3,
      );
    }
    print(-0.496, 0.496, 0.557, 1046, 955, 1557, 1340);
    print(0.842, 2.58, 0.281, 696, 956, 1024, 1836);
  }
  const marks = batch.mesh(material);
  marks.name = "Cycle lane stencils";
  return marks;
}
