import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { Player, Walls, groundY } from "../src/motion.js";
import {
  scienceFloors,
  scienceStairs,
  scienceWalls,
} from "../src/science-floor.js";

const [lower, ground, second, third] = scienceFloors;
const walls = new Walls();
scienceWalls(walls);

test("STC open well has a lower floor, no invisible upper floors", async () => {
  const { world } = await offlineWorld({ withBuildings: ["STC", "B2"] });
  world.group.updateMatrixWorld(true);
  // At both inlaid strips and the row of benches beside the atrium stair.
  for (const x of [1.914, 4.937, 6.205]) {
    const z = 44.714;
    const ray = new Raycaster(
      new Vector3(x, ground + 0.4, z),
      new Vector3(0, -1, 0),
      0,
      7,
    );
    ray.layers.enableAll();
    const [hit] = ray.intersectObject(world.group, true);
    assert.ok(Math.abs(hit.point.y - lower) < 0.015);
    for (const from of [lower, ground, second, third]) {
      assert.equal(groundY(x, z, from), lower);
      const p = new Player();
      p.place(x, z, 0, from);
      assert.equal(p.y, lower);
    }
  }
});

test("STC stairs catch a jump from either side without snapping to a phantom floor", () => {
  for (const f of scienceStairs) {
    for (const yaw of [f.angle, f.angle + Math.PI]) {
      const [x, z] = f.at(f.run / 2, 0);
      const y = f.surface(f.run / 2);
      const p = new Player();
      p.place(x, z, yaw, y);
      p.jump();
      let lifted = false;
      for (let i = 0; i < 125; i++) {
        p.step(1 / 90, { x: 0, y: 1, run: true }, yaw, walls, false);
        if (p.y > y + 0.2) lifted = true;
        assert.ok(Math.hypot(p.x - x, p.z - z) < f.width / 2 - 0.3);
      }
      assert.ok(lifted);
      // A rail joint can deflect the player a few centimetres up the flight.
      // Feet must land at that exact station on the same flight.
      assert.ok(Math.abs(p.y - f.tread(p.x, p.z)) < 0.001);
      assert.ok(Math.abs(p.y - y) < 0.061);
    }
  }
});

test("STC glass rim protects the drop and leaves the lower passage open", () => {
  for (const y of [lower, ground]) {
    const p = new Player();
    p.place(5.011, 47.53, 0, y);
    if (y === ground) p.jump();
    for (let i = 0; i < 110; i++)
      p.step(1 / 90, { x: 0, y: 1, run: true }, 0, walls, false);
    assert.equal(p.y, y);
    if (y === lower) assert.ok(p.z < 45.2);
    else assert.ok(p.z > 46.21);
  }
});
