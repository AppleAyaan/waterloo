import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { groundY } from "../src/motion.js";
import { clearRoad } from "../src/driving.js";
import { eastGrade } from "../src/east-grade.js";
import { columbiaWestGround } from "../src/columbia-west-grade.js";
import { columbiaEnd } from "../src/columbia-ties.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";

const { world, textures } = await offlineWorld();
world.group.updateMatrixWorld(true);
const surfaces = world.group.children.filter(
  (m) =>
    m.isMesh &&
    !m.isInstancedMesh &&
    [textures.road, textures.path].includes(m.material),
);
const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.22);
function surface(x, z, finish) {
  const y = groundY(x, z);
  ray.ray.origin.set(x, y + 0.164, z);
  const hits = ray.intersectObjects(surfaces, false);
  assert.equal(hits.length, 1, "surface count at " + [x, z, y]);
  assert.equal(
    hits[0].object.material.id,
    textures[finish].id,
    "surface type at " + [x, z],
  );
  assert.ok(hits[0].face.normal.y > 0.94, "surface normal at " + [x, z]);
}

test("Columbia survey shares every edge with Phillip, Society and Lester", () => {
  for (const { z, points } of columbiaWestGround) {
    assert.equal(points.length, columbiaWestGround[0].points.length);
    for (const [i, [x, y]] of points.entries()) {
      if (i) assert.ok(x > points[i - 1][0], "inverted grade at " + [x, z]);
      assert.ok(Math.abs(y - eastGrade(x, z)) < 0.0001, "grade at " + [x, z]);
      if (z === columbiaEnd)
        assert.ok(
          Math.abs(y - eastGrade(x, z + 0.00001)) < 0.0001,
          "south seam at " + x,
        );
    }
  }
  assert.ok(Math.abs(eastGrade(610.78, -430) - 3.945) < 0.001);
});

test("Both Columbia carriageways and the Phillip and Lester approaches have a single clear surface", () => {
  function approach(x, z, angle) {
    const y = groundY(x, z);
    assert.ok(
      clearRoad({ x, z, y, angle, length: 4.72 }, world.walls),
      "obstruction at " + [x, z],
    );
    surface(x, z, "road");
  }
  for (let x = 517.83; x < 839; x += 6.29) {
    approach(x, -443.67, Math.PI / 2);
    approach(
      x,
      -451.72 + Math.max(0, Math.min(1, (x - 614) / 161)) * 2.79,
      -Math.PI / 2,
    );
  }
  for (let z = -467.72; z < -398.2; z += 3.953) {
    approach(589.63, z, 0);
    approach(595.32, z, Math.PI);
    if (z > -439.06) {
      approach(795.69, z, 0);
      approach(800.22, z, Math.PI);
    }
  }
});

test("All four crosswalks, the cafe approach and both Lester sidewalks work in either direction", () => {
  for (const route of [
    [
      [575.04, -434.88],
      [574.48, -448.81],
      [574.15, -459.5],
      [578.33, -461.98],
      [581.86, -465.31],
      [587, -463.79],
      [598.54, -463.44],
      [602.18, -463.61],
      [608.13, -458.66],
      [607.65, -437.44],
      [603.63, -434.36],
      [600.06, -430.01],
      [584.71, -429.49],
      [581.16, -432.59],
      [575.04, -434.88],
    ],
    [
      [612.18, -436.93],
      [646.02, -437.18],
      [673.11, -437.28],
      [684.95, -437.36],
      [697.92, -437.94],
      [707.82, -438.03],
      [717.09, -437.56],
      [760.16, -437.21],
      [786.11, -436.97],
      [789.03, -434.38],
      [789.96, -398.87],
    ],
    [
      [803.81, -436.54],
      [805.28, -433.13],
      [805.29, -428.32],
      [806.15, -398.81],
    ],
    [
      [548.81, -458.59],
      [556.34, -458.89],
      [562.92, -458.69],
      [568.51, -459.05],
    ],
  ])
    walkBothWays(world.walls, route, groundY(...route[0]));
  for (const [x, z] of [
    [646.1, -437.24],
    [717.3, -437.53],
    [789.86, -416.53],
    [805.84, -410.46],
    [779.21, -454.51],
    [682.03, -437.51],
  ])
    surface(x, z, "path");
});

test("Phillip has an independent 100 second cycle, advance arrows and two 13 second clearances", async () => {
  const { phillipPhase, phillipWalk } =
    await import("../src/columbia-fixtures.js");
  for (const [s, stage, clock = 0] of [
    [16, 0],
    [23, 1],
    [26, 17],
    [27, 4],
    [29, 5],
    [30, 6],
    [53, 7, 13],
    [65.5, 8, 1],
    [66, 9],
    [70, 10],
    [72, 11],
    [82, 12],
    [85, 10],
    [86, 13],
    [97, 14, -13],
    [109.5, 15, -1],
    [110, 16],
    [114, 10],
  ])
    for (const t of [s, s + 100]) {
      assert.equal(phillipPhase(t), stage);
      assert.equal(phillipWalk(t), clock);
    }
  const count = (name) =>
    world.group.children.reduce(
      (n, m) =>
        n +
        (m.material?.name === "Phillip • " + name
          ? m.geometry.index.count / 6
          : 0),
      0,
    );
  assert.equal(count("paint"), 16);
  assert.equal(count("numbers"), 8);
});
