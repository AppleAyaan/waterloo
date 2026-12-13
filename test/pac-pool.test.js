import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { pacFrame } from "../src/pac.js";
import {
  poolDoors,
  poolHeight,
  poolLocation,
  poolSeatNear,
} from "../src/pac-pool-floor.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";

const deck = -2.427,
  studios = 0.692,
  gallery = 1.342;
const { world, doors } = await offlineWorld({ withBuildings: ["PAC"] });
const { walls } = world;
const pool = world.group.getObjectByName("PAC · Pool and studios");
const structures = [
  pool,
  world.group.getObjectByName("PAC"),
  world.group.getObjectByName("PAC · Carl Totzke Court"),
];
const { point } = pacFrame;
const cast = indexRoutes(world.group);
const down = new Vector3(0, -1, 0);
const close = (a, b) => assert.ok(Math.abs(a - b) < 0.004, [a, b].join(" vs "));
function floorAt(x, z, y) {
  const trace = new Raycaster(new Vector3(x, y + 0.105, z), down, 0, 0.21);
  trace.layers.enableAll();
  const hit = trace.intersectObjects(structures, true)[0];
  assert.ok(hit, "No floor at " + [...pacFrame.local(x, z), y]);
  return hit;
}
function route(level, ...path) {
  walkBothWays(
    walls,
    path.map(([u, v, h]) => [...point(u, v), h]),
    level,
    doors,
  );
}

test("PAC door openings pass through the packed interior and shell at knee, eye and head heights", () => {
  assert.equal(poolDoors.length, 13);
  for (const d of poolDoors) {
    const normal = new Vector3(Math.sin(d.angle), 0, Math.cos(d.angle));
    for (const lateral of [-0.302, 0, 0.302]) {
      for (const h of [0.202, 1.47, 1.961]) {
        const q = new Vector3(
          d.x + lateral * normal.z,
          d.y + h,
          d.z - lateral * normal.x,
        );
        for (const sign of [-1, 1]) {
          const ray = new Raycaster(
            q.clone().addScaledVector(normal, -sign * 0.53),
            normal.clone().multiplyScalar(sign),
            0,
            1.06,
          );
          ray.layers.enableAll();
          const hit = cast(structures, ray);
          assert.ok(
            !hit,
            d.portal +
              " blocked by " +
              hit?.object.material.name +
              " at " +
              hit?.point.toArray(),
          );
        }
      }
    }
    assert.ok(Math.abs(floorAt(d.x, d.z, d.y).point.y - d.y) < 0.008, d.portal);
    assert.ok(
      walls.blocked(d, 0.31),
      "Manual door should begin closed at " + d.portal,
    );
  }
});

test("The pool has separate approaches from 1804 and the east return, plus a clear circuit to 2834", () => {
  route(
    deck,
    [19.46, -21.56],
    [13.8215, -21.59],
    [13.8215, -24.98],
    [13.57, -33.24],
    [13.744, -37.11],
    [13.744, -39.6],
    [13.48, -42.7],
    [0.2, -42.48],
    [-11.12, -42.72],
    [-11.17, -59.69],
    [-9.566, -60.984],
    [1.32, -61.14],
    [1.32, -73.446],
    [15.86, -73.44],
    [15.819, -63.64],
    [15.27, -62.61],
    [15.13, -55.94],
    [15.13, -43.73],
    [16.69, -42.11],
    [16.694, -39.478],
    [19.054, -39.478],
    [19.054, -41.17],
    [19.054, -46.883, studios],
  );
  route(deck, [19.482, -36.723], [16.8485, -36.723], [16.8485, -41.7, deck]);
  const [x, z] = point(14.551, -36.723);
  assert.ok(walls.blocked({ x, y: deck, z }, 0.31));
});

test("Six 25-yard lanes meet the deep tank, with a continuous low edge at the dogleg", () => {
  const water = [];
  pool.traverse((o) => {
    if (o.material?.name === "PAC · lane water") water.push(o);
  });
  assert.equal(water.length, 1);
  assert.equal(water[0].geometry.index.count, 12);
  const y = deck - 0.102;
  function surface(u, v, expected = true) {
    const [x, z] = point(u, v);
    const hit = new Raycaster(
      new Vector3(x, y + 0.23, z),
      down,
      0,
      0.4,
    ).intersectObject(water[0])[0];
    assert.equal(Boolean(hit), expected, "Water at " + [u, v]);
    if (hit) close(hit.point.y, y);
  }
  for (let i = 0; i < 6; i++) {
    const v = -46.17 - i * 2.448;
    for (const side of [-1, 1]) {
      surface(2.4695 + side * (22.86 / 2 - 0.007), v);
      surface(2.4695 + side * (22.86 / 2 + 0.007), v, false);
    }
  }
  surface(8.099, -67.44);
  surface(2.236, -66.445, false);
  for (const [u, v] of [
    [-9.26, -57.52],
    [14.199, -62.77],
    [6.63, -70.157],
    [2.786, -64.054],
    [-2.215, -59.933],
    [0.318, -44.643],
  ]) {
    const [x, z] = point(u, v);
    assert.ok(walls.blocked({ x, y: deck, z }, 0.31));
    assert.ok(!walls.blocked({ x, y: deck + 1.63, z }, 0.13));
  }
});

test("The spectator corridor reaches three stepped aisles and returns to either concourse", () => {
  for (const u of [-11.074, 2.895, 16.71]) {
    route(
      studios,
      [-16.734, -29.953],
      [-16.781, -35.01],
      [-16.781, -36.72],
      [-13.24, -36.72, gallery],
      [u, -36.72, gallery],
      [u, -39.59],
      [u, -36.72, gallery],
      [18.09, -36.72, gallery],
      [19.59, -36.72, studios],
    );
  }
});

test("Every aisle seat has a wooden slat, a clear approach and a distinct deck below it", () => {
  const ids = new Set();
  for (const u of [-11.074, 2.72, 3.07, 16.71]) {
    for (let i = 0; i < 4; i++) {
      const [x, z] = point(u, -37.591 - i * 0.67);
      const h = poolHeight(x, z, gallery);
      const seat = poolSeatNear(x, z, h);
      assert.ok(seat, [u, i].join("/"));
      ids.add(seat.id);
      close(floorAt(seat.x, seat.z, seat.y).point.y, seat.y);
      const [a, c, y] = seat.approach;
      assert.ok(!walls.blocked({ x: a, z: c, y }, 0.31));
      close(groundY(a, c, y), y);
      close(Math.cos(seat.angle - pacFrame.angle), -1);
      assert.equal(poolSeatNear(x, z, deck), undefined);
      close(groundY(x, z, deck), deck);
    }
  }
  assert.equal(ids.size, 16);
});

test("All five recessed doors lead into the correct games or exercise room", () => {
  for (const [u, x, room] of [
    [-7.237, -12.532, "PAC 2021 · Esports & Gaming Lounge"],
    [-5.816, -3.5, "PAC · Studio 3"],
    [4.5625, 0.3, "PAC · Studio 3"],
    [8.099, 14.06, "PAC · Studio 4"],
    [18.0605, 14.92, "PAC · Studio 4"],
  ]) {
    const aisle = u < -6 ? -24.377 : -25.037;
    route(
      studios,
      [19.55, -21.273],
      [u, -21.273],
      [u, aisle],
      [x, aisle],
      [x, -31.86, studios],
    );
    assert.equal(poolLocation(...point(x, -31.86), studios), room);
  }
});
