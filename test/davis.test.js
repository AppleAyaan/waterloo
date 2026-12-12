import test from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import { davisWalls } from "../src/davis-floor.js";
import { galleryRoutes } from "../scripts/davis-routes.js";
import { walkBothWays } from "./walk.js";
const walls = new Walls();
davisWalls(walls);
for (const [name, route] of galleryRoutes)
  test(name, () => walkBothWays(walls, route, route[0][2]));
test("walking underneath an open flight stays on DC's ground floor", () => {
  assert.equal(groundY(196.974, -114.024, 0.046), 0.046);
  assert.equal(groundY(235.446, -138.11, 4.23), 4.23);
});
