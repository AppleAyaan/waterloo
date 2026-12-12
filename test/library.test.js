import test from "node:test";
import assert from "node:assert/strict";
import { walkBothWays } from "./walk.js";
import { Walls } from "../src/motion.js";
import { levels, publicFloors } from "../src/library-floor.js";
import { trip } from "../src/lift-trip.js";
import { libraryRoutes } from "../scripts/library-routes.js";
test("Dana Porter flights and sloped approaches stay continuous in both directions", () => {
  for (const [name, path] of libraryRoutes.slice(0, 11)) {
    try {
      walkBothWays(new Walls(), path, path[0][2]);
    } catch (e) {
      e.message = name + " " + e.message;
      throw e;
    }
  }
});
test("The lift cannot move with a passenger outside or a landing door open", () => {
  assert.deepEqual(publicFloors, [1, 2, 3, 6, 7, 8, 9, 10]);
  for (const from of publicFloors)
    for (const to of publicFloors) {
      if (from === to) continue;
      const ride = trip(2.101, 1.423, levels[from], levels[to]);
      const { at, duration } = ride;
      for (let t = 0; t <= duration; t += 1 / 90) {
        const a = at(t);
        if (Math.abs(a.u) < 0.32)
          assert.ok(a.door > 0.98 && Math.abs(a.v) < 0.01);
        if (
          Math.abs(a.y - levels[from]) > 0.001 &&
          Math.abs(a.y - levels[to]) > 0.001
        ) {
          assert.equal(a.door, 0);
          assert.ok(a.u < -0.99);
        }
      }
      assert.equal(at(duration).door, 0);
      assert.ok(at(duration).u > 1.36);
      assert.ok(Math.abs(at(duration).y - levels[to]) < 0.0001);
    }
});
