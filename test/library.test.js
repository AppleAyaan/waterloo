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

import { westGrade, contours, transects } from "../src/porter-grade.js";
import { groundY } from "../src/motion.js";
test("The west path ends on the lower floor and the loading apron meets the drive", () => {
  for (const [name, path] of libraryRoutes.filter(([n]) =>
    /science bank|downhill|transversal/.test(n),
  )) {
    try {
      walkBothWays(new Walls(), path, path[0][2]);
    } catch (e) {
      e.message = name + " " + e.message;
      throw e;
    }
  }
  assert.equal(groundY(35.284, 187.832), levels[1]);
  assert.ok(Math.abs(groundY(35.019, 177.481) - levels[1]) < 0.125);
  assert.ok(groundY(62.35, 133.84) < -3);
  assert.ok(groundY(62.35, 161.16) > -0.2);
  for (const row of contours)
    for (let i = 1; i < row.length; i++) {
      assert.ok(Math.abs(westGrade(transects[i - 1], row[0]) - row[i]) < 1e-7);
    }
  for (let x = 2; x < 36.37; x += 0.151) {
    assert.ok(Math.abs(groundY(x, 215.999) - groundY(x, 216.001)) < 0.012);
  }
  for (let x = 12; x < 58; x += 0.157) {
    assert.ok(Math.abs(groundY(x, 224.479) - groundY(x, 224.481)) < 0.002);
  }
});
