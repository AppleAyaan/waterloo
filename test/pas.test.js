import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { Group, Raycaster, Vector3 } from "three";
import { groundY } from "../src/motion.js";
import { indexRoutes } from "../scripts/route-geometry.js";

import { pasTurns } from "../src/pas-floor.js";
import { atB, bridge, ground, pasDoors, pasLevels } from "../src/pas-plan.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PAS", "EV2"] });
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
  test("PAS · " + name, () => {
    walkBothWays(world.walls, path, path[0][2], doors);
    support(path);
  });
}
const g = ground,
  b = bridge;
const atrium = [-66.345, 370.391, b];
const forks = [-72.013, 423.066, b];
const stairs = [-45.749, 463.142, g];
const drive = [-32.628, 469.932, g];
walk("EV2 to the Arts Undergraduate Office", [
  [-66.337, 342.147, 1.246],
  [-66.337, 363.59, b],
  atrium,
  [-66.38, 375.523],
  [-62.73, 375.505, b],
]);
walk("Bridge to C and the lecture corridor", [
  atrium,
  [-66.352, 413.093],
  [-72.039, 413.101],
  forks,
  [-82.138, 423.087],
  [-82.617, 427.061, b],
]);
walk("Driveway doors and Stair A", [
  drive,
  [-42.629, 469.922],
  [-42.631, 463.359],
  stairs,
]);
walk("Arts Computing from 1121", [
  stairs,
  [-59.375, 463.567],
  [-59.38, 466.915],
  [-59.381, 463.556],
  [-63.594, 463.531],
  [-63.595, 466.272, g],
]);
walk("PAS 1229 and 1237", [
  stairs,
  [-42.284, 463.101],
  [-42.301, 438.168],
  [-44.052, 438.187],
  [-42.369, 438.166],
  [-42.316, 435.232],
  [-44.089, 435.241, g],
]);
walk("PAS 1241 west and east", [
  [-55.494, 459.847, g],
  [-53.589, 459.851, g],
]);
walk("Upper patio", [
  [-30.855, 486.633, 0.405],
  [-30.858, 480.008, b],
  [-40.973, 474.53],
  [-41.814, 466.479],
  [-45.941, 466.491, b],
]);
walk("West entrance to the north extension", [
  [-79.266, 375.299, g],
  [-71.467, 375.299],
  [-71.487, 423.166],
  [-82.604, 423.028],
  [-82.605, 431.076, g],
]);
walk("2084 and 2085", [
  [-82.915, 448.126, b],
  [-80.983, 448.118],
  [-82.947, 448.099],
  [-82.962, 452.124],
  [-78.322, 452.128],
  [-78.337, 450.897, b],
]);
walk("Lecture hall east and 2086", [
  [-60.408, 462.954, b],
  [-60.429, 458.831],
  [-62.34, 458.851],
  [-60.457, 458.837],
  [-59.602, 453.376],
  [-61.135, 451.836, b],
]);
for (const t of pasTurns)
  for (const {
    flights: [f, h],
    l,
    h: top,
  } of t.runs) {
    walk(t.name + " switchback from " + l, [
      [...f.at(-0.633, 0), l],
      f.at(f.run + 0.583, 0),
      h.at(-0.583, 0),
      [...h.at(h.run + 0.633, 0), top],
    ]);
  }
test("Every portal is on a real floor", () => {
  assert.ok(pasDoors.length > 30);
  for (const d of pasDoors) assert.ok(pasLevels.includes(d.y));
});

for (const u of [-0.563, 3.704]) {
  walk("paired exterior stairs from Ring Road " + u, [
    [-117.846, 476.529],
    [-113.208, 474.217],
    [-104.419, 473.903],
    [-100.45, 475.461],
    atB(-0.724, 7.938),
    atB(u, 6.211),
    atB(u, 5.312),
    atB(u, 1.789),
  ]);
}
walk("western service approach", [
  [-121.964, 460.792],
  [-117.86, 466.242],
  [-114.817, 461.915],
  [-113.513, 452.752],
  [-112.587, 446.914],
  [-111.103, 444.46],
  [-107.109, 444.193],
]);
