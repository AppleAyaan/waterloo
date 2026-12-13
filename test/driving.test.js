import assert from "node:assert/strict";
import test from "node:test";
import { Matrix4, Vector3 } from "three";
import bays from "../src/parking-bays.json" with { type: "json" };
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  accessDistance,
  alight,
  clearRoad,
  drive,
  parkCollider,
  topSpeed,
} from "../src/driving.js";
import { maxSteer } from "../src/car-layout.js";
import { Player, Walls } from "../src/motion.js";
import { lotBCars, lotBLocation } from "../src/lot-b.js";

const flat = () => 0;
const blank = () => ({
  x: -222,
  z: 134,
  y: 0.026,
  clearance: 0.026,
  length: 4.62,
  angle: 0,
  steer: 0,
  travel: 0,
  velocity: 0,
  shift: 0,
  wheelbase: 2.81,
});
const dt = 1 / 90;
function advance(car, walls, n, input, sample = flat) {
  for (let i = 0; i < n; i++)
    drive(car, { x: 0, y: 0, ...input }, walls, dt, sample);
}
test("A driver steers around the rear axle and shifts through rest before reversing", () => {
  const walls = new Walls(),
    a = blank(),
    b = blank();
  advance(a, walls, 90, { x: 1 });
  assert.equal(a.travel, 0);
  assert.equal(a.angle, 0);
  assert.ok(a.steer < -0.98 * maxSteer);
  advance(a, walls, 60, { x: 1, y: 1 });
  assert.ok(a.angle < 0 && a.x < -222);
  advance(b, walls, 560, { y: 1 });
  assert.equal(b.velocity, topSpeed);
  advance(b, walls, 90, { x: 1, y: 1 });
  assert.ok(Math.abs(b.steer) < 0.19);
  advance(b, walls, 133, { y: -1 });
  assert.equal(b.velocity, 0);
  assert.ok(!b.reverse);
  const start = b.travel;
  advance(b, walls, 80, { y: -1 });
  assert.ok(b.velocity < 0 && b.reverse && b.travel < start);
  advance(b, walls, 30, { y: -1, brake: true });
  assert.equal(Math.abs(b.velocity), 0);
  assert.ok(b.brake);
});

test("The nose stops before a low rail or step without firing a door contact or spinning the wheels", () => {
  const walls = new Walls(),
    a = blank();
  const rail = walls.add([-226, 146], [-218, 146], 0.07, false);
  rail.contact = () => assert.fail("Probe must not touch a door");
  advance(a, walls, 265, { y: 1 });
  assert.ok(a.z > 143.45 && a.z + 0.5 * a.length < 145.94);
  assert.equal(a.velocity, 0);
  const travel = a.travel;
  advance(a, walls, 90, { y: 1 });
  assert.equal(a.travel, travel);
  walls.remove(rail);
  advance(a, walls, 230, { y: 1 }, (_, z) => (z > 147 ? 1.42 : 0));
  assert.ok(a.z < 145.61);
  assert.ok(a.brake);
  advance(a, walls, 120, { y: -1 });
  assert.ok(a.z < 144);
});

