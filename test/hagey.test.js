import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { hageyLevels, hageyDoors, hageyLocation } from "../src/hagey-floor.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
const { world, doors, hageyLift } = await offlineWorld({
  withBuildings: ["HH", "TC", "EV1"],
});
const check = modelClearance(world, ["HH", "TC", "EV1"]);
const [a, b, c] = hageyLevels;
function route(name, points, inside) {
  test("HH · " + name, () => {
    walkBothWays(world.walls, points, points[0][2], doors);
    check(points, inside);
  });
}
route("Theatre entrance and orchestra", [
  [13.56, 430.87, 2.067],
  [13.56, 425.069, a],
  [14.593, 420.101, a],
  [15.372, 416.829, a],
  [24.587, 416.829, a],
]);
route("South stage approach through the three theatre pairs", [
  [11.313, 430.87, 2.067],
  [11.313, 425.98, a],
  [15.83, 425.98, a],
  [15.83, 430.87, 2.067],
]);
route("TC lower passage into the Accounting wing", [
  [103.834, 320.78, -2.198],
  [103.834, 322.655, -2.198],
  [49.096, 322.655, -1.711],
  [49.096, 336.972, -1.711],
  [49.096, 352.428, -1.711],
]);
route(
  "EV1 stair landing to the Humanities core",
  [
    [5.21, 342.479, -0.7615],
    [5.168, 344.227],
    [5.16, 348.348, -2.769],
    [5.143, 354.352, -1.711],
    [5.16, 364.779, -1.711],
    [7.678, 364.779, -1.711],
    [7.678, 369.52, 0.212],
    [9.49, 369.52, 0.212],
    [9.49, 364.779, a],
  ],
  (x, z) => z >= 343.02,
);
route(
  "Accounting 1101 and 1108 from the north doors",
  [
    [49.235, 325.543, 2.012],
    [49.235, 330.435, a],
    [56.599, 330.435, a],
    [56.599, 332.563, a],
  ],
  (x, z) => z >= 326.45,
);
route("West case rooms and side gallery", [
  [44.992, 335.835, a],
  [48.911, 335.835, a],
  [48.911, 340.979, a],
  [45.089, 340.979, a],
]);
route("South accounting classrooms 1102 and 1104", [
  [61.795, 356.523, a],
  [61.795, 352.743, a],
  [66.184, 352.743, a],
  [66.184, 356.642, a],
]);
route("Hub and main communicating stair", [
  [15.884, 354.139, a],
  [15.884, 362.242, a],
  [19.857, 362.242, a],
  [19.857, 374.76, b],
  [22.059, 374.753, b],
  [22.059, 382.16, b],
  [24.159, 382.16, b],
  [24.159, 371.06, c],
]);
route("Accounting stair up to the third floor", [
  [52.475, 327.198, a],
  [56.17, 327.177, 4.058],
  [56.17, 325.757, 4.058],
  [52.467, 325.757, b],
  [52.467, 327.177, b],
  [56.17, 327.177, 7.904],
  [56.17, 325.757, 7.904],
  [52.467, 325.757, c],
]);
test("HH · stage and Hub lift", () => {
  assert.equal(groundY(37.41, 417.4, a), 1.655);
  for (const y of hageyLevels)
    assert.ok(hageyLift.at({ x: 19.39, y, z: 382.298 }));
  assert.equal(hageyLocation(57.91, 365.262, a), "HH 1104");
  assert.equal(hageyLocation(25.413, 415.9, a), "Humanities Theatre");
  assert.ok(hageyDoors.filter((d) => !d.internal).length >= 13);
});
