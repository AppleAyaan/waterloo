import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import {
  campusCourtDoors,
  campusCourtWalls,
  till,
} from "../src/campus-court-floor.js";
import { Walls, groundY } from "../src/motion.js";
import { shopAt } from "../src/plaza-floor.js";
import { byId } from "../src/places.js";
import { universityTile } from "../src/university-city.js";

const { world, doors } = await offlineWorld({ withBuildings: ["CampusCourt"] });
world.group.updateMatrixWorld(true);
const building = world.group.getObjectByName("CampusCourt");
const walls = new Walls();
campusCourtWalls(walls);

test("Both clock arcades admit shoppers through the actual packed openings", () => {
  for (const { x, z, y, angle, building: id } of campusCourtDoors) {
    const n = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const along = (t) => [x + t * n.x, z + t * n.z, y];
    for (const h of [0.14, 1.4, 2.03]) {
      for (const u of [-0.33, 0, 0.33]) {
        const p = new Vector3(x + u * n.z, y + h, z - u * n.x).addScaledVector(
          n,
          0.39,
        );
        const ray = new Raycaster(p, n.clone().negate(), 0, 0.78);
        ray.layers.enableAll();
        assert.equal(ray.intersectObject(building).length, 0, id + " glazing");
      }
    }
    assert.equal(shopAt(...along(-1.2)), id);
    assert.equal(groundY(x, z), y);
    walkBothWays(world.walls, [along(1.21), along(-1.2)], y, doors);
  }
});

test("All seventeen tenant registers are reachable inside their own storefront", () => {
  assert.equal(Object.keys(till).length, 17);
  for (const [id, [x, z]] of Object.entries(till)) {
    const { walkIn, walkHeight } = byId[id];
    assert.equal(shopAt(...walkIn), id);
    assert.equal(shopAt(x, z), id);
    const queue = [walkIn],
      seen = new Set();
    let reached = false;
    for (let i = 0; i < queue.length; i++) {
      const [a, b] = queue[i];
      if (Math.hypot(a - x, b - z) < 0.2) {
        reached = true;
        break;
      }
      for (const [u, v] of [
        [a + 1 / 6, b],
        [a - 1 / 6, b],
        [a, b + 1 / 6],
        [a, b - 1 / 6],
      ]) {
        const key = 10000 * Math.round(6 * u) + Math.round(6 * v);
        if (seen.has(key)) continue;
        seen.add(key);
        if (
          shopAt(u, v) === id &&
          !walls.blocked({ x: u, y: walkHeight, z: v }, 0.312)
        )
          queue.push([u, v]);
      }
    }
    assert.ok(reached, id + " register");
  }
});

test("The city tile leaves the market clear and keeps the next shop", () => {
  const old = {
    b: [
      [11, 3562, 983],
      [8, 3481, 1386, 3628, 1388, 3624, 1555],
    ],
    r: [],
    a: [],
  };
  assert.deepEqual(universityTile("1_0", old).b, [
    [8, 3481, 1398, 3628, 1398, 3624, 1555],
  ]);
  assert.equal(old.b.length, 2);
});
