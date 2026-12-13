import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  advanceSeat,
  leaveSeat,
  seatNear,
  takeSeat,
} from "../src/campus-seat.js";
import { groundY, Player } from "../src/motion.js";
import { lecture271 } from "../src/biology-one-floor.js";
import { biologyFloors } from "../src/science-levels.js";

const { world } = await offlineWorld();
const [g, , h] = biologyFloors;
const still = { x: 0, y: 0 };
const p = new Player();

function checkSeats(prefix, locations, count) {
  const seats = new Map();
  for (const [x, z, y] of locations) {
    p.place(x, z, 0, groundY(x, z, y));
    if (world.walls.blocked(p, 0.31)) continue;
    const seat = seatNear(p);
    if (seat?.id.startsWith(prefix)) seats.set(seat.id, seat);
  }
  assert.equal(seats.size, count);
  for (const { id, approach } of seats.values()) {
    const [x, z, y] = approach;
    p.place(x, z, 0, y);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.005, id);
    assert.equal(world.walls.blocked(p, 0.31), false, id);
    assert.ok(takeSeat(p), id);
    for (let i = 0; i < 65; i++) advanceSeat(p, 1 / 60, still);
    assert.equal(p.seated.target.id, id);
    assert.equal(p.seatBlend, 1);
    leaveSeat(p);
    for (let i = 0; i < 65 && p.seated; i++) advanceSeat(p, 1 / 60, still);
    assert.equal(p.seated, null);
    assert.deepEqual([p.x, p.z, p.y], approach, id);
  }
}

test("B1 271 returns to both sloping aisles at each row", () => {
  const { front, back, north, south, rows } = lecture271;
  const aisle = [];
  for (const z of [north, south])
    for (let x = front; x < back; x += 0.15) aisle.push([x, z, g]);
  checkSeats("B1/271/", aisle, rows * 2);
});

test("B2 350 can sit and stand at both ends of the eight table groups", () => {
  const floor = [];
  for (let z = 15; z <= 24.8; z += 0.1)
    for (let x = -25.8; x <= -15; x += 0.1) floor.push([x, z, h]);
  checkSeats("B2/350/", floor, 32);
});
