import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { courtPoint, pacFrame } from "../src/pac.js";
import { laneU, lanes, pacLocation, playing } from "../src/pac-entry.js";
import { arenaGates } from "../src/pac-court-floor.js";
import { advanceTap, contactTime } from "../src/ion-fare.js";
import { groundY, Player } from "../src/motion.js";
import { advanceSeat, takeSeat, leaveSeat } from "../src/campus-seat.js";
import { arrival, byId } from "../src/places.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld();
const { walls, athletics } = world;
const dt = 1 / 90;
const angle = pacFrame.angle - Math.PI / 2;
const at = (u, v, y) => [...courtPoint(u, v), y];
function here(u, v, y = playing) {
  const p = new Player();
  p.place(...courtPoint(u, v), angle, y);
  return p;
}
const blocked = (u, v) => walls.blocked(here(u, v), 0.31);
const wait = (p, n) => {
  for (let i = 0; i < n; i++) athletics.step(p, dt);
};

test("Map arrival reaches the SLC atrium and Jugo Juice is next to the PAC stairs", () => {
  const { x, z } = arrival(byId.PAC);
  const desk = world.actions.find(
    (a) => a.building === "SLC" && a.store?.name === "Jugo Juice",
  );
  assert.ok(desk);
  const [u, v] = pacFrame.local(desk.x, desk.z);
  assert.ok(u > 44 && u < 45 && v < -36 && v > -39);
  walkBothWays(
    walls,
    [
      [x, z],
      at(53.024, -51.24),
      at(48.236, -43.12),
      at(49.101, -39),
      [desk.x, desk.z, desk.y],
      at(48.088, -32.88),
      byId.PAC.walkIn,
    ],
    0,
    doors,
  );
});
test("The landings and the centre slope reach all five PAC readers", () => {
  for (const v of [-30.11, -27.875, -24.493, -22.315]) {
    // After climbing the leftmost flight, turn around the end of the service desk.
    const aisle = v > -23 ? -25.298 : v;
    walkBothWays(
      walls,
      [
        at(48.919, v),
        at(45.121, v),
        at(43.62, v),
        at(41.571, v),
        at(41.049, aisle),
        at(36.063, aisle, playing),
        at(34.673, aisle, playing),
      ],
      0,
    );
  }
  for (const { middle, reader } of lanes) {
    const p = here(34.193, middle);
    assert.equal(athletics.reader(p), reader);
    assert.ok(blocked(laneU, middle));
  }
});
test("Each WatCard opens just its lane on contact, holds for a paused walker and releases for egress", () => {
  for (const { middle, reader } of lanes) {
    const p = here(34.074, middle);
    assert.equal(athletics.tap(p, reader), true);
    const contact = p.tap.span + contactTime - 0.222;
    let accepted = 0,
      t = 0;
    while (p.tap) {
      athletics.step(p, dt);
      t += dt;
      advanceTap(p, dt, groundY, (r) => {
        assert.ok(t >= contact && t - contact < dt);
        assert.equal(r, reader);
        assert.equal(athletics.accept(r), true);
        accepted++;
      });
      assert.equal(walls.blocked(p, 0.31), false);
    }
    assert.equal(accepted, 1);
    assert.ok(!p.ionPass);
    for (const other of lanes)
      assert.equal(blocked(laneU, other.middle), reader !== other.reader);
    const pause = here(laneU, middle);
    wait(pause, 461);
    assert.ok(!blocked(laneU, middle));
    wait(here(26, -27.4), 203);
    assert.ok(blocked(laneU, middle));
    wait(here(laneU - 1.76, middle), 78);
    assert.ok(!blocked(laneU, middle));
    wait(p, 209);
    assert.ok(blocked(laneU, middle));
  }
});
test("Leaving PAC during a card reach cannot authorize a gate", () => {
  const p = here(34.144, lanes[1].middle);
  assert.ok(athletics.tap(p, lanes[1].reader));
  p.place(...byId.PAC.walkIn, angle);
  advanceTap(p, dt, groundY, () => assert.fail("abandoned reach"));
  assert.ok(blocked(laneU, lanes[1].middle));
});
test("Three paired doors at PAC East swing independently around two fixed posts", () => {
  const d = arenaGates.find((d) => d.portal === "East");
  const at = (s, v = 0) => ({
    x: d.x + s * Math.cos(d.angle) + v * Math.sin(d.angle),
    z: d.z - s * Math.sin(d.angle) + v * Math.cos(d.angle),
    y: playing,
  });
  const gap = (d.clear + d.post) / 3;
  for (const bank of [-1, 0, 1]) {
    const p = at(bank * gap, 1.248);
    assert.ok(doors.use(p));
    for (let i = 0; i < 101; i++) doors.step(p, dt);
    for (const i of [-1, 0, 1])
      assert.equal(walls.blocked(at(i * gap), 0.31), i !== bank);
    for (const s of [-1, 1]) assert.ok(walls.blocked(at(s * gap * 0.5), 0.014));
    for (let i = 0; i < 709; i++) doors.step(at(0, 5), dt);
    assert.ok(walls.blocked(at(bank * gap), 0.31));
  }
});
test("The held entrance pairs lead to the playing floor and the raised small-gym partition", () => {
  for (const v of [-28.839, -26.136])
    walkBothWays(
      walls,
      [
        at(30.912, v),
        at(27.243, v),
        at(26.194, -26.164),
        at(23.66, -21.156),
        at(20.29, -17.913),
        at(19.185, -15.953),
        at(9.541, -15.995),
        at(8.204, -0.023),
        at(8.204, 30, playing),
        at(2.43, 30, playing),
      ],
      playing,
      doors,
    );
  assert.match(pacLocation(...at(2.43, 30, playing)), /Small Gym/);
  assert.match(pacLocation(...at(2.43, 0, playing)), /Carl Totzke/);
});
test("A seated player can reverse into the aisle, stand using movement, or leave by map", () => {
  for (const steps of [18, 56, 121]) {
    const p = here(-9.507, -0.069, 2.411);
    assert.ok(takeSeat(p));
    for (let i = 0; i < steps; i++) advanceSeat(p, dt, { x: 0, y: 0 });
    assert.ok(p.seatBlend >= 0 && p.seatBlend <= 1);
    const x = p.x,
      z = p.z;
    if (steps < 121) leaveSeat(p);
    advanceSeat(p, dt, { x: 1, y: 0 });
    assert.ok(Math.hypot(x - p.x, z - p.z) < 0.051);
    for (let i = 0; i < 95 && p.seated; i++) advanceSeat(p, dt, { x: 0, y: 0 });
    assert.equal(p.seated, null);
    assert.ok(!walls.blocked(p, 0.31));
    assert.ok(Math.abs(groundY(p.x, p.z, p.y) - p.y) < 0.024);
    assert.ok(takeSeat(p));
    p.place(...byId.PAC.walkIn, angle);
    assert.equal(p.seated, null);
    assert.equal(p.seatBlend, 0);
  }
});
