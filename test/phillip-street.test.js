import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { groundY } from "../src/motion.js";
import { clearRoad } from "../src/driving.js";
import { phillipProfile, phillipAt } from "../src/phillip-profile.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";

const { world, textures } = await offlineWorld();
world.group.updateMatrixWorld(true);
const paving = world.group.children.filter(
  (mesh) =>
    mesh.isMesh &&
    !mesh.isInstancedMesh &&
    [textures.road, textures.path].includes(mesh.material),
);
const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.22);
function lane(x, z, angle) {
  const y = groundY(x, z);
  assert.ok(
    clearRoad({ x, z, y, angle, length: 4.72 }, world.walls),
    "blocked lane at " + [x, z],
  );
  ray.ray.origin.set(x, y + 0.164, z);
  const hits = ray.intersectObjects(paving, false);
  assert.equal(hits.length, 1, "paving count at " + [x, z]);
  assert.ok(
    hits[0].object.material === textures.road && hits[0].face.normal.y > 0.94,
    "asphalt at " + [x, z],
  );
  assert.ok(
    Math.abs(hits[0].point.y - y - 0.014) < 0.003,
    "road grade at " + [x, z],
  );
}

test("Phillip has continuous, unobstructed lanes from Columbia to University", () => {
  for (let z = -394.8; z < 147.624; z += 4.13) {
    const [, , west, east] = phillipAt(z);
    lane(west + 2.52, z, 0.033);
    lane(east - 2.52, z, Math.PI + 0.033);
  }
});

test("The shared trail and three refuge islands connect both sidewalks on foot", () => {
  const trail = phillipProfile.map(([z, l, r]) => [(l + r) / 2, z]);
  walkBothWays(world.walls, trail, groundY(...trail[0]));
  for (const [x, z, a] of [
    [595.58, -299.17, 0.028],
    [598.65, -207.56, 0.036],
    [606.05, 21.26, 0.031],
  ]) {
    const [l, r, , e] = phillipAt(z);
    const points = [(l + r) / 2, x, e + 1.4].map((u) => [u, z - (u - x) * a]);
    walkBothWays(world.walls, points, groundY(...points[0]));
  }
});

test("The east entrance road through Lot B clears the gallery and the E6 overpass", () => {
  for (const [x, z] of [
    [455.72, -37.31],
    [478.39, -38.65],
    [517.82, -40.58],
    [539.51, -41.44],
    [569.3, -40.54],
    [582.36, -40.62],
    [591.88, -40.68],
  ])
    lane(x, z, Math.PI / 2);
});
