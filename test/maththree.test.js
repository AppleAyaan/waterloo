import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { Group, Raycaster, Vector3 } from "three";
import { groundY } from "../src/motion.js";
import { indexRoutes } from "../scripts/route-geometry.js";

import { m3Turns } from "../src/math-three-floor.js";
import { G, L, U, H, hallHeight } from "../src/math-three-plan.js";
import { m3Chairs } from "../src/math-three-seats.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["M3", "M4-Site"],
});
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);

function support(route) {
  let [[x, z, y], ...points] = route;
  y ??= groundY(x, z);
  for (const [u, v] of points) {
    const n = Math.ceil(Math.hypot(x - u, z - v) / 0.113);
    for (let j = 0; j <= n; j++) {
      const a = x + ((u - x) * j) / n,
        c = z + ((v - z) * j) / n,
        h = groundY(a, c, y);
      const k = [a, h, c].map((n) => n.toFixed(3)).join(", ");
      assert.ok(Math.abs(h - y) < 0.151, "grade " + k + " from " + y);
      const hit = (d, len) =>
        cast(
          [fixed],
          new Raycaster(new Vector3(a, h + 0.23, c), d, 0.005, len),
        );
      assert.ok(hit(down, 0.397), "unsupported " + k);
      assert.ok(!hit(up, 1.671), "clipped " + k);
      y = h;
    }
    x = u;
    z = v;
  }
}

function walk(name, path) {
  test("M3 · " + name, () => {
    walkBothWays(world.walls, path, path[0][2], doors);
    support(path);
  });
}
for (const [x, t] of [
  [90.715, "left"],
  [93.205, "right"],
])
  walk("1801 " + t, [
    [x, -191.188, 0],
    [x, -197.081, G],
    [x, -203.844, G],
  ]);
walk("MC ramp, through Bruce White to 1006", [
  [95.636, -188.991, 0],
  [95.636, -197.37, G],
  [93.205, -197.391, G],
  [93.205, -203.132, G],
  [97.669, -204.484, G],
  [98.184, -221.073],
  [102.766, -221.073, G],
]);
walk("north 1809", [
  [85.993, -246.112, 0],
  [85.993, -237.743, G],
  [85.722, -225.114, G],
]);
walk("west to west via 1811", [
  [78.368, -235.426, 0],
  [85.598, -235.426, G],
  [85.875, -204.531, G],
  [78.743, -204.531, 0],
]);
walk("E from atrium to all three galleries", [
  [94.459, -207.227, G],
  [94.459, -219.394, L],
  [97.638, -219.37, L],
  [97.67, -202.831, L],
  [94.459, -202.835, L],
  [94.459, -220.941, U],
  [97.714, -220.936, U],
  [97.742, -202.791, U],
  [94.459, -202.79, U],
  [94.459, -220.963, H],
]);
walk("1006 cross aisle and presentation floor", [
  [119.839, -220.741, hallHeight(119.839)],
  [121.093, -225.44],
  [120.007, -220.555],
  [120.071, -212.454],
]);
walk("1008 both doors", [
  [89.218, -237.889, G],
  [89.218, -239.411, G],
  [95.626, -239.411],
  [95.626, -237.896, G],
]);
walk("2101 and 2102", [
  [100.664, -227.178, L],
  [98.218, -227.178],
  [98.201, -218.353],
  [100.678, -218.353, L],
]);
walk("2127", [
  [118.609, -232.324, L],
  [116.462, -232.324],
]);
walk("2134", [
  [105.747, -237.883, L],
  [105.747, -235.662],
]);
walk("3001 to closed link", [
  [95.6, -199.63, U],
  [95.6, -202.188],
  [98.145, -202.2],
  [98.107, -198.431, U],
]);
walk("3103", [
  [98.265, -216.309, U],
  [100.709, -216.309],
]);
walk("3127", [
  [118.561, -224.447, U],
  [116.214, -224.447],
]);
walk("4107", [
  [98.241, -210.932, H],
  [100.635, -210.932],
]);
for (const shaft of m3Turns) {
  const path = [];
  for (const run of shaft.runs) {
    const [a, c] = run.flights;
    path.push(
      [...a.at(-0.702, 0), run.l],
      [...a.at(a.run + 0.64, 0), run.m],
      [...c.at(-0.614, 0), run.m],
      [...c.at(c.run + 0.725, 0), run.h],
    );
  }
  walk("Stair " + shaft.name, path);
}
test("1006 has 392 seats aimed towards the whiteboard", () => {
  const seats = m3Chairs.filter((d) => d.room === 1006);
  assert.equal(seats.length, 392);
  assert.ok(seats.every((d) => Math.sin(d.angle) > 0.923));
});
walk("4206", [
  [106.589, -237.867, H],
  [106.589, -235.699, H],
]);
walk("2102 to 2119", [
  [107.535, -218.084, L],
  [109.505, -218.084, L],
]);
