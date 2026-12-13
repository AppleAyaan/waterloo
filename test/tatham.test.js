import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { tcDoors, tcLocation, tcLevels } from "../src/tatham-floor.js";
import { rooms, aisleSeats } from "../src/tatham-plan.js";
import { Player, groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { checkChairs } from "./aisle-seats.js";

const { world, doors, tathamLift } = await offlineWorld({
  withBuildings: ["TC"],
});
const check = modelClearance(world, ["TC"]);
const [B, A, C, T] = tcLevels;
function route(path, inside) {
  walkBothWays(world.walls, path, path[0][2], doors);
  check(path, inside);
}

test("TC seats return the student to an unobstructed aisle on their own floor", () => {
  assert.ok(aisleSeats.length > 300);
  checkChairs(world, "TC", rooms, aisleSeats);
});

test("TC elevator telescopes clear of the north threshold on all four floors", () => {
  const p = new Player();
  p.place(99.382, 316.841, 0, A);
  assert.ok(!tathamLift.at({ ...p, board: true }));
  for (const to of [0, 3, 1, 2, 0, 1]) {
    assert.ok(tathamLift.at(p));
    const stops = [];
    tathamLift.call(
      p,
      () => {},
      (s, f) => stops.push([s, f]),
      () => {},
      () => {},
    );
    assert.equal(stops.length, 4);
    const [label, go] = stops.find(([s]) => s.startsWith((to || "B1") + " ·"));
    go();
    assert.equal(tathamLift.destination, label);
    let frames = 0,
      moving = 0;
    while (tathamLift.moving && ++frames < 1500) {
      const y = p.y;
      tathamLift.advance(p, 1 / 90);
      if (Math.abs(p.y - y) > 0.0001) {
        moving++;
        assert.equal(tathamLift.camera.door, 0);
        assert.ok(Math.abs(p.x - 99.598) < 0.001);
        assert.ok(Math.abs(p.z - 318.868) < 0.001);
      }
      if (Math.abs(p.z - 317.797) < 0.31)
        assert.ok(tathamLift.camera.door > 0.997);
    }
    assert.ok(!tathamLift.moving && moving > 95);
    assert.equal(groundY(p.x, p.z, p.y), tcLevels[to]);
    assert.ok(!world.walls.blocked(p, 0.31));
    assert.equal(p.state, "idle");
  }
});

test("Both vestibules lead to the CEE Hub and Visitors Centre", () => {
  route([
    [110.48, 313.435, 1.556],
    [101.578, 313.435, A],
    [101.446, 301.19, A],
    [97.571, 301.191, A],
  ]);
  route([
    [91.27, 293.35, 1.563],
    [91.27, 299.67, A],
    [97.16, 299.696, A],
    [97.161, 300.703, A],
  ]);
  route([
    [97.161, 300.703, A],
    [97.136, 287.571, A],
    [101.876, 287.644, A],
    [101.885, 282.878, A],
  ]);
});
test("The communicating stairs rise from the Arts tunnel to the top interview corridor", () => {
  route([
    [103.96, 319.691, B],
    [103.96, 301.635, A],
    [103.96, 287.993, C],
    [103.96, 274.624, T],
    [101.6, 274.624, T],
    [101.6, 316.8, T],
  ]);
});
test("All three protected stairwells turn at their actual half landings", () => {
  for (let i = 0; i < tcLevels.length - 1; i++) {
    const y = tcLevels[i],
      h = tcLevels[i + 1],
      mid = (y + h) / 2;
    route([
      [97.547, 258.935, y],
      [93.581, 258.935, mid],
      [93.581, 257.694, mid],
      [97.548, 257.694, h],
    ]);
    route([
      [93.514, 319.822, y],
      [97.356, 319.822, mid],
      [97.356, 318.601, mid],
      [93.548, 318.601, h],
    ]);
    if (i > 0)
      route([
        [93.675, 339.077, y],
        [93.675, 335.212, mid],
        [94.886, 335.212, mid],
        [94.886, 339.078, h],
      ]);
  }
});
test("Both TC 2218 teaching spaces open onto the interview floor", () => {
  route([
    [99.59, 316.812, C],
    [101.426, 316.818, C],
    [101.426, 300.432, C],
    [98.026, 300.431, C],
    [98.026, 297.286, C],
  ]);
  route([
    [101.426, 300.432, C],
    [101.426, 289.131, C],
    [97.838, 289.131, C],
    [97.766, 293.361, C],
  ]);
});

for (const d of tcDoors)
  test(d.name + " opens and clears its threshold from both sides", () => {
    const point = (s) => [
      d.x + Math.sin(d.angle) * s,
      d.z + Math.cos(d.angle) * s,
      d.y,
    ];
    route([point(d.room === "1202" ? 0.474 : 0.716), point(-0.719)]);
    if (d.room) assert.equal(tcLocation(...point(-0.418)), d.name);
  });
