import { test } from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import { engineeringWalls } from "../src/engineering.js";
import {
  station,
  drawing,
  levels,
  e7Doors,
  e7Location,
} from "../src/engineering-floor.js";
import { engineeringRoutes } from "../scripts/engineering-routes.js";
import { walkBothWays } from "./walk.js";
const walls = new Walls();
engineeringWalls(walls);
for (const [name, route] of engineeringRoutes)
  test(name, () => walkBothWays(walls, route, route[0][2]));
test("E7 plan stations round trip at both ends of all three faces", () => {
  for (const [u, v] of [
    [601, 6],
    [1008, 6],
    [1008, 1254],
    [436, 1007],
    [605, 553],
    [436, 102],
  ]) {
    const [a, b] = drawing(...station(u, v));
    assert.ok(Math.hypot(u - a, v - b) < 1e-9);
  }
  for (const { x, z, y } of e7Doors)
    assert.ok(!walls.resolve({ x, z, y }, 0.314));
});
test("E7 returns, bridge deck and ground undercroft remain distinct", () => {
  const [x, z] = station(485, 753);
  for (const y of [
    levels[1],
    (levels[2] + levels[3]) / 2,
    (levels[4] + levels[5]) / 2,
  ])
    assert.equal(groundY(x, z, y), y);
  assert.equal(groundY(...station(485, 515)), levels[0]);
  assert.match(e7Location(...station(520, 812), levels[0]), /1416/);
  assert.match(e7Location(...station(520, 812), levels[1]), /Event/);
});
