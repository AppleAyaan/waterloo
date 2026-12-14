import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { cityLayout } from "../src/city-layout.js";
import { groundY } from "../src/motion.js";
import { cooperative, housingGrade } from "../src/phillip-courts.js";
import { tileSize, roadWidths } from "../src/city-plan.js";
import {
  groundIndices,
  streetFaces,
  streetTile,
  streetWidths,
} from "../src/city-streets.js";
import { kingUniversityLevel } from "../src/king-university.js";
import { parkTile } from "../src/park-city.js";
import { onPlan } from "../src/plan.js";
import keys from "../src/street-tiles.json" with { type: "json" };

const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../public/city/" + name + ".json", import.meta.url)),
  );
const detail = new Map(keys.map((key) => [key, read("streets/" + key)]));
const origin = (key) => key.split("_").map((v) => +v * tileSize);

function covered(x, z, layer = 0) {
  const key = Math.floor(x / tileSize) + "_" + Math.floor(z / tileSize);
  if (!detail.has(key)) return false;
  const [u, v] = origin(key);
  const ring = (flat) =>
    Array.from({ length: flat.length / 2 }, (_, i) => [
      u + flat[2 * i] / 50,
      v + flat[2 * i + 1] / 50,
    ]);
  return detail.get(key).surfaces[layer].some((p) => {
    if (!Array.isArray(p[0])) return onPlan(x, z, ring(p));
    return (
      onPlan(x, z, ring(p[0])) &&
      !p.slice(1).some((hole) => onPlan(x, z, ring(hole)))
    );
  });
}

test("detailed streets replace only matching city ways, independent of row order", () => {
  const tiles = new Set(read("index").tiles);
  for (const [key, plan] of detail) {
    assert.ok(tiles.has(key), key);
    const raw = read("t/" + key);
    const before = JSON.stringify(raw);
    const data = cityLayout(key, parkTile(key, raw));
    assert.equal(JSON.stringify(raw), before, key);
    const widths = streetWidths(data.r, plan);
    assert.equal(widths.filter(Boolean).length, plan.ways.length, key);
    assert.deepEqual(
      streetWidths([...data.r].reverse(), plan),
      [...widths].reverse(),
    );
    for (const [i, width] of widths.entries()) {
      if (!width) continue;
      const kind = data.r[i][0];
      assert.ok(kind < 9, key);
      if (kind < 5) assert.ok(width >= 3 && width <= 20, key);
      else assert.equal(width, roadWidths[kind]);
    }
    assert.equal(plan.verge.length % 2, 0);
    for (let i = 0; i < plan.verge.length; i++) {
      assert.ok(plan.verge[i] > (plan.verge[i - 1] ?? -1));
      assert.ok(plan.verge[i] <= (Math.ceil(tileSize / 3) + 2) ** 2);
    }
  }
});

test("all compiled road, curb, cycle and paint triangles face upward inside their tile", () => {
  for (const [key, plan] of detail) {
    const [x, z] = origin(key);
    streetFaces(plan, [x, z], (_, points, triangles) => {
      for (const [u, v] of points) {
        assert.ok(
          u >= x && u <= x + tileSize && v >= z && v <= z + tileSize,
          key,
        );
      }
      for (const [a, b, c] of triangles) {
        const [u, v] = points[a],
          [s, t] = points[b],
          [m, n] = points[c];
        assert.ok((s - u) * (n - v) - (m - u) * (t - v) > 1e-6, key);
      }
    });
  }
});

test("University keeps its through lanes at Sunview, Albert, Lazaridis and Hazel", () => {
  for (const [x, z] of [
    [919, 177.4],
    [1028.4, 173.6],
    [1224.4, 173.4],
    [1357.8, 174.9],
  ]) {
    for (const offset of [-5.1, 0, 5.1])
      assert.ok(covered(x, z + offset), [x, z, offset].join());
  }
  assert.ok(covered(1223, 173.4, 4));
  assert.ok(!covered(1224.4, 173.4, 5));
  assert.ok(!covered(1252, 118));
  assert.ok(!covered(1706, 52));
  assert.ok(!covered(1628, 176.6));
});

test("the four approaches stay paved through the King and University joins", () => {
  for (const [x, z, dx, dz] of [
    [1500, 174.2, -1, 0],
    [1707.8, 177.3, 1, 0],
    [1654.7, 117.4, 0.31, -0.951],
    [1555.9, 418.9, -0.305, 0.952],
  ]) {
    for (const f of [-5.3, 0, 5.3]) {
      for (let j = -8; j <= 8; j++) {
        const u = x + (dx * j) / 5 - dz * f,
          v = z + (dz * j) / 5 + dx * f;
        assert.ok(
          covered(u, v) || kingUniversityLevel(u, v) !== undefined,
          u + ", " + v,
        );
      }
    }
  }
});

test("Westmount and Columbia preserve the median outside the signal box", () => {
  assert.ok(covered(-1046, -463));
  assert.ok(!covered(-1098, -463));
  assert.ok(covered(-1098, -457.8));
  assert.ok(covered(-1098, -469.4));
});

test("missing street detail falls back to the original city tile", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  assert.equal(await streetTile("20_20"), undefined);
  assert.equal(request.mock.callCount(), 0);
  assert.equal(await streetTile("4_0"), undefined);
  assert.equal(request.mock.callCount(), 1);
  assert.equal(streetWidths([[2, 1, 2, 3, 4]]), undefined);
});

test("terrain clipping keeps upward winding after float conversion", () => {
  const vertices = new Float32Array([
    -1057, 4, -459, -1057.000003, 4, -459, -1055, 4.1, -459, -1057, 4.01, -460,
    -1057, 3.99, -458,
  ]);
  assert.deepEqual(
    groundIndices(vertices, [0, 1, 3, 0, 2, 3, 0, 2, 4]),
    [0, 2, 3, 0, 4, 2],
  );
});

test("King and University crossings keep their paint and have no overlaid path ribbons", () => {
  const key = "4_0";
  const { r } = cityLayout(key, parkTile(key, read("t/" + key)));
  const widths = streetWidths(r, detail.get(key));
  let crossings = 0;
  for (const [i, [cls, ...line]] of r.entries()) {
    if (cls < 6 || cls > 8) continue;
    for (let j = 2; j < line.length; j += 2) {
      const x = 1600 + (line[j - 2] + line[j]) / 20;
      const z = (line[j - 1] + line[j + 1]) / 20;
      if (
        x < 1600 ||
        x > 1660 ||
        z < 151 ||
        z > 205 ||
        kingUniversityLevel(x, z) !== 0.046
      )
        continue;
      assert.ok(widths[i], [i, x, z].join());
      assert.ok(!covered(x, z, 1));
      crossings++;
    }
  }
  assert.ok(crossings >= 6);
});

test("Sunview folds smoothly into the Lester bank and follows the collision surface", () => {
  for (const { points } of cooperative) {
    assert.ok(points.every(([x], i) => !i || x > points[i - 1][0]));
  }
  for (let z = -180; z < 38; z += 0.5) {
    const x = 919.3 + (z - 3.4) * (z < 3.4 ? 2.9 / 190.5 : 4.2 / 174);
    assert.ok(
      Math.abs(housingGrade(x - 3.7, z) - housingGrade(x + 3.7, z)) < 0.16,
    );
    for (const u of [x - 3.7, x, x + 3.7]) {
      const y = housingGrade(u, z);
      assert.ok(Math.abs(y - housingGrade(u, z + 0.5)) < 0.04, [u, z].join());
      assert.equal(groundY(u, z), y);
    }
  }
});
