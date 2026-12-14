import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { courtPoint, pacFrame } from "../src/pac.js";
import { laneU, lanes, pacLocation, playing } from "../src/pac-entry.js";
import { arenaGates, courtLevel, galleryLevel } from "../src/pac-court-floor.js";
import { eastLanding } from "../src/pac-east-floor.js";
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
  assert.ok(Math.abs(u-48.286)<.012 && Math.abs(v+38.058)<.012);
  walkBothWays(
    walls,
    [
      [x, z],
      at(53.024, -51.24),
      // Pass the south end of 1208 before turning into the atrium.
      [-23.38, -201.486],
      [-30.83, -201.486],
      at(49.101, -39),
      [desk.x, desk.z, desk.y],
      at(51.234, -34.604),at(53.491,-33.061),
      byId.PAC.walkIn,
    ],
    0,
    doors,
  );
});
test("The two 4-riser approaches and the centre slope reach the six readers",()=>{
  assert.equal(lanes.length,6);
  assert.deepEqual(lanes.map(lane=>lane.span>.93),[false,false,true,false,false,false]);
  for(const v of [-31.98,-30.3385,-28.776,-26.974]){
    walkBothWays(walls,[
        at(53.512,v,.052),at(50.148,v),at(48.102,v),at(44.299,v,playing)
    ],.052);
  }
  for (const { middle, reader } of lanes) {
    const p = here(laneU+1.169, middle);
    assert.equal(athletics.reader(p), reader);
    assert.ok(blocked(laneU, middle));
  }
});
test("Each WatCard opens just its lane on contact, holds for a paused walker and releases for egress", () => {
  for (const { middle, reader } of lanes) {
    const p = here(laneU+1.167, middle);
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
    // Sweep across glass, pivot and each end cap. Checking only the
    // centre misses a closed shoulder-width obstruction at either end.
    for(let i=-77;i<=77;i++)
      assert.equal(blocked(laneU+i*.01,middle),false,`lane at ${middle}, station ${i}`);
    const pause = here(laneU, middle);
    wait(pause, 461);
    assert.ok(!blocked(laneU, middle));
    wait(here(26, -27.4), 203);
    assert.ok(blocked(laneU, middle));
    wait(here(laneU - 1.76, middle), 78);
    assert.ok(!blocked(laneU, middle));
    wait(here(laneU+1.58,middle),209);
    assert.ok(blocked(laneU, middle));
  }
});
test("Leaving PAC during a card reach cannot authorize a gate", () => {
  const p = here(laneU+1.144, lanes[1].middle);
  assert.ok(athletics.tap(p, lanes[1].reader));
  p.place(...byId.PAC.walkIn, angle);
  advanceTap(p, dt, groundY, () => assert.fail("abandoned reach"));
  assert.ok(blocked(laneU, lanes[1].middle));
});
test("Three paired doors at the lower East portal swing independently around two fixed posts", () => {
  const d = arenaGates.find((d) => d.portal === "East");
  const at = (s, v = 0) => ({
    x: d.x + s * Math.cos(d.angle) + v * Math.sin(d.angle),
    z: d.z - s * Math.sin(d.angle) + v * Math.cos(d.angle),
    y: courtLevel,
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
test("The two East stair arms join before descending to 1817 and the court",()=>{
  for(const path of [
    [[39.518,-31.915],[36.043,-31.915],[27.308,-31.915],[27.308,-30.338],[27.308,-27.122]],
    [[39.432,-28.346],[36.518,-28.346],[34.302,-27.215],[34.302,-25.721],[32.924,-25.721],[29.931,-25.721]]
  ]){
    walkBothWays(walls,[
      ...path.map(([u,v])=>at(u,v)),at(27.314,-26.609,eastLanding),
      at(26.918,-25.986),at(24.808,-23.718),at(23.58,-22.553,courtLevel),
      at(22.846,-19.641,courtLevel),at(20.559,-17.123),
      at(18.189,-15.325),at(9.541,-15.176),at(8.204,0.527),at(8.204,30,courtLevel),at(2.43,30,courtLevel)
    ],playing,doors);
  }
  assert.match(pacLocation(...at(2.43,30,courtLevel)),/Small Gym/);
  assert.match(pacLocation(...at(2.43,0,courtLevel)),/Carl Totzke/);
});
test("Both upper flights open onto the third-floor East spectator gallery",()=>{
  for(const path of [
    [[31.164,-31.82],[24.135,-31.714],[24.135,-30.092],[24.135,-24.582],[23.824,-24.489],[23.824,-22.817]],
    [[34.127,-26.317],[34.127,-22.677],[32.997,-22.677],[26.814,-22.677],[25.099,-23.601],[25.099,-21.272]]
  ]){
    walkBothWays(walls,[...path.map(([x,z])=>at(x,z)),at(23.447,-20.713,galleryLevel),at(21.388,-18.276,galleryLevel),at(18.925,-19.595,galleryLevel),at(1.964,-19.595,galleryLevel)],playing,doors);
  }
});
test("A seated player can reverse into the aisle, stand using movement, or leave by map", () => {
  for (const steps of [18, 56, 121]) {
    const p = here(-9.507, .691, groundY(...courtPoint(-9.507,.691),-1.02));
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
