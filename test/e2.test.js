import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { e2Doors, e2Location, floors2 } from "../src/e2-floor.js";
import { arrival, byId } from "../src/places.js";
import { groundY } from "../src/motion.js";
import { rooms, aisleSeats } from "../src/e2-plan.js";
import { checkChairs } from "./aisle-seats.js";
import { modelClearance } from "./model-clearance.js";

const { world, doors } = await offlineWorld({
  withBuildings: ["E2", "RCH", "E3"],
});
const [low, middle, top, roof] = floors2;
const checkModel = modelClearance(world, ["E2", "RCH", "E3"]);
test("E2 end seats align with the chairs and return to the same aisle", () => {
  assert.ok(aisleSeats.length >= 420);
  checkChairs(world, "E2", rooms, aisleSeats);
});
function route(path) {
  walkBothWays(world.walls, path, path[0][2], doors);
  checkModel(
    path,
    (x, z, y) => e2Location(x, z, y) || z < 91.992 || (x < 203.2 && z > 164.98),
  );
}

test("Engineering 2 map arrival passes the pool, both entrance doors and the lobby", () => {
  const { x, z } = arrival(byId.E2);
  route([
    [x, z, groundY(x, z)],
    [264.348, 164.238, low],
    [264.412, 158.947, low],
    [265.946, 157.777, low],
    [266.832, 148.409, low],
    [266.832, 145.114, low],
  ]);
});
test("Walk through the E2 vestibule from one court to the other", () => {
  route([
    [252.144, 164.272, groundY(252.144, 164.272)],
    [264.185, 164.272, low],
    [274.732, 164.272, groundY(274.732, 164.272)],
  ]);
});
test("E2 to RCH below Physics walk with no transition", () => {
  route([
    [203.425, 145.155, low],
    [203.425, 153.419, -2.6],
    [203.345, 157.126, -2.6],
    [201.39, 161.694, -2.6],
    [201.28, 170.221, -2.6],
    [201.24, 172.52, -2.6],
  ]);
});
test("The Physics walk entrance is the first half landing", () => {
  route([
    [195.574, 153.001, groundY(195.574, 153.001)],
    [201.467, 153.001, -0.204],
    [201.473, 151.219, -0.204],
    [201.473, 145.099, low],
  ]);
});
test("Climb both west flights and head up through the upper Physics bridge", () => {
  route([
    [201.508, 145.199, low],
    [201.508, 151.107, -0.204],
    [199.769, 151.107, -0.204],
    [199.769, 145.143, middle],
    [201.503, 145.143, middle],
    [201.503, 151.103, 3.885],
    [199.762, 151.103, 3.885],
    [199.762, 145.165, top],
    [192.052, 145.165, 7.51],
  ]);
});
test("The long 1806 flight rises to the double return at 2415", () => {
  route([
    [262.424, 160.91, low],
    [262.424, 155.155, -0.668],
    [262.424, 147.714, middle],
    [264.074, 147.714, middle],
    [264.074, 153.412, 3.885],
    [262.412, 153.412, 3.885],
    [262.412, 147.243, top],
  ]);
});
test("The 2414 ramp runs through to the E3 workshop passage", () => {
  route([
    [259.755, 145.119, middle],
    [259.714, 116.758, middle],
    [259.566, 105.437],
    [259.721, 94.521, 1.148],
    [261.001, 93.692, 1.148],
    [261.001, 90.689, 1.148],
    [260.99, 76.845, 1.148],
  ]);
});
test("1833 joins the E3 landing above the Lever lab", () => {
  route([
    [259.727, 145.119, low],
    [259.624, 109.428, low],
    [256.908, 109.428, low],
    [256.908, 94.157, 1.148],
    [260.975, 94.157, 1.148],
    [260.975, 90.335, 1.148],
  ]);
});
test("Engineering court through the Civil passage to DWE walk", () => {
  route([
    [264.475, 164.267, low],
    [267.269, 164.267, low],
    [267.271, 167.716, low],
    [267.892, 169.361, low],
    [267.919, 220.757, low],
    [267.307, 224.453, low],
    [267.307, 225.863, groundY(267.307, 225.863, low)],
  ]);
});
for (const y of [middle, top])
  test(
    "Offices on E2 " +
      (y === top ? 3 : 2) +
      " continue round the central jog and out over Douglas Wright court",
    () => {
      route([
        [266.663, 145.151, y],
        [266.663, 151.951, y],
        [265.653, 153.168, y],
        [265.697, 195.196, y],
        [263.529, 195.196, y],
        [263.578, 219.982, y],
        [266.273, 220.017, y],
        [266.279, 233.17, y],
      ]);
    },
  );
for (const [l, r] of [
  [257.838, 261.86],
  [274.301, 278.126],
])
  test("Stairs to 4403 at x " + l, () => {
    const x = r + 0.616;
    route([
      [x, 145.101, top],
      [x, 143.082, top],
      [l + 0.639, 143.082, 7.595],
      [l + 0.639, 141.79, 7.595],
      [x, 141.79, roof],
      [x, 145.123, roof],
    ]);
  });
for (const d of e2Doors) {
  if (!d.room) continue;
  test(
    "E2 " +
      d.room +
      " opens from the passage and allows return at " +
      d.x +
      ", " +
      d.z,
    () => {
      const at = (q) => [
        d.x + Math.sin(d.angle) * q,
        d.z + Math.cos(d.angle) * q,
        d.y,
      ];
      route([at(1.031), at(-1.071)]);
      const [x, z, h] = at(-0.485);
      assert.ok(
        e2Location(x, z, h)?.startsWith("E2 " + d.room),
        e2Location(x, z, h),
      );
    },
  );
}

test("From Lever through the 1776 office suite to the WEEF junction", () => {
  route([
    [267.031, 112.968, low],
    [267.031, 135.726, low],
    [266.365, 138.941, low],
    [285.912, 138.967, low],
    [286.833, 139.919, low],
    [289.254, 139.933, low],
    [289.246, 131.407, low],
    [292.202, 131.519, low],
    [292.202, 127.932, low],
  ]);
});
test("South stair links the Civil wing and both bridge levels", () => {
  route([
    [267.448, 221.954, low],
    [261.242, 221.954, 0.175],
    [261.242, 223.541, 0.175],
    [266.214, 223.541, middle],
    [266.159, 221.915, middle],
    [261.247, 221.915, 3.885],
    [261.247, 223.539, 3.885],
    [266.331, 223.539, top],
  ]);
});
