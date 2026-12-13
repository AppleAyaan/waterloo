import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advanceSeat,
  leaveSeat,
  seatNear,
  takeSeat,
} from "../src/campus-seat.js";
import { Player, Walls } from "../src/motion.js";
import { gatheringGrounds } from "../src/gathering.js";
import { davisSeats } from "../src/davis-seats.js";
import { firstClasses, roomSeats } from "../src/mc-classrooms.js";

const walls = new Walls();
gatheringGrounds({ walls, contact() {} }, { trees: [] });
const still = { x: 0, y: 0 };

test("MC and Davis aisle seats can be used through the campus interaction", () => {
  const p = new Player();
  const mc = firstClasses.flatMap(roomSeats).filter((s) => s.approach);
  assert.ok(mc.length && davisSeats.length);
  for (const seat of [...mc, ...davisSeats]) {
    const [x, z, y] = seat.approach;
    p.place(x, z, seat.angle + Math.PI, y);
    assert.ok(takeSeat(p), seat.id);
    assert.equal(p.seated.target.id, seat.id);
    for (let i = 0; i < 55; i++) advanceSeat(p, 1 / 60, still);
    assert.equal(p.seatBlend, 1);
    assert.ok(Math.abs(p.y - seat.y) < 1e-8, seat.id);
    // Ordinary movement should stand the player back in the same aisle.
    for (let i = 0; i < 48 && p.seated; i++)
      advanceSeat(p, 1 / 60, { x: 0, y: 1 });
    assert.equal(p.seated, null);
    assert.deepEqual([p.x, p.z, p.y], seat.approach);
  }
});

test("Both curved benches at each of the four tables return to a clear approach", () => {
  const p = new Player();
  const stations = new Map();
  for (let x = 0; x <= 16.5; x += 0.25)
    for (let z = -214.25; z < -197.5; z += 0.25) {
      p.place(x, z, 0);
      const s = seatNear(p);
      if (s) stations.set(s.id, s);
    }
  assert.equal(stations.size, 32);
  for (const station of stations.values()) {
    const [x, z, y] = station.approach;
    p.place(x, z, 0, y);
    assert.equal(walls.blocked(p, 0.31), false, station.id);
    assert.ok(takeSeat(p));
    for (let i = 0; i < 100; i++) advanceSeat(p, 1 / 90, still);
    assert.equal(p.seated.target.id, station.id);
    assert.equal(p.seatBlend, 1);
    assert.equal(p.y, station.y);
    assert.ok(Math.hypot(p.x - station.x, p.z - station.z) < 1e-8);
    leaveSeat(p);
    for (let i = 0; i < 80 && p.seated; i++) advanceSeat(p, 1 / 90, still);
    assert.equal(p.seated, null);
    assert.deepEqual([p.x, p.z, p.y], [x, z, y]);
    assert.equal(walls.blocked(p, 0.31), false);
  }
});
