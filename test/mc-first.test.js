import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { first } from "../src/mc-floor.js";
import { openings } from "../src/openings.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld();
const walk = (path) => walkBothWays(world.walls, path, first, doors);

test("The west stair landing has a single finish across the corridor corner", () => {
  world.group.updateMatrixWorld(true);
  const floors = [];
  world.group.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh) floors.push(o);
  });
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.042);
  ray.layers.enableAll();
  for (const x of [36.13, 38.83]) {
    for (const z of [-79.92, -76.29]) {
      ray.ray.origin.set(x, first + 0.04, z);
      assert.equal(ray.intersectObjects(floors, false).length, 1, [x, z].join());
    }
  }
});

test("The north office island has a walkable hallway along both faces", () => {
  walk([
    [40.136, -106.221],
    [40.12, -134.568],
    [80.8, -134.568],
    [80.8, -127.226],
    [40.123, -127.226],
    [40.136, -106.221, first],
  ]);
  assert.ok(world.walls.resolve({ x: 60, z: -133.681, y: first }, 0.314));
  assert.ok(world.walls.resolve({ x: 60, z: -128.396, y: first }, 0.314));
});
test("The paired doorway on 1104 serves the crossover from 1095 to 1103", () => {
  const d = openings.find((d) => d.name === "1104");
  assert.equal(d.swing, -1);
  assert.equal(d.internal, true);
  walk([
    [40.165, -105.623],
    [80.836, -105.61],
    [80.837, -84.653, first],
  ]);
});
test("C2 door swings away from the first-floor corridor", () => {
  const d = openings.find((d) => d.name === "1103");
  assert.equal(d.swing, -1);
  assert.equal(d.clear, 1.924);
  walk([
    [80.846, -84.657],
    [82.602, -84.657, first],
    [90.31, -84.657],
  ]);
});
