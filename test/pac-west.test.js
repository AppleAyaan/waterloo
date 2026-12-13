import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { pacFrame } from "../src/pac.js";
import { groundY } from "../src/motion.js";
import { pacLocation } from "../src/pac-entry.js";
import { squash, westDoors, westLevel } from "../src/pac-west-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["PAC"] });
const groups = [
  "PAC",
  "PAC · Squash courts",
  "PAC · North stairs",
  "PAC · West stairs",
  "PAC · Carl Totzke Court",
].map((id) => world.group.getObjectByName(id));
const cast = indexRoutes(world.group);
const { point } = pacFrame;
const position = (u, v, y) => {
  const [x, z] = point(u, v);
  return new Vector3(x, y, z);
};
const trace = (a, b) => {
  const dir = b.clone().sub(a);
  const distance = dir.length();
  const ray = new Raycaster(a, dir.normalize(), 0.001, distance);
  ray.layers.enableAll();
  return cast(groups, ray);
};
function walk(route, level) {
  walkBothWays(
    world.walls,
    route.map(([u, v, h]) => [...point(u, v), h]),
    level,
    doors,
  );
}

test("West corridor and court thresholds have real openings through the packed walls", () => {
  assert.equal(westDoors.length, 10);
  for (const d of westDoors) {
    const n = new Vector3(Math.sin(d.angle), 0, Math.cos(d.angle));
    for (const lateral of [-0.301, 0, 0.301]) {
      for (const h of [0.277, 1.617, 1.986]) {
        const centre = new Vector3(
          d.x + lateral * n.z,
          d.y + h,
          d.z - lateral * n.x,
        );
        for (const depth of [-0.469, 0.469]) {
          const hit = trace(
            centre.clone().addScaledVector(n, depth),
            centre.clone().addScaledVector(n, -depth),
          );
          assert.ok(
            !hit,
            d.portal +
              " at " +
              h +
              " blocked by " +
              hit?.object.material.name +
              " " +
              hit?.point.toArray(),
          );
        }
      }
    }
    assert.ok(world.walls.blocked(d, 0.31), d.portal);
    assert.ok(
      trace(
        new Vector3(d.x, d.y + 0.028, d.z),
        new Vector3(d.x, d.y - 0.031, d.z),
      ),
      d.portal + " threshold",
    );
  }
});
for (const [id, level, centre, u] of [
  ["1809", -2.427, -3.577, -19.965],
  ["2806", 0.692, -0.458, -19.965],
  ["3003", 3.871, 3.871, -20.429],
]) {
  test(
    id + " connects the North and West stair lobbies in both directions",
    () => {
      walk(
        [
          [u, -18.863, level],
          [u, -11.625, level],
          [u, -2.02, centre],
          [u, 7.675, centre],
          [u, 13.781, level],
          [u, 19.576, level],
        ],
        level,
      );
      let prior = level;
      for (let j = 0; j <= 320; j++) {
        const v = -18.863 + (j * (19.576 + 18.863)) / 320;
        const floor = groundY(...point(u, v), prior);
        assert.ok(
          Math.abs(floor - prior) < 0.102,
          "grade at " + [u, v, floor, prior],
        );
        const obstruction = trace(
          position(u, v, floor + 0.226),
          position(u, v, floor + 2.077),
        );
        assert.ok(
          !obstruction,
          "headroom at " + [u, v, floor, obstruction?.point.y],
        );
        assert.ok(
          trace(position(u, v, floor + 0.225), position(u, v, floor - 0.16)),
          "floor at " + [u, v, floor],
        );
        prior = floor;
      }
    },
  );
}

for (const c of squash) {
  test(
    "The viewing corridor reaches squash " + c.id + " and its front wall",
    () => {
      const turns = c.sideDoor
        ? [
            [-23.782, c.start - 0.625],
            [-26.194, c.start - 0.625],
            [-26.194, c.v],
          ]
        : [];
      walk(
        [
          [-19.965, c.v, c.y],
          [-23.782, c.v, c.y],
          ...turns,
          [c.front + 0.964, c.v, c.y],
        ],
        c.y,
      );
      assert.match(
        pacLocation(...point(c.front + 1.73, c.v), c.y),
        new RegExp(c.id + (c.sideDoor ? "A" : "")),
      );
      if (c.sideDoor) {
        const y = c.y + 1.615;
        const pane = trace(
          position(c.back + 0.886, c.v + 0.731, y),
          position(c.back - 2, c.v + 0.731, y),
        );
        assert.ok(pane?.object.material.transparent, "glass at " + c.id);
        assert.ok(
          Math.abs(pacFrame.local(pane.point.x, pane.point.z)[0] - c.back) <
            0.016,
        );
      }
      const eye = westLevel(-19.757, c.v, 0.692) + 1.616;
      const view = trace(
        position(-19.757, c.v + 0.282, eye),
        position(-21.61, c.v + 0.282, eye - 0.25),
      );
      assert.ok(view?.object.material.transparent, "gallery over " + c.id);
    },
  );
}

test("The activity area leaves a continuous clear route beside the tables", () => {
  walk(
    [
      [-20.429, -18.784],
      [-20.429, -16.706],
      [-27.863, -16.706],
      [-27.863, 0.353],
      [-20.949, 0.353],
      [-20.949, 17.086],
      [-20.429, 19.579],
    ],
    3.871,
  );
  assert.match(pacLocation(...point(-27.114, 1.054), 3.871), /Activity Area/);
});

test("The dropped 1809 corridor has a closed plinth under the arena wall", () => {
  for (const v of [-5.791, -4.279, -1.765, 2.314, 7.219, 9.485]) {
    const y = westLevel(-19.815, v, -2.427);
    for (const h of [0.107, 0.389, 0.941]) {
      const cover = trace(
        position(-19.815, v, y + h),
        position(-18.83, v, y + h),
      );
      assert.ok(
        cover && !cover.object.material.transparent,
        "wall at " + [v, y + h],
      );
    }
  }
});

test("Both upper gallery turns fit beneath the doorway into 3003", () => {
  for (const sign of [-1, 1]) {
    const stop = sign < 0 ? -17.616 : 18.461;
    for (const [u, v] of [
      [-20.842, stop + sign * 0.991],
      [-20.482, stop],
      [-20.842, stop - sign * 1.341],
      [-21.448, stop - sign * 1.744],
    ]) {
      const head = trace(position(u, v, 4.002), position(u, v, 5.924));
      assert.ok(!head, "obstruction at " + [u, v]);
      assert.ok(
        trace(position(u, v, 5.924), position(u, v, 13.69)),
        "roof over " + [u, v],
      );
    }
  }
});
