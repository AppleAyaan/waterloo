import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { nrbFrame } from "../src/nrb-frame.js";
import {
  nrbLevel,
  nrbLevels,
  nrbLocation,
  nrbDoors,
} from "../src/nrb-floor.js";
import { nrbGrade, nrbWest, nrbSouth } from "../src/nrb-grade.js";
import { groundY, Player } from "../src/motion.js";
const { world, doors, nrbLift } = await offlineWorld({
  withBuildings: ["NRB"],
});
const check = modelClearance(world, ["NRB"]);
const { point, local } = nrbFrame;
const [A, B] = nrbLevels;
const at = (u, v) => groundY(...point(u, v));
function route(name, path) {
  test("NRB · " + name, () => {
    const points = path.map(([u, v, h]) => [...point(u, v), h]);
    walkBothWays(world.walls, points, points[0][2], doors);
    check(points, (x, z, h) => nrbLevel(x, z, h) !== undefined);
  });
}
route("West entrance up to bridge and music room", [
  [2.724, 5.21, at(2.724, 5.21)],
  [2.724, 0, A],
  [2.714, -6.088, 1.095],
  [0.931, -6.088, 1.095],
  [0.931, 0.013, B],
  [16.047, 0, B],
  [16.047, -3.91, B],
]);
route("Two entrances across the lobby", [
  [40.55, 8.39, at(40.55, 8.39)],
  [49.926, 8.39, A],
  [49.926, -9.317, at(49.926, -9.317)],
]);
route("Media room to grand stair and study floor", [
  [15.429, -0.742, A],
  [20.354, -0.742, A],
  [26.818, 0.73, A],
  [33.276, 1.251, A],
  [40.215, 1.251, 1.095],
  [47.632, 1.251, B],
  [48.759, -0.225, B],
  [21.637, -0.39, B],
]);
route("Upper lobby to east bridge vestibule", [
  [59.23, -3.191, B],
  [59.23, -0.041, B],
  [94.688, -0.041, B],
  [94.688, 4.792, B],
  [100.331, 4.792, B],
]);
route("Elevator lobby to east entrance", [
  [59.23, -3.196, A],
  [59.23, 0.016, A],
  [100.69, 0.016, A],
  [100.69, -3.21, at(100.69, -3.21)],
]);
route("Upper amenity room and laundry", [
  [51.475, 0.134, B],
  [51.475, 5.521, B],
  [59.259, 5.521, B],
  [59.259, 6.904, B],
  [59.348, 5.521, B],
  [60.941, 5.521, B],
  [60.941, 7.971, B],
]);
route("Upper meeting space", [
  [77.64, 0.016, B],
  [77.64, 4.267, B],
  [82.017, 4.267, B],
  [82.071, 7.186, B],
]);
test("NRB · Elevator 3 follows the rotated door and is reachable on both levels", () => {
  const p = new Player();
  p.place(...point(58.971, -3.184), 0, A);
  for (const level of [B, A]) {
    assert.ok(nrbLift.at(p));
    const noop = () => {};
    nrbLift.call(
      p,
      noop,
      (name, callback) => {
        if (name !== "Cancel") callback();
      },
      noop,
      noop,
    );
    assert.ok(nrbLift.moving);
    for (let i = 0; i < 1800 && nrbLift.moving; i++) nrbLift.advance(p, 1 / 90);
    assert.ok(!nrbLift.moving);
    assert.ok(Math.abs(p.y - level) < 0.001);
    assert.equal(groundY(p.x, p.z, p.y), level);
    const [x, z] = local(p.x, p.z);
    assert.ok(Math.hypot(x - 58.971, z + 3.184) < 0.001);
    assert.ok(!world.walls.resolve({ ...p }, 0.31));
  }
});
test("NRB · Lot A elevations tie to the parking drive and the bridge", () => {
  for (const [u, v, y] of [
    ...nrbWest.map(([u, y]) => [u, 97.5, y]),
    ...nrbSouth.map(([v, y]) => [245, v, y]),
  ])
    assert.ok(
      Math.abs(nrbGrade(...point(v - 97.5, 288.25 - u)) - y) < 0.001,
      String([u, v, y]),
    );
  assert.equal(nrbLocation(...point(3, 0.15), B), "NRB 2814 · CPH link");
  assert.equal(nrbDoors.filter((d) => !d.internal).length, 4);
});
