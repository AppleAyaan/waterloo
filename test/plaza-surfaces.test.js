import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { eastGrade } from "../src/east-grade.js";
import { phoOutline } from "../src/pho-floor.js";
import { lowRow, strip } from "../src/west-plaza-floor.js";
import { plazaBays } from "../src/plaza-lot.js";
import { axlePlane } from "../src/parking-grade.js";
import { pizzaStair } from "../src/court-floor.js";
import { walkBothWays } from "./walk.js";

const { world, textures } = await offlineWorld({
  withBuildings: ["West", "Court", "Plaza", "PH"],
});
world.group.updateMatrixWorld(true);
const models = Object.fromEntries(world.group.children.map((o) => [o.name, o]));
const terrain = [];
world.group.traverse((o) => {
  if (o.material === textures.road || o.material === textures.grass)
    terrain.push(o);
});

function hits(objects, from, to) {
  const eye = new Vector3(...from);
  const direction = new Vector3(...to).sub(eye);
  const length = direction.length();
  const ray = new Raycaster(eye, direction.normalize(), 0, length);
  ray.layers.enableAll();
  return ray.intersectObjects(objects);
}

test("The service lane and bank meet every wall of the pavilion without entering the restaurant", () => {
  for (let i = 1; i < phoOutline.length; i++) {
    const [x, z] = phoOutline[i - 1];
    const [a, b] = phoOutline[i];
    const scale = 0.2 / Math.hypot(a - x, b - z);
    const dx = (b - z) * scale,
      dz = (x - a) * scale;
    for (const f of [0.15, 0.54, 0.8]) {
      const u = x + (a - x) * f,
        v = z + (b - z) * f;
      const ground = (r, s) => hits(terrain, [r, 3.8, s], [r, 2.45, s]);
      assert.equal(ground(u - dx, v - dz).length, 0, "inside wall " + i);
      // The paving on the service drive overlaps the original roadbed.
      const outside = ground(u + dx, v + dz);
      const road = outside[0],
        earth = outside.at(-1);
      const y = eastGrade(u + dx, v + dz);
      assert.equal(road.object.material, textures.road);
      assert.equal(earth.object.material, textures.grass);
      assert.ok(Math.abs(road.point.y - y - 0.028) < 0.0001);
      assert.ok(Math.abs(earth.point.y - y + 0.018) < 0.0001);
    }
  }
  for (const [x, z] of [
    [410.46, 46.62],
    [395.27, 40.61],
    [414, 47],
  ]) {
    const [floor] = hits([models.PH, ...terrain], [x, 3.8, z], [x, 3, z]);
    assert.equal(floor.object.userData.surface, "Charcoal ceramic");
  }
});

test("Plaza flashing, the bank trim and the upper court curb project beyond their backing", () => {
  for (const [code, front, back, x, y, z, dz] of [
    [
      "Court",
      "Curb aggregate",
      "Apron broom finish",
      563.92,
      4.626,
      110.48,
      -0.7,
    ],
    [
      "Plaza",
      "Brown aluminum flashing",
      "Champagne siding",
      441.84,
      6.383,
      62.12,
      -0.7,
    ],
    ["West", "Warm black frames", "Cobalt blue", 451.153, 5.425, 153.68, 0.4],
  ]) {
    const [trim, backing] = hits([models[code]], [x, y, z], [x, y, z + dz]);
    assert.equal(trim.object.userData.surface, front);
    assert.equal(backing.object.userData.surface, back);
    assert.ok(backing.distance - trim.distance > 0.02, front);
  }
});

test("Farah Foods drink labels replace the covered section of each bottle and can", () => {
  const center = -13.798;
  for (const u of [25.395, 26.485, 27.575]) {
    const [x, z] = strip.point(u + 0.007, center + 0.3);
    const [a, b] = strip.point(u + 0.007, center + 0.18);
    for (const h of [0.47, 0.87]) {
      const y = lowRow + h;
      const surfaces = hits([models.West], [x, y, z], [a, y, b]);
      assert.deepEqual(
        surfaces.map((hit) => hit.object.userData.surface),
        ["White china"],
      );
    }
  }
});

test("Plaza paving follows the bank and the alley has no second terrain layer", () => {
  const surfaces = [...terrain];
  world.group.traverse((o) => {
    if (o.material === textures.path || o.material === textures.humus)
      surfaces.push(o);
  });
  for (const [x, z, material, lift] of [
    [407.7, 28.3, textures.path, 0.025],
    [484.6, 26.6, textures.road, 0.025],
    [549.7, 28, textures.path, 0.025],
    [508.2, 23.5, textures.road, 0.028],
    [483.4, 44.3, textures.road, 0.031],
    [482.516, 63.438, textures.road, 0.006],
    [471.5, 122.711, textures.humus, 0.066],
    [589.86, 112.486, textures.road, 0.029],
    [594.22, 95.143, textures.road, 0.029],
    [578.614, 118.316, textures.path, 0.075],
    [538.251, 117.942, textures.path, 0.075],
    [534.712, 119.171, textures.road, 0.018],
    [476.471, 149.602, textures.road, 0.018],
    [509.88, 131.802, textures.road, 0.018],
  ]) {
    const y = eastGrade(x, z);
    const finish = hits(surfaces, [x, y + 1.5, z], [x, y - 1.5, z]);
    assert.equal(finish[0]?.object.material === material, true, [x, z].join());
    assert.ok(Math.abs(finish[0].point.y - y - lift) < 0.0001);
    if (z > 26.02 && z < 39.64) assert.equal(finish.length, 1);
  }
});

test("Plaza cars sit on the asphalt across both falls and clear the lamp", () => {
  const parking = plazaBays().flat();
  for (const [x, z, yaw] of parking) {
    const y = eastGrade(x, z);
    const [road] = hits(terrain, [x, y + 0.4, z], [x, y - 0.3, z]);
    assert.ok(road?.object.material === textures.road, x + "," + z);
    const { grade, warp } = axlePlane(x, z, yaw);
    assert.ok(grade < 0.075 && warp < 0.018);
    assert.ok(Math.hypot(x - 510.876, z - 140.451) > 2.7);
  }
});

test("The west path climbs the five exposed treads into the arcade", () => {
  const { foot, top, low, high, north, south, steps } = pizzaStair;
  const walk = [];
  world.group.traverse((o) => {
    if (o.material === textures.path) walk.push(o);
  });
  const z = (north + south) / 2;
  for (let i = 0; i < steps; i++) {
    const x = foot + ((i + 0.5) / steps) * (top - foot);
    const [tread] = hits(walk, [x, high + 0.3, z], [x, low - 0.25, z]);
    assert.ok(
      Math.abs(tread.point.y - low - ((i + 1) / steps) * (high - low)) < 0.001,
    );
  }
  walkBothWays(
    world.walls,
    [
      [471.36, z],
      [476.23, z, high],
      [479.07, z, high],
    ],
    low,
  );
});
