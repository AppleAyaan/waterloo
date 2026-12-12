import { test } from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import { davisWalls } from "../src/davis-floor.js";
import {
  chemistryWalls,
  chemistryLabel,
  chemistryDoors,
} from "../src/chemistry-floor.js";
import {
  chemistryGrade,
  chemistryRows,
  chemistryX,
} from "../src/chemistry-grade.js";
import { chemistryRoutes } from "../scripts/chemistry-routes.js";
import { walkBothWays } from "./walk.js";

const walls = new Walls();
chemistryWalls(walls);
davisWalls(walls);
for (const [name, route] of chemistryRoutes)
  test(name, () => walkBothWays(walls, route, route[0][2]));

test("ground, overpass and tunnel keep their own heights", () => {
  for (const row of chemistryRows) {
    assert.equal(row.length, chemistryX.length + 1);
    for (const [i, x] of chemistryX.entries())
      assert.ok(Math.abs(chemistryGrade(x, row[0]) - row[i + 1]) < 1e-8);
  }
  assert.equal(groundY(98, -85.66, -6.492), -6.492);
  assert.equal(groundY(98, -85.66, 0), chemistryGrade(98, -85.66));
  assert.equal(chemistryLabel(98, -85.66, 0), "");
  assert.equal(groundY(108.71, -42.117, 1.514), 1.514);
  assert.equal(groundY(108.71, -42.117, 5.53), 5.53);
  assert.equal(groundY(108.71, -42.117), -2.592);
  for (const { x, z, y } of chemistryDoors)
    assert.ok(!walls.resolve({ x, z, y }, 0.316));
});