test("A parking edge leaves every cell including the diagonal and camera clearance does not bypass walls", () => {
  const car = { ...blank(), x: 10, z: 10, angle: 0.97 };
  const walls = new Walls();
  car.edge = parkCollider(walls, car);
  assert.equal(walls.cells.size, 4);
  assert.ok(walls.blocked(car, 0.31));
  assert.ok(walls.resolve(car, 0.18, true));
  assert.ok(!walls.resolve({ ...car, overCars: true }, 0.18, true));
  walls.remove(car.edge);
  assert.equal(walls.cells.size, 0);
  walls.add([9, 10], [11, 10]);
  assert.ok(walls.resolve({ ...car, overCars: true }, 0.18, true));
});
test("Exit chooses the free door and never jumps through a fence to a clear spot", () => {
  const car = blank(),
    walls = new Walls();
  car.edge = parkCollider(walls, car);
  const side = alight(car, walls, flat);
  assert.ok(side.x > car.x);
  for (const sign of [1, -1]) {
    const x = car.x + sign * 1.08;
    walls.add([x, 131], [x, 138]);
    if (sign === 1) assert.ok(alight(car, walls, flat).x < car.x);
  }
  assert.equal(alight(car, walls, flat), undefined);
  assert.equal(accessDistance(side, car, walls), Infinity);
});
test("Steep terrain is rejected while all four tyres follow a crossfall", () => {
  const car = blank(),
    walls = new Walls();
  const grade = (x, z) => 0.039 * (x + 222) + 0.05 * (z - 134);
  advance(car, walls, 48, { y: 1 }, grade);
  assert.ok(Math.abs(car.y - 0.026 - grade(car.x, car.z)) < 1e-7);
  const normal = new Vector3(0, 1, 0).transformDirection(car.slope);
  assert.ok(
    normal.distanceTo(new Vector3(-0.039, 1, -0.05).normalize()) < 1e-6,
  );
});
test("Every outdoor parking bay can be approached, driven out of and returned to the batch", async () => {
  const {
    world: { walls, fleet, group },
  } = await offlineWorld({ withCars: true });
  const shadow = group.getObjectByName("Vehicle contacts");
  assert.equal(shadow.count, bays.length);
  assert.equal(fleet.cars.length, bays.length);
  assert.equal(
    lotBCars.length,
    fleet.cars.filter((o) => lotBLocation(o.x, o.z)).length,
  );
  const p = new Player(),
    matrix = new Matrix4();
  // Play an entry or exit through to the end, with the car held still.
  function settle(car) {
    for (let i = 0; i < 1000 && car.entry; i++) {
      fleet.step(p, { x: 0, y: 1 }, dt);
      if (p.car) fleet.sync(car);
    }
    assert.equal(car.entry ?? null, null);
  }
  let sedan = 0,
    suv = 0;
  for (const car of fleet.cars) {
    const { id, x, z, y } = car;
    const why = "Bay " + id;
    assert.deepEqual(
      bays[id],
      [x, z, y].map((v) => Math.round(v * 100)),
      why,
    );
    if (car.label === "sedan") sedan++;
    else suv++;
    assert.ok(clearRoad(car, walls, car.edge), why);
    const spot = alight(car, walls);
    assert.ok(spot, why);
    p.place(spot.x, spot.z, spot.angle + Math.PI, spot.y);
    assert.equal(fleet.nearest(p)?.id, id, why);
    assert.ok(fleet.enter(p, car), why);
    assert.ok(car.entry, why);
    settle(car);
    assert.equal(p.seated, "driver");
    assert.ok(p.seatFrame.elements.every(Number.isFinite));
    assert.equal(car.edge, null);
    assert.equal(walls.blocked(car, 0.25), false, why);
    const options = [1, -1].map((y) => {
      const copy = { ...car };
      for (let i = 0; i < 202 && Math.abs(copy.travel) < 3.5; i++)
        drive(copy, { x: 0, y }, walls, dt);
      return Math.abs(copy.travel);
    });
    assert.ok(Math.max(...options) > 3.4, why);
    assert.ok(fleet.leave(p), why);
    settle(car);
    assert.equal(p.seatFrame, null);
    assert.ok(walls.blocked(car, 0.25), why);
    assert.equal(walls.blocked(p, 0.31), false, why);
    shadow.getMatrixAt(id, matrix);
    assert.ok(
      Math.hypot(matrix.elements[12] - x, matrix.elements[14] - z) < 0.0001,
    );
  }
  assert.ok(sedan > 0 && suv > 0);
  const car = fleet.cars.find((o) => o.x === 508.683);
  const spot = alight(car, walls);
  p.place(spot.x, spot.z, spot.angle + Math.PI, spot.y);
  assert.ok(fleet.enter(p, car));
  settle(car);
  for (let i = 0; i < 108; i++) fleet.step(p, { x: 0, y: 1 }, dt);
  assert.ok(p.speed > 3);
  assert.ok(!fleet.leave(p));
  for (let i = 0; i < 85; i++) fleet.step(p, { x: 0, y: 0, brake: true }, dt);
  fleet.sync(car);
  assert.ok(fleet.leave(p));
  settle(car);
  assert.ok(!walls.blocked(car.origin, 0.25));
  assert.ok(walls.blocked(car, 0.25));
  shadow.getMatrixAt(car.id, matrix);
  assert.ok(
    Math.hypot(matrix.elements[12] - car.x, matrix.elements[14] - car.z) <
      0.0001,
  );
  fleet.reset(p);
  assert.ok(walls.blocked(car.origin, 0.25));
});
