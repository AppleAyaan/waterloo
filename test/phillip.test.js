import test from "node:test";
import assert from "node:assert/strict";
import { byId } from "../src/places.js";
import { shopAt } from "../src/plaza-floor.js";
import { groundY } from "../src/motion.js";
import { openings } from "../src/openings.js";
import { iconDoors } from "../src/icon-floor.js";
import { societyDoors } from "../src/society-floor.js";
import { eastGrade, transects } from "../src/east-grade.js";
import { phillipX } from "../src/phillip-grade.js";
import { towerGround, cooperative } from "../src/phillip-courts.js";

test("Phillip frontage, parking and approach surfaces meet the sidewalk at one level", () => {
  for (const rows of [transects, towerGround, cooperative]) {
    for (const { z, points } of rows) {
      assert.equal(points.length, rows[0].points.length);
      for (const [i, [x, y]] of points.entries()) {
        if (i) assert.ok(points[i - 1][0] < x, "folded section at " + z);
        if (rows !== transects)
          assert.ok(Math.abs(eastGrade(x, z) - y) < 0.001, [x, z, y]);
      }
      if (rows !== transects) {
        const x = phillipX(z);
        assert.ok(
          Math.abs(eastGrade(x - 0.0001, z) - eastGrade(x + 0.0001, z)) < 0.001,
          z,
        );
      }
    }
  }
});

test("The apartment shop markers lead through the glazed entrance into the correct unit", () => {
  for (const door of [...iconDoors, ...societyDoors]) {
    const place = byId[door.building];
    assert.ok(
      openings.some(
        (d) => d.building === door.building && d.x === door.x && d.z === door.z,
      ),
    );
    assert.ok(place.store);
    assert.equal(shopAt(...place.walkIn), place.id);
    assert.equal(groundY(...place.walkIn), place.walkHeight);
    assert.equal(door.x, place.x);
    assert.equal(door.z, place.z);
  }
});
