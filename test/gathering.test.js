import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { axes } from "../src/plan.js";
import { pavilionSeatNear } from "../src/gathering.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";

const { world } = await offlineWorld({ withBuildings: ["Gathering"] });
world.group.updateMatrixWorld(true);
const frame = axes(8, -206, -0.453);
const surfaces = [];
world.group.getObjectByName("Gathering").traverseVisible((o) => {
  if (o.isMesh && o.userData.surface) surfaces.push(o);
});

function probe(u, v, y, direction, range) {
  const [x, z] = frame.point(u, v);
  const ray = new Raycaster(new Vector3(x, y, z), direction, 0, range);
  ray.layers.enableAll();
  return ray.intersectObjects(surfaces, false);
}

test("Both entrances, the open eye and the four stepped wings remain clear of the old solid BMH Green footprint", () => {
  const up = new Vector3(0, 1, 0);
  assert.equal(probe(0, 0, 0.4, up, 10).length, 0);
  for (const v of [-1, 1]) {
    for (const u of [-1, 1]) {
      for (const r of [3.55, 4.895, 6.273, 7.772]) {
        const hit = probe(
          (r * u) / Math.SQRT2,
          (r * v) / Math.SQRT2,
          1.5,
          up,
          6,
        );
        assert.ok(
          hit.some(({ object }) => object.userData.surface === "Cedar soffit"),
        );
      }
    }
  }
  for (const v of [-0.191, 0, 0.191])
    walkBothWays(
      world.walls,
      [-10, -6, 0, 6, 10].map((u) => [...frame.point(u, v), 0]),
    );
  walkBothWays(
    world.walls,
    [-9, -5, 0, 5, 9].map((v) => [...frame.point(0, v), 0]),
  );
});

test("All 33 cedars stop both the player and a ray at the drawn column", () => {
  const posts = [[10.826, -1.581]];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (const a of [0.182, 0.584, 0.987, 1.389])
        for (const r of [4.278, 7.744]) {
          posts.push([sx * r * Math.cos(a), sz * r * Math.sin(a)]);
        }
  for (const [u, v] of posts) {
    const [x, z] = frame.point(u, v);
    const found = probe(
      u - 0.52,
      v,
      1.221,
      new Vector3(Math.cos(frame.angle), 0, -Math.sin(frame.angle)),
      1.04,
    );
    assert.equal(found[0]?.object.userData.surface, "Pale yellow cedar");
    assert.ok(Math.abs(found[0].distance - 0.31) < 0.019);
    assert.ok(world.walls.blocked({ x: x + 0.1, z, y: 0 }, 0.31));
  }
});

test("Both benches at each table offer four clear standing returns with a seat directly underneath", () => {
  const ids = new Set();
  for (const quarter of [1, 3, -3, -1]) {
    const f = axes(8, -206, frame.angle + (quarter * Math.PI) / 4);
    for (const d of [5.239, 8.177])
      for (const u of [-0.942, -0.314, 0.314, 0.942]) {
        const near = f.point(u, d - 0.058 * u * u);
        const seat = pavilionSeatNear(...near, 0);
        assert.ok(seat);
        ids.add(seat.id);
        const [x, z, y] = seat.approach;
        assert.ok(!world.walls.blocked({ x, z, y }, 0.31), seat.id);
        const hit = probe(
          ...frame.local(seat.x, seat.z),
          1.11,
          new Vector3(0, -1, 0),
          1.21,
        )[0];
        assert.equal(hit?.object.userData.surface, "Cedar chevron", seat.id);
        assert.ok(Math.abs(hit.point.y - seat.y) < 0.002);
      }
  }
  assert.equal(ids.size, 32);
  assert.equal(pavilionSeatNear(8, -206, 0), undefined);
});

test("The PAC pool crossing connects both SLC and the BMH Green loop at the top of the climbing wall", () => {
  const side = axes(-97, -206, -0.754);
  const pool = [
    [20.052, -76.318],
    [20.052, -82.521],
    [24.35, -84.41],
  ];
  const paths = [
    [
      [33, -84.809],
      [48.791, -84.785],
      [55, -84.561],
    ],
    [
      [28.661, -83.073],
      [36.711, -74.006],
      [44.98, -64.791],
      [51.58, -58.44],
    ],
    [
      [20.15, -90.051],
      [17.936, -91.937],
      [15.2, -94.701],
    ],
  ];
  for (const path of paths) {
    const route = [...pool, ...path].map((pt) => side.point(...pt));
    walkBothWays(world.walls, route, groundY(...route[0]));
  }
});
