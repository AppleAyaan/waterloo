import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { davisLocation, davisSurface } from "../src/davis-floor.js";
import { davisSeatNear } from "../src/davis-seats.js";
import { meetingDoors, meetingSeats } from "../src/davis-seminar-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["DC"] });
const cast = indexRoutes(world.group);
const room = world.group.getObjectByName("DC 1568");
const groups = ["DC", "DC 01"].map((name) => world.group.getObjectByName(name));
const floor = 0.046;
const front = [
  [196.51, -47.183],
  [194.079, -47.183],
  [192.414, -47.183],
  [190.306, -47.183],
  [189.471, -47.111],
  [189.444, -45.458],
];
test("The library doorway, west carrels and 1826B lead to DC 1568", () => {
  const approach = [
    [218.408, -107.484],
    [218.408, -101.978],
    [218.465, -97.212],
    [214.539, -93.213],
    [203.412, -95.415],
    [199.292, -95.415],
    [196.512, -95.425],
    [196.536, -79.244],
    [196.528, -60.198],
  ];
  walkBothWays(world.walls, [...approach, ...front], floor, doors);
  assert.match(davisLocation(...front.at(-1), floor), /1568/);
  assert.doesNotMatch(davisLocation(...front.at(-1), 4.23), /1568/);
  assert.equal(davisSurface(...front.at(-1), floor), floor);
});
test("Both sides of the long table have a walking route between the board and the back", () => {
  walkBothWays(
    world.walls,
    [
      ...front,
      [189.436, -39.507],
      [189.136, -39.267],
      [188.691, -38.948],
      [187.84, -37.644],
      [186.595, -38.066],
      [186.65, -45.994],
    ],
    floor,
    doors,
  );
});
test("The second door enters via 1826C without crossing the cupboard or washrooms", () => {
  walkBothWays(
    world.walls,
    [
      [196.539, -39.645],
      [194.079, -39.645],
      [191.142, -39.634],
      [189.663, -39.611],
      [189.075, -39.243],
      [188.691, -38.948],
      [187.81, -37.974],
      [186.653, -38.072],
      [186.614, -45.926],
    ],
    floor,
    doors,
  );
  assert.match(davisLocation(191.142, -39.634, floor), /1826C/);
  assert.match(davisLocation(186.614, -45.926, floor), /1568/);
});
test("The inner pair stops in the 1568D recess in front of the stair enclosure", () => {
  walkBothWays(
    world.walls,
    [
      [187.913, -37.478],
      [189.418, -37.478],
      [189.872, -37.478],
    ],
    floor,
    doors,
  );
  assert.match(davisLocation(189.872, -37.478, floor), /1568D/);
  assert.equal(
    world.walls.blocked({ x: 190.187, y: floor, z: -37.478 }, 0.311),
    true,
  );
});
for (const [i, d] of meetingDoors.entries())
  test(
    "DC 1568 · opening " +
      (i + 1) +
      " clears the packed shell and library furniture",
    () => {
      for (const y of [0.158, 1.317, 2.011]) {
        for (const u of [-0.302, 0, 0.302]) {
          for (const sign of [-1, 1]) {
            const ray = new Raycaster(
              new Vector3(d.x - sign * 0.59, y, d.z + u),
              new Vector3(sign, 0, 0),
              0,
              1.18,
            );
            const hit = cast(groups, ray);
            assert.ok(
              !hit,
              d.name + " obstructed at " + hit?.point.toArray().join(","),
            );
          }
        }
      }
    },
  );
test("Each striped task chair has a pan and each aisle chair has a clear standing position", () => {
  assert.equal(meetingSeats.length, 30);
  assert.equal(meetingSeats.filter((s) => s.approach).length, 14);
  for (const s of meetingSeats) {
    const ray = new Raycaster(
      new Vector3(s.x, s.y + 0.093, s.z),
      new Vector3(0, -1, 0),
      0.001,
      0.193,
    );
    const hit = cast([room], ray);
    assert.ok(hit && Math.abs(hit.point.y - s.y) < 0.027, s.id + " seat");
    if (!s.approach) continue;
    const [x, z, y] = s.approach;
    assert.equal(world.walls.blocked({ x, z, y }, 0.311), false);
    assert.equal(davisSeatNear(x, z, y)?.id, s.id);
    assert.equal(davisSeatNear(x, z, 4.23), undefined);
  }
});
test("Projector sightline stays below the ceiling services and above desks", () => {
  const a = new Vector3(186.232, 3.193, -43.384),
    b = new Vector3(186.896, 1.895, -47.594),
    dir = b.clone().sub(a);
  const hit = cast(
    groups,
    new Raycaster(a, dir.clone().normalize(), 0, dir.length()),
  );
  assert.ok(!hit, "projection obstructed at " + hit?.point.toArray().join(","));
});
