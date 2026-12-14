import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { groundY, Player } from "../src/motion.js";
import {
  ec2Frame,
  ec2Levels,
  ec2Level,
  ec2Location,
  ec2Doors,
  ec2SeatNear,
} from "../src/ec2-floor.js";
import { aisleSeats, liftDoors } from "../src/ec2-plan.js";
import { byId, arrival } from "../src/places.js";

const { world, doors, ec2Lift, ec2EastLift } = await offlineWorld({
  withBuildings: ["EC2"],
});
const { walls } = world;
const clearance = modelClearance(world, ["EC2"]);
const [G, L, U, T] = ec2Levels;
// Normalized plan stations for the two narrow switchbacks.
const point = (u, v, h) => [
  ...ec2Frame.point((u - 1211.88) * 0.04291584, (v - 649.777) * 0.04291584),
  h,
];
function route(name, path) {
  test("EC2 · " + name, () => {
    walkBothWays(walls, path, path[0][2], doors);
    clearance(path, (x, z, h) => ec2Level(x, z, h) !== undefined);
  });
}
const start = arrival(byId.EC2);
const lobby = [...byId.EC2.walkIn, G];
route("Terminal approach, front stairs and both glass doors", [
  [start.x, start.z, groundY(start.x, start.z)],
  lobby,
]);
route("North walk and curved ramp", [
  [379.645, -283, groundY(379.645, -283)],
  [379.63, -281.41],
  [379.48, -279.432],
  [380.97, -279.091],
  [382.685, -278.31],
  [384.431, -277.305],
  [386.013, -275.756, G],
  lobby,
]);
route("West loading ramp and the 1028 receiving doors", [
  [340.83, -251.785, groundY(340.83, -251.785)],
  [351.429, -251.785, G],
]);
route("South walk into the west stair lobby", [
  [352.31, -236.773, groundY(352.31, -236.773)],
  [352.32, -241.46, G],
  [354.142, -243.312, G],
  point(872.5, 1030, G),
  point(872.5, 980, G),
]);
route("Western stair and entrance beneath the projecting corner", [
  [346.733, -242.415, groundY(346.733, -242.415)],
  [352.268, -242.415, G],
  [353.975, -243.164, G],
]);
route("Atrium to Millennium through 1807", [
  lobby,
  point(1420, 342, G),
  point(1360, 401.98, G),
  point(1225, 401.98, G),
  point(1225, 421, G),
  point(1172, 421, G),
  point(1127, 451, G),
  point(1127, 612, G),
]);
for (let i = 0; i < 3; i++) {
  const from = ec2Levels[i],
    to = ec2Levels[i + 1],
    half = (from + to) / 2;
  route("Rotunda stair from level " + (i + 1), [
    point(1346.44, 402, from),
    point(1346.44, 470.97, from),
    point(1258.5, 470.97, half),
    point(1258.5, 438.35, half),
    point(1346.44, 438.35, to),
    point(1346.44, 402, to),
  ]);
  route("Southwest stair from level " + (i + 1), [
    ...(i
      ? [point(872.5, 1008.59, from), point(830.15, 1008.59, from)]
      : [point(830.34, 1048, from)]),
    point(830.34, 982.85, from),
    point(742.5, 982.85, half),
    point(742.5, 1012.62, half),
    point(830.34, 1012.62, to),
    point(873.45, 1008.59, to),
  ]);
}
for (const [i, lift] of [ec2Lift, ec2EastLift].entries()) {
  test(
    "EC2 · Lift " +
      (i ? "1803" : "1804") +
      " serves all four levels independently",
    () => {
      const p = new Player(),
        noop = () => {};
      const [x, z] = liftDoors[i];
      p.place(...ec2Frame.point(x + 0.585, z - 0.585), 0, G);
      for (const level of [T, U, L, G]) {
        assert.ok(lift.at(p));
        assert.ok(![ec2EastLift, ec2Lift][i].at(p));
        lift.call(
          p,
          noop,
          (label, press) => {
            if (label.startsWith(String(ec2Levels.indexOf(level) + 1))) press();
          },
          noop,
          noop,
        );
        assert.ok(lift.moving);
        for (let frame = 0; frame < 1800 && lift.moving; frame++)
          lift.advance(p, 1 / 90);
        assert.ok(!lift.moving);
        assert.equal(groundY(p.x, p.z, p.y), level);
        assert.ok(!walls.resolve({ ...p }, 0.31));
      }
    },
  );
}
test("EC2 · Reception, Millennium, fourth-floor offices", () => {
  assert.match(ec2Location(...point(1345, 263, G)), /1001/);
  assert.match(ec2Location(...point(1125, 515, G)), /1021.*Millennium/);
  assert.match(ec2Location(...point(1294, 195, T)), /4004/);
});

test("EC2 · Every hinged door clears the adjacent furniture and wall returns", () => {
  assert.ok(ec2Doors.length >= 130);
  for (const { x, z, y, angle } of ec2Doors) {
    const point = (d) => [x + Math.sin(angle) * d, z + Math.cos(angle) * d, y];
    const path = [point(-0.41), point(0.41)];
    walkBothWays(walls, path, y, doors);
    clearance(path);
  }
});

test("EC2 · Aisle seats can be reached from a clear spot in the same room", () => {
  assert.ok(aisleSeats.length >= 300);
  for (const [x, z, y, a, right] of aisleSeats) {
    const [sx, sz] = ec2Frame.point(x, z);
    const h = y - 0.474;
    const reachable = [0.62, 0.75, 0.89, 1.05, 1.159].some((across) =>
      [0, 0.18, -0.18, 0.39, -0.39].some((along) => {
        const d = across * (right ? 1 : -1);
        const [u, v] = ec2Frame.point(
          x + Math.cos(a) * d + Math.sin(a) * along,
          z - Math.sin(a) * d + Math.cos(a) * along,
        );
        const seat = ec2SeatNear(u, v, h);
        return (
          seat &&
          Math.hypot(seat.x - sx, seat.z - sz) < 0.015 &&
          !walls.resolve({ x: u, z: v, y: h }, 0.31)
        );
      }),
    );
    assert.ok(reachable, "No approach to seat at " + [sx, h, sz]);
  }
});
