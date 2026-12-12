import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walks } from "../scripts/walk-routes.js";
import { openings } from "../src/openings.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld();
test("every manual doorway is reachable from each side at the correct elevation", () => {
  for (const d of openings) {
    if (d.kind === "slide") continue;
    const count = d.banks ?? (d.name === "2095" ? 2 : 1);
    for (let i = 0; i < count; i++) {
      const u = (d.width / count) * (i + 0.5 - count / 2);
      for (const v of [-0.38, 0.38]) {
        const p = {
          x: d.x + u * d.nz + v * d.nx,
          z: d.z + v * d.nz - u * d.nx,
          y: d.y,
        };
        const bank = doors.nearby(p);
        assert.equal(bank?.frame.d, d, d.name || d.building);
      }
    }
  }
});
for (const [name, route] of walks)
  test("Walk there and back · " + name, () => {
    // Return every closer to rest between independent routes. The walk
    // itself turns around straight away to catch a still-moving panel.
    for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, route[0][2], doors);
  });
