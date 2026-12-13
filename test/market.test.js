import { test } from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import { planWalls } from "../src/plan-walk.js";
import { layers as pub } from "../src/molly-walls.js";
import { layers as shops } from "../src/market-walls.js";
import { byId } from "../src/places.js";
import { shopAt } from "../src/plaza-floor.js";
import {
  market,
  marketDoors,
  marketRegisters,
  molly,
  mollyRegisters,
} from "../src/market-floor.js";
import { walkBothWays } from "./walk.js";

test("The arcade and pub reach the correct counter on each side of the rise", () => {
  const walls = new Walls();
  planWalls(walls, shops);
  planWalls(walls, pub);
  assert.equal(marketDoors.length, 12);
  for (const door of marketDoors) {
    const { building, y } = door;
    const frame = building === "MI" ? molly : market;
    const [u, v, a] = marketRegisters[building] ?? mollyRegisters[building];
    const [x, z] = frame.point(u + 1.32 * Math.sin(a), v + 1.32 * Math.cos(a));
    assert.equal(shopAt(...byId[building].walkIn), building);
    assert.equal(shopAt(x, z), building);
    assert.equal(groundY(x, z), y);
    assert.equal(walls.blocked({ x, y, z }, 0.31), false, building);
    assert.equal(walls.blocked(door, 0.31), false, building);
  }
  walkBothWays(
    walls,
    [
      market.point(40.27, -3),
      market.point(40.27, 1.61),
      market.point(54.24, 1.61),
      [...market.point(54.24, -4), 5.337],
    ],
    4.535,
  );
  walkBothWays(
    walls,
    [
      molly.point(-0.914, 1.751),
      molly.point(3.14, 1.751),
      [...molly.point(3.14, -8.46), 5.527],
    ],
    5.282,
  );
});

import { layers as corner } from "../src/corner-walls.js";
import {
  cornerDoors,
  lowerRegisters,
  lowerRow,
  streetRow,
  upperRegisters,
} from "../src/corner-floor.js";

test("The restaurants and both entrances of each upper shop open onto the matching floor", () => {
  const walls = new Walls();
  planWalls(walls, corner);
  for (const door of cornerDoors) {
    const { building, y } = door;
    const frame = upperRegisters[building] ? streetRow : lowerRow;
    const [u, v, a] = lowerRegisters[building] ?? upperRegisters[building];
    const [x, z] = frame.point(u + 1.32 * Math.sin(a), v + 1.32 * Math.cos(a));
    assert.equal(groundY(x, z), y);
    assert.equal(shopAt(x, z), building);
    assert.equal(walls.blocked({ x, y, z }, 0.31), false, building);
    assert.equal(walls.blocked(door, 0.31), false, building);
    assert.equal(
      shopAt(door.x - Math.sin(door.angle), door.z - Math.cos(door.angle)),
      building,
    );
  }
});
