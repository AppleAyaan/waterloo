import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  lectureLevels,
  lectureDoors,
  lectureLocation,
  lectureSeatNear,
} from "../src/lecture-floor.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";

const { world, doors, lectureLift } = await offlineWorld({
  withBuildings: ["AL", "HH", "ML"],
});
const check = modelClearance(world, ["AL", "HH"]);
const [low, main, upper] = lectureLevels;
const west = 0.801;
function route(name, points, inside) {
  test("AL · " + name, () => {
    walkBothWays(world.walls, points, points[0][2], doors);
    check(points, inside);
  });
}
route(
  "Across both vestibules and the main concourse",
  [
    [51.937, 271.927, 1.639],
    [51.937, 309.25, 1.62],
  ],
  (x, z) => z >= 273.187 && z <= 307.914,
);
route(
  "West doors and five steps to the tuck shop",
  [
    [32.199, 289.636, 0.772],
    [36.627, 289.636, west],
    [40.003, 290.552, west],
    [54.19, 290.576, main],
    [54.19, 291.951, main],
  ],
  (x) => x >= 33.21,
);
route("116 upper and lower doors through the central aisle", [
  [53.055, 282.137, main],
  [70.773, 282.14, low],
  [71.164, 287.542, low],
  [71.164, 293.878, low],
]);
route("113 upper and lower doors through the central aisle", [
  [53.03, 299.037, main],
  [57.127, 299.037, main],
  [57.127, 302.235, main],
  [70.847, 302.235, low],
  [71.164, 297.104, low],
  [71.164, 293.875, low],
]);
route(
  "ML landing, 001 and the Arts tunnel to HH",
  [
    [2.811, 290.558, -2.769],
    [48.93, 290.558, low],
    [48.93, 319.703, low],
  ],
  (x) => x >= 28,
);
route("Stage access to all four rooms", [
  [42.313, 275.492, low],
  [48.919, 275.492, low],
  [48.919, 293.897, low],
  [71.127, 293.897, low],
]);
route("105 and 124 from the west foyer", [
  [37.041, 282.956, west],
  [37.041, 298.111, west],
]);
route("105 accessible lower entrance", [
  [48.911, 305.609, low],
  [42.212, 305.609, low],
]);
route("B1 to west foyer, then the upper gallery", [
  [48.35, 287.18, low],
  [40.606, 287.18, west],
  [40.606, 288.405, west],
  [48.126, 288.405, upper],
  [48.126, 292.879, upper],
]);
for (const [id, z] of [
  ["208", 284.226],
  ["209", 289.815],
  ["210", 291.286],
  ["211", 296.875],
]) {
  route(id + " teaching room", [
    [39.742, z, upper],
    [38.03, z, upper],
  ]);
}
test("AL · Lift serves all three sheets and aisle seating returns to the same height", () => {
  for (const y of lectureLevels)
    assert.ok(lectureLift.at({ x: 45.971, z: 292.792, y }));
  assert.equal(lectureDoors.filter((d) => !d.internal).length, 6);
  assert.equal(
    lectureLocation(54.351, 291.417, main),
    "AL 120 · ASU Tuck Shop",
  );
  const h = groundY(63.769, 282.14, 0.091);
  assert.ok(h > low && h < main);
  const seat = lectureSeatNear(63.769, 282.14, h);
  assert.ok(seat?.id.startsWith("AL/116/"));
  assert.equal(seat.approach[2], h);
});
