import { ShapeUtils, Vector2 } from "three";
import { trimTile } from "./city-overlap.js";
import { halves } from "./paving.js";
import { offsetLine } from "./ring-paving.js";
import {
  lakeGrade,
  lakeWest,
  lakeEast,
  lakeNorth,
  lakeSouth,
  lakeStep,
} from "./clv-grade.js";

// Preserve the underlying map. The Community Centre, entry boulevard,
// motor court and paths have their own measured footprints and edges.
export function lakeTile(key, data) {
  if (key !== "-4_-2") return data;
  return trimTile(key, data, {
    buildings: [[-1372, -645.2]],
    areas: [
      [-1423.5, -671.7],
      [-1380, -668.9],
    ],
    roads: [
      [-1323.1, -617.6],
      [-1321.7, -470.5],
      [-1422.9, -642.1],
      [-1367.3, -619.5],
      [-1337.2, -633.5],
      [-1422.9, -585.6],
      [-1386.5, -638.6],
    ],
  });
}

export function villagePlanting(x, z) {
  return (
    (x < -1307 && x > -1436 && z < -607 && z > -688) ||
    (x < -1207 && x > -1434 && z < -596 && z > -633) ||
    (x > -1333 && x < -1309 && z > -739 && z < -474)
  );
}

// Clip one face into bands at each grade station. Carrying the unused
// remainder preserves the flat parts of long roads on adjacent tiles.
function bands(ring, axis, first, last, emit) {
  let rest = ring;
  const values = ring.map((p) => p[axis]);
  const low = Math.max(
    first,
    first + lakeStep * Math.ceil((Math.min(...values) - first) / lakeStep),
  );
  const high = Math.max(...values);
  for (let v = low; v <= last && v < high; v += lakeStep) {
    if (rest.length < 3) return;
    const [inside, previous] = halves(rest, (p) => p[axis] - v);
    if (previous.length >= 3) emit(previous);
    rest = inside;
  }
  if (rest.length >= 3) emit(rest);
}

export function villageSheet(Sheet) {
  return class extends Sheet {
    ribbon(line, half, y) {
      const p = line.filter(
        ([x, z], i) => !i || x !== line[i - 1][0] || z !== line[i - 1][1],
      );
      if (p.length < 2) return;
      const left = offsetLine(p, half),
        right = offsetLine(p, -half);
      for (let i = 1; i < p.length; i++)
        this.polygon([left[i - 1], left[i], right[i], right[i - 1]], y);
    }
    polygon(ring, y) {
      const surface = (points) => {
        const base = this.position.length / 3;
        for (const [x, z] of points)
          this.point(x, (lakeGrade(x, z) ?? 0) + y, z);
        for (let k = 2; k < points.length; k++) {
          const [x, z] = points[0],
            [a, b] = points[k - 1],
            [c, d] = points[k];
          const area = (a - x) * (d - z) - (b - z) * (c - x);
          if (Math.abs(area) < 0.000001) continue;
          this.index.push(
            base,
            base + (area > 0 ? k : k - 1),
            base + (area > 0 ? k - 1 : k),
          );
        }
      };
      const patch = (points) => {
        // The northwest-to-southeast split must follow the grass and tyres.
        let cx = 0,
          cz = 0;
        for (const [x, z] of points) {
          cx += x - lakeWest;
          cz += z - lakeNorth;
        }
        const scale = points.length * lakeStep;
        const across =
          lakeWest -
          lakeNorth +
          lakeStep * (Math.floor(cx / scale) - Math.floor(cz / scale));
        for (const p of halves(points, ([u, v]) => u - v - across))
          if (p.length >= 3) surface(p);
      };
      const xs = ring.map((p) => p[0]),
        zs = ring.map((p) => p[1]);
      if (
        Math.max(...xs) <= lakeWest ||
        Math.min(...xs) >= lakeEast ||
        Math.max(...zs) <= lakeNorth ||
        Math.min(...zs) >= lakeSouth
      )
        return super.polygon(ring, y);
      const coords = ring.map(([x, z]) => new Vector2(x, z));
      for (const tri of ShapeUtils.triangulateShape(coords, [])) {
        const p = tri.map((i) => ring[i]);
        bands(p, 0, lakeWest, lakeEast, (row) =>
          bands(row, 1, lakeNorth, lakeSouth, patch),
        );
      }
    }
  };
}
