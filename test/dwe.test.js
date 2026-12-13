import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { dweDoors, dweLocation, dweLevels } from "../src/dwe-floor.js";
import { rooms, aisleSeats, climbs } from "../src/dwe-plan.js";
import { Player, groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { checkChairs } from "./aisle-seats.js";

const { world, doors, wrightLift } = await offlineWorld({
  withBuildings: ["DWE", "RCH", "E2"],
});
const check = modelClearance(world, ["DWE", "RCH", "E2"]);
const [A, B, C] = dweLevels;
function route(path, inside) {
  walkBothWays(world.walls, path, path[0][2], doors);
  check(path, inside);
}

test("The Grad House walk leads through the three entrance leaves to 2527", () => {
  route([
    [188.931, 245.878, 1.5],
    [191.352, 245.878, B],
    [193.131, 245.878, B],
    [196.309, 245.361, B],
    [277.292, 245.361, B],
    [277.293, 249.001, B],
    [274.843, 249.001, B],
  ]);
});

test("RCH 02 continues beneath the high lawn through lecture room 1501", () => {
  route([
    [193.76, 214.1, -2.6],
    [193.76, 236.699, A],
    [199.001, 236.699, A],
    [199.001, 243.274, A],
    [213, 243.274, A],
    [213, 245.386, A],
    [227.175, 245.386, A],
  ]);
});

test("Both E2 landings connect to the DWE stair hall", () => {
  for (const h of [B, C])
    route([
      [266.555, 222.823, h],
      [266.555, 240.811, h],
      [267.093, 242.261, h],
      [267.093, 245.139, h],
      [277.392, 245.139, h],
      [277.392, 297.432, h],
    ]);
});
test("All four return stairs connect the three floors", () => {
  for (const [y, h] of [
    [A, B],
    [B, C],
  ]) {
    const m = (y + h) / 2;
    route([
      [193.39, 242.507, y],
      [193.39, 238.162, m],
      [195.12, 238.162, m],
      [195.12, 242.507, h],
    ]);
    route([
      [269.04, 243.106, y],
      [269.04, 238.783, m],
      [270.411, 238.783, m],
      [270.411, 243.106, h],
    ]);
    route([
      [278.314, 300.304, y],
      [282.503, 300.304, m],
      [282.503, 302.289, m],
      [278.314, 302.289, h],
    ]);
    route([
      [297.781, 247.919, y],
      [297.781, 252.229, m],
      [296.123, 252.229, m],
      [296.123, 247.919, h],
    ]);
  }
});
test("The west elevator opens on each floor", () => {
  const p = new Player();
  p.place(237.417, 245.951, 0, A);
  for (const level of [2, 1, 0]) {
    assert.ok(wrightLift.at(p));
    const buttons = [];
    wrightLift.call(
      p,
      () => {},
      (s, f) => buttons.push([s, f]),
      () => {},
      () => {},
    );
    buttons.find(([s]) => s.startsWith(String(level + 1) + " ·"))[1]();
    let i = 0;
    while (wrightLift.moving && ++i < 1300) wrightLift.advance(p, 1 / 90);
    assert.ok(!wrightLift.moving);
    assert.equal(groundY(p.x, p.z, p.y), dweLevels[level]);
    assert.ok(!world.walls.blocked(p, 0.31));
  }
});
test("Every aisle seat has a clear standing position", () => {
  checkChairs(world, "DWE", rooms, aisleSeats);
});
const teaching = new Set([
  "1501",
  "1502",
  "1515",
  "2402",
  "2527",
  "2529",
  "3516",
  "3517",
  "3518",
  "3519",
  "3522",
  "3522A",
]);
for (const d of dweDoors) {
  if (d.name.includes("CPH")) continue;
  test(d.name + " opens on both sides at " + d.x + "," + d.z, () => {
    const p = (s) => [
      d.x + Math.sin(d.angle) * s,
      d.z + Math.cos(d.angle) * s,
      d.y,
    ];
    route([p(0.547), p(-0.551)]);
    if (teaching.has(d.room)) assert.equal(dweLocation(...p(-0.409)), d.name);
  });
}

test("The nine lower entrances meet the surveyed slopes at the foot of their stairs", () => {
  for (const d of dweDoors.filter((d) => !d.internal && d.y === A)) {
    const point = (s) => [
      d.x + Math.sin(d.angle) * s,
      d.z + Math.cos(d.angle) * s,
    ];
    const [[x, y, z]] = climbs.find(
      ([[, y], [u, h, v]]) =>
        h === A && y < h && Math.hypot(d.x - u, d.z - v) < 1.5,
    );
    const toe = point(Math.hypot(x - d.x, z - d.z) + 0.256);
    assert.ok(Math.abs(groundY(...toe, A) - y) < 0.055, d.name);
    const path = [
      [...toe, groundY(...toe, A)],
      [...point(0.57), A],
      [...point(-0.603), A],
    ];
    walkBothWays(world.walls, path, path[0][2], doors);
  }
});
