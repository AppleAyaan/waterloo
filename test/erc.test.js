import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { groundY, Player } from "../src/motion.js";
import {
  ercLevel,
  ercLevels,
  ercLocation,
  ercDoors,
  ercSeatNear,
} from "../src/erc-floor.js";
import { aisleSeats } from "../src/erc-plan.js";

const { world, doors, ercLift, elevators } = await offlineWorld({
  withBuildings: ["ERC"],
});
const { walls } = world;
const clearance = modelClearance(world, ["ERC"]);
const [G, L, U] = ercLevels;
function route(name, path) {
  test("ERC · " + name, () => {
    walkBothWays(walls, path, path[0][2], doors);
    clearance(path, (x, z, h) => ercLevel(x, z, h) !== undefined);
  });
}
route("Lot L, both vestibules, south approach", [
  [88.26, -300, 0],
  [88.26, -291, G],
  [88.26, -262, G],
  [88.26, -254.07, 0],
]);
route("East service door to 1011 and north aisle", [
  [125.2, -274.72, 0],
  [109.71, -274.72, G],
  [109.71, -280.53, G],
  [104.4, -280.53, G],
  [104.4, -283.49, G],
  [89.3, -283.49, G],
]);
for (const [i, from, to] of [
  [1, G, L],
  [2, L, U],
]) {
  const half = (from + to) / 2;
  route("West return stair from level " + i, [
    [88.26, -262.61, from],
    [85.26, -262.61, from],
    [85.26, -260.44, from],
    [80.32, -260.44, half],
    [80.32, -262.494, half],
    [85.18, -262.494, to],
    [88.26, -262.61, to],
  ]);
  route("East return stair from level " + i, [
    ...(i === 1
      ? [
          [126.73, -283.3, 0],
          [123.19, -283.3, G],
        ]
      : [[123.22, -283.3, from]]),
    [123.14, -288.37, from],
    [123.14, -293.13, half],
    [121.175, -293.13, half],
    [121.175, -288.48, to],
    [123.216, -288.48, to],
    [123.216, -283.27, to],
  ]);
}
route("Second floor, 2001 to 2006 via the west hall", [
  [91.63, -270.69, L],
  [89.32, -270.69, L],
  [89.32, -278.17, L],
  [91.63, -278.17, L],
]);
route("Upper stairs, solar lab and fuel cell teaching lab", [
  [123.216, -283.38, U],
  [94.817, -283.38, U],
  [94.817, -286.24, U],
  [94.817, -283.38, U],
  [97.236, -283.38, U],
  [97.236, -280.66, U],
]);
route("Third floor south hall to 3023", [
  [114.62, -283.33, U],
  [114.62, -262.96, U],
  [108.78, -262.96, U],
  [108.78, -265.57, U],
]);
test("ERC · South lift stops at all three lobbies", () => {
  const p = new Player();
  const noop = () => {};
  p.place(86.718, -264.918, 0, G);
  for (const level of [U, L, G]) {
    assert.equal(elevators.at(p), ercLift);
    ercLift.call(
      p,
      noop,
      (label, press) => {
        if (label.startsWith(String(ercLevels.indexOf(level) + 1))) press();
      },
      noop,
      noop,
    );
    assert.equal(elevators.moving(), ercLift);
    for (let i = 0; i < 1800 && ercLift.moving; ++i) ercLift.advance(p, 1 / 90);
    assert.equal(elevators.moving(), undefined);
    assert.equal(groundY(p.x, p.z, p.y), level);
    assert.ok(!walls.resolve({ ...p }, 0.31));
  }
});
test("ERC · Three academic floors and six exterior doors", () => {
  assert.equal(ercDoors.filter((d) => !d.internal).length, 6);
  assert.match(ercLocation(100, -288, U), /3009.*Solar/);
  assert.match(ercLocation(108.78, -267, U), /3023.*Green Energy/);
  assert.match(ercLocation(97.26, -276, U), /3003.*Green Energy/);
  assert.match(ercLocation(96, -277, L), /2006/);
  assert.match(ercLocation(96, -270, L), /2001/);
});

route("South forecourt around the centre rail to M3", [
  [88.26, -262, G],
  [88.26, -254.93, 0],
  [86.49, -254.93, 0],
  [86.48, -246.45, 0],
  [85.99, -244.95, 0],
  [85.99, -240.4, 0.592],
]);
route("North loading access through 1012F", [
  [103.84, -297.74, 0],
  [103.84, -291.66, G],
]);
route("South service apron through 1904", [
  [99.15, -254.99, 0],
  [99.15, -261.08, G],
]);
test("ERC · All 110 door thresholds clear in both directions", () => {
  assert.equal(ercDoors.length, 110);
  for (const d of ercDoors) {
    const path = [-0.57, 0.57].map((t) => [
      d.x + t * Math.sin(d.angle),
      d.z + t * Math.cos(d.angle),
      d.y,
    ]);
    walkBothWays(walls, path, d.y, doors);
    clearance(path, (x, z, h) => ercLevel(x, z, h) !== undefined);
  }
});
test("ERC · Reachable aisle seats have unique interaction IDs", () => {
  const ids = new Set();
  assert.equal(aisleSeats.length, 33);
  for (const [x, z, y, angle, side] of aisleSeats) {
    const floor = ercLevel(x, z, y);
    const found = [0.672, 0.714, 0.772, 0.81, 0.89, 0.94, 0.998].some(
      (offset) => {
        const shift = (side ? 1 : -1) * offset;
        const sx = x + Math.cos(angle) * shift,
          sz = z - Math.sin(angle) * shift;
        const chair = ercSeatNear(sx, sz, floor);
        if (
          !chair ||
          Math.abs(chair.x - x) > 0.01 ||
          Math.abs(chair.z - z) > 0.01 ||
          walls.resolve({ x: sx, y: floor, z: sz }, 0.31)
        )
          return false;
        ids.add(chair.id);
        return true;
      },
    );
    assert.ok(found, `Aisle seat at ${x},${z}, floor ${floor}`);
  }
  assert.equal(ids.size, aisleSeats.length);
});

for (const [index, y] of ercLevels.entries()) {
  route("Central washroom lobby on level " + (index + 1), [
    [88.26, -262.55, y],
    [93.55, -262.42, y],
  ]);
  route("Washroom entrances on level " + (index + 1), [
    [88.26, -262.43, y],
    [91.269, -262.43, y],
    [91.269, -264.11, y],
    [91.269, -260.99, y],
  ]);
}
