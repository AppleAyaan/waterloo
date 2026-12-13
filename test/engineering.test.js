import { e5Doors, e5Location, blackStairs } from "../src/design-floor.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import { engineeringWalls } from "../src/engineering.js";
import {
  station,
  drawing,
  levels,
  e7Doors,
  e7Location,
} from "../src/engineering-floor.js";
import { engineeringRoutes } from "../scripts/engineering-routes.js";
import { walkBothWays } from "./walk.js";
const walls = new Walls();
engineeringWalls(walls);
for (const [name, route] of engineeringRoutes)
  test(name, () => walkBothWays(walls, route, route[0][2]));
test("E7 plan stations round trip at both ends of all three faces", () => {
  for (const [u, v] of [
    [601, 6],
    [1008, 6],
    [1008, 1254],
    [436, 1007],
    [605, 553],
    [436, 102],
  ]) {
    const [a, b] = drawing(...station(u, v));
    assert.ok(Math.hypot(u - a, v - b) < 1e-9);
  }
  for (const { x, z, y } of [...e5Doors, ...e7Doors])
    assert.ok(!walls.resolve({ x, z, y }, 0.314));
});
test("E7 returns, bridge deck and ground undercroft remain distinct", () => {
  const [x, z] = station(485, 753);
  for (const y of [
    levels[1],
    (levels[2] + levels[3]) / 2,
    (levels[4] + levels[5]) / 2,
  ])
    assert.equal(groundY(x, z, y), y);
  assert.equal(groundY(...station(485, 515)), levels[0]);
  assert.match(e7Location(...station(520, 812), levels[0]), /1416/);
  assert.match(e7Location(...station(520, 812), levels[1]), /Event/);
});

test("E5 atrium has four independent flights above the lobby", () => {
  const [x, z] = station(236, 622);
  for (const stair of blackStairs) {
    const y = (stair.high + stair.low) / 2;
    assert.equal(groundY(x, z, y), y);
    assert.match(e5Location(x, z, y), /Black stair/);
  }
  assert.equal(groundY(x, z, levels[1]), levels[1]);
  assert.match(e5Location(...station(123, 575), levels[1]), /Design Centre/);
  assert.match(e5Location(...station(83, 634), levels[2]), /Mechanical/);
});

test("E5 column separates the last west door pair from its neighbour", () => {
  const [x, z] = station(45.714, 646.125);
  assert.ok(walls.resolve({ x, z, y: levels[1] }, 0.31));
  for (const v of [619.76, 667.13]) {
    const [a, b] = station(45.714, v);
    assert.equal(walls.resolve({ x: a, z: b, y: levels[1] }, 0.31), false);
  }
  // The lower path turns at the toe. Further east along this section
  // the grass rises almost parallel to the first run of the stair.
  for (const x of [349.342, 349.854, 350.719])
    assert.ok(Math.abs(groundY(x, -26.86, levels[0]) - levels[0]) < 0.011);
  let last = levels[0];
  for (const x of [352.11, 353.08, 354.97]) {
    const bank = groundY(x, -26.86, levels[0]);
    assert.ok(bank > last + 0.2);
    assert.ok(groundY(x, -28.36, levels[0]) > levels[0] + 0.39);
    last = bank;
  }
});

import { span, skyDoors, skyY, towerY } from "../src/skywalk-floor.js";
test("The bridge follows both curbs of the bend without grabbing the paths below", () => {
  const deck = towerY[2];
  for (let j = 1; j < span.length - 1; j++) {
    for (const t of [0.12, 0.5, 0.88]) {
      const [[x, z], [u, v]] = span[j],
        X = x + t * (u - x),
        Z = z + t * (v - z);
      assert.equal(skyY(X, Z, deck), deck);
      assert.equal(groundY(X, Z, deck), deck);
      assert.equal(skyY(X, Z, 0), undefined);
      assert.equal(skyY(X, Z, levels[3]), undefined);
    }
  }
  for (const { x, z, y } of skyDoors)
    assert.equal(walls.resolve({ x, z, y }, 0.312), false);
});

import {
  workshopDoors,
  landing,
  stairs3,
  workshopLabel,
} from "../src/workshop-floor.js";
test("E3 red stair splits at Davis and returns to two distinct doorways", () => {
  for (const { x, z, y, name } of workshopDoors) {
    assert.equal(walls.resolve({ x, z, y }, 0.312), false, name);
  }
  for (const [i, stair] of stairs3.entries()) {
    const [x, z] = stair.at(1.24, 0),
      y = stair.surface(1.24);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 1e-9);
    const level = towerY[1 - i];
    const door = workshopDoors.find((d) => d.x === landing.east && d.y === level);
    assert.ok(door && door.z > landing.divider && door.z < landing.south);
    for (const x of [landing.east - 0.27, landing.east + 0.27])
      assert.equal(groundY(x, door.z, level), level);
  }
  const x = landing.upper + 0.68,
    z = landing.divider;
  assert.equal(walls.resolve({ x, z, y: towerY[1] }, 0.312), false);
  assert.equal(groundY(x, z, towerY[1]), towerY[1]);
  assert.match(workshopLabel(260.34, 15.9, towerY[0]), /Workshops/);
  assert.match(workshopLabel(260.34, 15.9, towerY[1]), /Machine shop/);
});

import { engineeringDatum } from "../src/east-grade.js";
import {
  e6Doors,
  e6Point,
  e6Plan,
  e6Levels,
  e6Stairs,
  e6Span,
  e6Location,
  westApron,
} from "../src/woodbridge-floor.js";
test("Woodbridge vestibules, all ten stair doors and both link doors are clear and level", () => {
  for (const { x, y, z, name } of e6Doors) {
    assert.equal(walls.resolve({ x, y, z }, 0.314), false, name);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.00001, name);
  }
  const { from, to } = westApron;
  let prev = engineeringDatum;
  for (let i = 0; i <= 36; i++) {
    const u = from + ((to - from) * i) / 36;
    const p = e6Point(u, 244);
    const y = groundY(...p, prev);
    assert.ok(y >= prev && y - prev < 0.002);
    const [a, b] = e6Plan(...p);
    assert.ok(Math.hypot(a - u, b - 244) < 1e-8);
    prev = y;
  }
  assert.equal(prev, e6Levels[0]);
});
test("E6 flight edges stay on their own turn even after an uneven frame", () => {
  for (const core of e6Stairs)
    for (const f of core)
      for (const side of [-0.248, 0, 0.248])
        for (const t of [0.05, 0.44, 0.65, 0.95]) {
          const u = f.run * t;
          const pos = f.at(u, side);
          const y = f.surface(u);
          for (const dh of [-0.224, 0.017, 0.218]) {
            assert.ok(Math.abs(groundY(...pos, y + dh) - y) < 0.0001);
          }
        }
});
test("E7 to E6 bridge runs over a walkable drive, lawn and west entrance", () => {
  for (const [[x, z], [a, b]] of e6Span.slice(1, -1))
    for (const t of [0.15, 0.4, 0.73, 0.86]) {
      const X = x + (a - x) * t,
        Z = z + (b - z) * t;
      assert.equal(groundY(X, Z, e6Levels[2]), e6Levels[2]);
      assert.ok(groundY(X, Z, engineeringDatum) <= e6Levels[0]);
      assert.match(e6Location(X, Z, e6Levels[2]), /bridge/);
      assert.doesNotMatch(e6Location(X, Z, engineeringDatum), /bridge/);
    }
});
