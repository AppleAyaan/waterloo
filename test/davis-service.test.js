import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import {
  coffeeTill,
  atCounter,
  front,
  register,
  pickup,
} from "../src/coffee-order.js";
import { contactTime, advanceTap } from "../src/ion-fare.js";
import { outlets } from "../src/directory.js";
import { groundY, Player } from "../src/motion.js";
import { offlineWorld } from "../scripts/offline-world.mjs";

const { world } = await offlineWorld({ withBuildings: ["DC"] });
const store = outlets.DC[0];
const [hot, iced] = store.menu;
function walkUp(x = front.x, z = front.z - 1.32) {
  const p = new Player();
  p.place(x, z, front.face + Math.PI, front.y);
  assert.ok(atCounter(p));
  return p;
}
function follow(p, till, expected, balance = 25) {
  const events = [];
  while (p.tap) {
    advanceTap(p, 1 / 72, groundY, (reader) => {
      const result = till.contact(p, reader, balance);
      if (result) events.push(result);
      assert.equal(till.contact(p, reader, balance), undefined);
    });
    const collision = world.walls.resolve({ x: p.x, y: p.y, z: p.z }, 0.31);
    assert.ok(!collision, "blocked route " + [p.x, p.y, p.z]);
  }
  assert.deepEqual(events, expected);
  assert.ok(!p.ionPass);
}

test("The map and both ends of the public counter reach the two hand targets without cutting through the case", () => {
  const zones = world.actions.filter(
    (a) => a.building === "DC" && a.store === store,
  );
  assert.equal(zones.length, 1);
  const [zone] = zones;
  assert.ok(zone.coffee && zone.face === front.face);
  for (const [x, z] of [
    [zone.x, zone.z - 1.32],
    [205.604, -107.014],
    [211.93, -107.014],
    [210.318, -108.935],
  ]) {
    const p = walkUp(x, z),
      till = coffeeTill(store);
    for (const item of store.menu) {
      assert.match(till.label(p), /^Order at Tim Hortons$/);
      assert.ok(till.buy(p, item, 25));
      assert.equal(till.buy(p, item, 25), false);
      assert.equal(till.contact(p, p.tap.reader, 25), undefined);
      assert.equal(till.order, null);
      follow(p, till, ["paid"]);
      assert.equal(till.order.item, item);
      assert.equal(till.buy(p, item, 25), false);
      assert.match(till.label(p), /^Check order #/);
      assert.equal(till.collect(p), false);
      assert.equal(till.step(1), false);
      assert.equal(till.step(5), true);
      assert.equal(till.step(5), false);
      assert.equal(till.label(p), "Pick up " + item.title);
      assert.ok(till.collect(p));
      assert.equal(till.collect(p), false);
      follow(p, till, ["picked"]);
      assert.equal(till.order, null);
      assert.equal(till.collect(p), false);
      assert.equal(p.boost, 60);
    }
  }
});

test("Order cancellation, stale contact, insufficient funds and an interrupted pickup are safe", () => {
  const p = walkUp(),
    till = coffeeTill(store);
  assert.equal(till.buy(p, iced, iced.cost - 0.01), false);
  assert.equal(till.buy(p, { ...hot, cost: -1 }, 25), false);
  assert.equal(p.tap, null);
  assert.ok(till.buy(p, hot, hot.cost));
  const old = p.tap.reader;
  advanceTap(p, p.tap.span + contactTime - 0.223, groundY, () =>
    assert.fail("premature charge"),
  );
  p.place(264, -109, 0);
  assert.equal(till.contact(p, old, 25), undefined);
  assert.equal(till.order, null);
  p.place(front.x, front.z, 0);
  assert.ok(till.buy(p, iced, 25));
  follow(p, till, [], 0);
  assert.ok(till.buy(p, iced, iced.cost));
  follow(p, till, ["paid"], iced.cost);
  p.place(front.x, front.z, 0, -3.27);
  assert.equal(till.label(p), undefined);
  assert.ok(till.step(6));
  assert.equal(till.collect(p), false);
  p.place(front.x, front.z, 0);
  assert.ok(till.collect(p));
  p.action = "react";
  follow(p, till, []);
  assert.equal(p.boost, 0);
  assert.equal(till.order.item, iced);
  p.action = null;
  p.boost = 85;
  assert.ok(till.collect(p));
  follow(p, till, ["picked"]);
  assert.equal(p.boost, 85);
});

test("The staff side, upper and lower floors, moving vehicles and airborne players cannot order", () => {
  const till = coffeeTill(store);
  for (const inactive of [
    { y: -3.27 },
    { y: 4.23 },
    { z: -104.84 },
    { air: true },
    { seated: "ion" },
    { board: {} },
    { car: {} },
    { indoor: true },
    { action: "react" },
    { down: 1 },
  ]) {
    const p = Object.assign(walkUp(), inactive);
    assert.equal(till.label(p), undefined);
    assert.equal(till.buy(p, hot, 25), false);
  }
});
test("The small horizontal reader and shelf agree with the exported fixtures", () => {
  world.group.updateMatrixWorld(true);
  for (const target of [register, pickup]) {
    const ray = new Raycaster(
      new Vector3(target.x, target.y + 0.09, target.z),
      new Vector3(0, -1, 0),
      0,
      0.106,
    );
    const hit = ray.intersectObject(world.group, true)[0];
    assert.ok(hit);
    assert.ok(
      Math.abs(hit.point.y - target.y) < 0.0027,
      JSON.stringify(hit.point),
    );
  }
});
