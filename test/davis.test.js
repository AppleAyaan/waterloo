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
import { inDavis } from "../src/davis-floor.js";
import { serviceGrade, sections } from "../src/service-grade.js";
test("one service drive passes below two separate crossing levels at 2835", () => {
  const x = 231.857,
    z = -21.98;
  assert.ok(Math.abs(groundY(x, z, 0) + 1.648) < 0.001);
  assert.equal(inDavis(x, z, 0), false);
  for (const h of [4.23, 8.39]) {
    assert.equal(inDavis(x, z, h), true);
    assert.equal(groundY(x, z, h), h);
  }
  assert.equal(groundY(230.117, -21.958), -1.664);
  assert.equal(groundY(230.117, -25.821), -1.569);
});
test("the lane meets the curb and both banks on the drawn profile", () => {
  for (const { x, row } of sections) {
    for (const [z, y] of row)
      assert.ok(Math.abs(serviceGrade(x, z) - y) < 1e-6);
  }
  for (const [x, z] of [
    [183, -22],
    [211, -35.79],
    [293.05, -22],
    [265, -10.229],
  ])
    assert.equal(serviceGrade(x, z), undefined);
});
test("the service drive meets the taxi court and both E3 entrance doors", () => {
  for (const x of [
    252.186, 255.663, 257.513, 259.325, 261.781, 265.011, 266.62,
  ])
    assert.ok(Math.abs(groundY(x, -10.231) - groundY(x, -10.229)) < 0.001);
  for (const x of [259.325, 261.781])
    assert.ok(Math.abs(groundY(x, -9.88) - groundY(x, -9.85)) < 0.026);
});
