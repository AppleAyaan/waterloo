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
    const count = d.banks ?? 1;
    for (let i = 0; i < count; i++) {
      const u = ((d.clear ?? d.width) / count) * (i + 0.5 - count / 2);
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

import { Player } from "../src/motion.js";
import { arrival, byId } from "../src/places.js";

for (const run of [false, true])
  test(
    "MC 2085 map arrival crosses both hinged pairs on foot " +
      (run ? "running" : "walking"),
    () => {
      const { x, z, yaw } = arrival(byId.MC);
      const p = new Player();
      p.place(x, z, yaw + Math.PI);
      world.walls.resolve(p, 0.33);
      for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
      // Follow only the initial heading. Press once per prompt, without
      // steering around obstructions or repeatedly triggering a closer.
      let previous;
      const used = [];
      for (const direction of [1, -1]) {
        for (let i = 0; i < 32 * 90; i++) {
          const nearby = doors.nearby(p);
          if (nearby && previous !== nearby) {
            assert.ok(doors.use(p));
            used.push(nearby.frame.d.name);
          }
          previous = nearby;
          doors.step(p, 1 / 90);
          p.step(1 / 90, { x: 0, y: direction, run }, yaw, world.walls, false);
          if (direction > 0 ? p.z < -77.6 : p.z > -52) break;
        }
        assert.ok(
          direction > 0 ? p.z < -77.6 : p.z > -52,
          "Blocked at " + [p.x, p.y, p.z],
        );
        assert.equal(p.y, direction > 0 ? 2.52 : 0);
      }
      assert.deepEqual(used, ["2085", "2085 inner", "2085 inner", "2085"]);
    },
  );
