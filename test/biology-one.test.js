import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { biologyFloors } from "../src/science-levels.js";
import { biologyOneWells, lecture271 } from "../src/biology-one-floor.js";
import { groundY } from "../src/motion.js";
import { byId, arrival } from "../src/places.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({
  withBuildings: ["B2", "B1", "STC"],
});
const [g, m, h] = biologyFloors;
function trip(route, y = g) {
  walkBothWays(world.walls, route, y, doors);
}
world.group.updateMatrixWorld(true);
const pieces = [];
world.group.getObjectByName("B1").traverse((o) => {
  if (o.isMesh) pieces.push(o);
});
function cast(x, y, z, dx, dy, dz, len) {
  const q = new Raycaster(
    new Vector3(x, y, z),
    new Vector3(dx, dy, dz),
    0,
    len,
  );
  q.layers.enableAll();
  return q.intersectObjects(pieces, false)[0];
}
function support(x, z, y) {
  const hit = cast(x, y + 0.361, z, 0, -1, 0, 0.474);
  assert.ok(
    hit && Math.abs(hit.point.y - y) < 0.108,
    "no tread or floor at " + [x, z, y] + " saw " + hit?.point.y,
  );
  const ceiling = cast(x, y + 0.361, z, 0, 1, 0, 1.639);
  assert.ok(
    !ceiling,
    "insufficient clearance at " +
      [x, z, y] +
      " " +
      ceiling?.object.userData.surface,
  );
  assert.ok(
    Math.abs(groundY(x, z, y) - y) < 0.002,
    "wrong ground height at " + [x, z, y],
  );
}
test("191 under the bridge to both Biology 2 corridors", () => {
  const north = arrival(byId.B1);
  trip([
    [71.887, 38.405],
    [59.879, 38.405],
    [38.08, 38.405],
    [38.08, 33.075],
  ]);
  trip([
    [68.574, 38.405],
    [59.879, 38.405],
    [59.879, 19.093],
    [41.657, 19.093],
    [north.x, north.z],
  ]);
});
for (const y of [g, m, h]) {
  test("B1 spine to southern stair at " + y, () => {
    trip(
      [
        [37.707, 38.405],
        [59.879, 38.405],
        [59.879, 82.156],
        [57.057, 82.156],
      ],
      y,
    );
    if (y > g)
      trip(
        [
          [71.958, 38.405],
          [59.879, 38.405],
          [59.879, 19.093],
          [66.047, 19.093],
        ],
        y,
      );
    if (y === m)
      trip(
        [
          [38.071, 19.093],
          [60.018, 19.093],
        ],
        y,
      );
  });
}
for (const [i, w] of biologyOneWells.entries()) {
  for (const [j, s] of w.flights.entries()) {
    const y = biologyFloors[j],
      top = biologyFloors[j + 1];
    test("Two flights from B1 " + w.names[j] + " to " + w.names[j + 1], () => {
      const leg = (w.turn + w.limit) / 2;
      const x = i === 0 ? 66.473 : 57.165,
        z = i === 0 ? 19.093 : 82.156;
      trip(
        [
          [59.879, z],
          [x, z],
          [x, w.first],
          [leg, w.first, s.landing],
          [leg, w.second, s.landing],
          [x, w.second, top],
          [x, z, top],
          [59.879, z, top],
        ],
        y,
      );
    });
  }
}
const { front, back, north, south, center } = lecture271;
for (const [aisle, z, entry] of [
  [north, 22.005, 19.093],
  [south, 35.483, 38.405],
]) {
  test("B1 271 from 188 to 270 via " + aisle, () => {
    trip([
      [59.879, entry],
      [59.879, z],
      [43.414, z],
      [43.414, aisle],
      [56.987, aisle, m],
      [56.987, entry, m],
      [59.879, entry, m],
    ]);
  });
}
test("B1 271 across both bowed ends of the room", () => {
  trip([
    [43.224, north],
    [43.224, south],
  ]);
  trip(
    [
      [56.997, north],
      [56.997, south],
    ],
    m,
  );
});
test("Science C&D 160 from the lobby and back", () => {
  trip([
    [59.95, 35.082],
    [66.384, 35.082],
    [68.079, 35.082],
  ]);
  support(66.728, 35.082, g);
});
test("Both flight cores have treads, landings and standing room", () => {
  for (const w of biologyOneWells)
    for (const s of w.flights) {
      for (const f of [s.up, s.down])
        for (let i = 0; i < 11; i++) {
          const u = (f.run * (i + 0.5)) / 11;
          const [x, z] = f.at(u, 0);
          support(x, z, f.surface(u));
        }
      support((w.turn + w.limit) / 2, (w.first + w.second) / 2, s.landing);
    }
});
test("The lower 271 aisles pass below the upper pair of vestibules", () => {
  for (const [aisle, entry, outer] of [
    [north, 22.005, 19.103],
    [south, 35.483, 38.424],
  ]) {
    for (let x = 42.927; x < 60; x += 0.515) support(x, entry, g);
    for (let i = 0; i < 24; i++) {
      const f = (i + 0.5) / 24;
      support(front + (back - front) * f, aisle, g + (m - g) * f);
    }
    for (let r = 0.08; r < 1; r += 0.143)
      support(56.958, aisle + (outer - aisle) * r, m);
  }
  for (const y of biologyFloors) {
    for (let x = 48.768; x < 71.289; x += 1.619) support(x, 38.405, y);
    for (let z = 19.143; z < 83.782; z += 1.581) support(59.875, z, y);
  }
});
