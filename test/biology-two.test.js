import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { biologyFloors } from "../src/science-levels.js";
import { biologyWells, studyBays } from "../src/biology-two-floor.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({
  withBuildings: ["B2", "B1", "STC", "QNC"],
});
const [g, m, h] = biologyFloors;
function trip(route, y = g) {
  walkBothWays(world.walls, route, y, doors);
}
world.group.updateMatrixWorld(true);
const pieces = [];
world.group.getObjectByName("B2").traverse((o) => {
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
  const hit = cast(x, y + 0.356, z, 0, -1, 0, 0.46);
  assert.ok(
    hit && Math.abs(hit.point.y - y) < 0.106,
    "no tread or floor at " + [x, z, y],
  );
  const ceiling = cast(x, y + 0.373, z, 0, 1, 0, 1.621);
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
test("Ring Road vestibule to STC and the Math-facing entrance", () => {
  trip([
    [-30, 27.372],
    [-20.7, 27.372],
    [38, 27.372],
    [38.082, 44.36],
  ]);
  trip([
    [41.657, 15.6],
    [41.657, 19.138],
    [38.075, 19.138],
    [38.075, 26.06],
  ]);
  trip([
    [38.077, 38.223],
    [34.915, 38.172],
    [34.99, 41.46],
  ]);
});
test("Both upper galleries link the west stairs to Biology 1", () => {
  for (const y of [m, h]) {
    trip(
      [
        [-24.37, 27.372],
        [37.7, 27.372],
        [37.7, 38.5],
        [46.83, 38.5],
      ],
      y,
    );
  }
  trip(
    [
      [38.142, 5.63],
      [37.912, 19.124],
      [37.68, 27.374],
      [37.69, 38.62],
      [38.082, 41.43],
    ],
    m,
  );
});
for (const [i, w] of biologyWells.entries()) {
  for (const [j, s] of w.flights.entries()) {
    const y = biologyFloors[j],
      top = biologyFloors[j + 1];
    test("Two flights from B2 " + w.names[j] + " to " + w.names[j + 1], () => {
      const leg = (w.turn + w.back) / 2;
      let a, b, lo, hi;
      if (i === 0) {
        a = [
          [-20.6, 27.372],
          [[-23.792, -23.538][j], 27.372],
        ];
        b = [
          [[-23.538, -23.575][j], 29.971],
          [[-23.538, -23.575][j], 27.372],
          [-20.6, 27.372],
        ];
        lo = hi = 29.971;
      } else {
        lo = j ? 36.286 : 38.15;
        hi = 36.286;
        a = [
          [37.925, 32],
          [37.925, lo],
        ];
        b = [
          [37.925, hi],
          [37.925, 32],
        ];
      }
      trip(
        [
          ...a,
          [w.upX, lo],
          [w.upX, leg, s.landing],
          [w.downX, leg, s.landing],
          [w.downX, hi, top],
          ...b,
        ],
        y,
      );
    });
    test("Visible landings, treads and clearance at " + w.names[j], () => {
      for (const f of [s.up, s.down])
        for (let k = 0; k < 11; k++) {
          const u = ((k + 0.5) * f.run) / 11;
          const [x, z] = f.at(u, 0);
          support(x, z, f.surface(u));
        }
      support((w.left + w.right) / 2, (w.turn + w.back) / 2, s.landing);
    });
  }
}
test("Study tables and both sides of the QNC bridge keep a clear path", () => {
  for (const z of studyBays) support(37.66, z, m);
  for (const y of [g, m, h]) {
    for (let x = -24.9; x < 36; x += 1.447) support(x, 27.372, y);
    for (let z = y === h ? 21.94 : 18.51; z < 39.8; z += 1.117)
      support(37.676, z, y);
  }
  for (let z = 8.405; z < 17.39; z += 0.427) support(38.062, z, m);
});
test("Both of 350's single leaves reach all eight whiteboard pods", () => {
  trip(
    [
      [-23.511, 27.372],
      [-23.511, 24.723],
      [-22.169, 24.723],
      [-22.169, 15.356],
      [-18.8, 15.356],
      [-18.8, 24.735],
      [-16.899, 24.735],
      [-16.899, 27.372],
    ],
    h,
  );
  trip(
    [
      [-23.511, 24.671],
      [-23.511, 21.508],
      [-15.603, 21.508],
      [-15.603, 18.351],
      [-25.472, 18.351],
      [-25.472, 21.508],
      [-23.511, 21.508],
    ],
    h,
  );
  for (const x of [-22.169, -18.8])
    for (let z = 15.52; z < 25.05; z += 0.867) support(x, z, h);
  for (const x of [-23.511, -16.899])
    for (let z = 24.731; z < 27.095; z += 0.42) support(x, z, h);
  for (const x of [-23.534, -21.194, -16.215]) {
    const hit = cast(x, h + 1.676, 16.145, 0, 0, -1, 3.659);
    assert.equal(hit?.object.userData.surface, "Science vision");
  }
});
