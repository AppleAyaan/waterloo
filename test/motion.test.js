import { groundPlan } from "../src/footprints.js";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { places, scooters, arrival } from "../src/places.js";
import { Player, Walls } from "../src/motion.js";
const data = JSON.parse(
  fs.readFileSync(new URL("../public/campus.json", import.meta.url)),
);
const solids = [
  ...data.buildings
    .filter((b) => b[0] !== "DC")
    .map((b) => groundPlan(b[0], b[4])),
  ...data.dc.map((b) => b[2]),
];
function blocked(x, z) {
  return solids.some((p) => {
    let hit = false;
    for (let i = 1; i < p.length; i++) {
      let [a, b] = p[i - 1],
        [c, d] = p[i];
      if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
    }
    return hit;
  });
}
test("all fast travel and scooter spawns are outside campus buildings", () => {
  for (const place of places) {
    const { x, z } = arrival(place);
    assert.equal(blocked(x, z), false, place.id);
    if (place.interior) {
      const exit = arrival(place, true);
      assert.equal(blocked(exit.x, exit.z), false, place.id + " exit");
    }
  }
  for (const s of scooters)
    assert.equal(blocked(s.x, s.z), false, s.x.toString());
});
function session() {
  const p = new Player(),
    walls = new Walls();
  p.place(0, 0, Math.PI);
  function advance(n, input = {}) {
    for (let i = 0; i < Math.round(n * 90); i++)
      p.step(1 / 90, { x: 0, y: 0, ...input }, 0, walls, false);
  }
  return { p, walls, advance };
}
test("walking, running, and stopping are distance-driven with no residual drift", () => {
  const { p, advance } = session();
  advance(1, { y: 1 });
  assert.equal(p.state, "walk");
  assert.ok(Math.abs(p.speed - 1.88) < 0.001);
  let measured = p.stride;
  for (let i = 0; i < 90; ++i) {
    const before = p.z;
    advance(1 / 90, { y: 1, run: true });
    measured += Math.abs(p.z - before) / Player.strideLength(p.speed);
  }
  assert.equal(p.state, "run");
  assert.ok(Math.abs(measured - p.stride) < 1e-6);
  const fullSpeed = p.stride;
  advance(1, { y: 1, run: true });
  assert.ok(Math.abs(p.stride - fullSpeed - 5.1 / 2.82) < 1e-5);
  advance(1);
  assert.equal(p.state, "idle");
  const pos = p.z;
  advance(10);
  assert.ok(Math.abs(p.z - pos) < 0.00001);
});
test("diagonal movement is normalized and slides along walls", () => {
  const { p, walls, advance } = session();
  walls.add([-20, -3], [20, -3]);
  advance(1, { x: 1, y: 1 });
  assert.ok(p.speed < 1.89);
  advance(2, { x: 1, y: 1, run: true });
  assert.ok(p.x > 6);
  assert.ok(p.z >= -2.691);
});
test("scooter requires braking before parking and leaves the deck behind", () => {
  const { p, advance } = session();
  const deck = { x: 0.5, z: -0.5, angle: Math.PI };
  p.mount(deck);
  advance(p.mountWalk);
  assert.ok(p.ride < 0.05 && Math.hypot(p.x - deck.x, p.z - deck.z) < 0.05);
  advance(0.25);
  assert.ok(p.ride > 0.4 && p.ride < 0.6);
  advance(0.3);
  assert.equal(p.state, "coast");
  advance(2.5, { y: 1 });
  assert.equal(p.state, "ride");
  assert.ok(p.speed > 8);
  p.park();
  assert.equal(p.state, "ride");
  advance(0.2, { brake: true });
  assert.equal(p.state, "brake");
  advance(1, { brake: true });
  p.park();
  assert.equal(p.state, "dismount");
  advance(0.75);
  assert.equal(p.board, null);
  assert.equal(p.state, "idle");
  assert.ok(deck.z < -12 && Math.abs(p.x - deck.x) > 0.5);
});
test("fast riding cannot tunnel through a thin barrier", () => {
  const { p, advance, walls } = session();
  walls.add([-1, -12], [1, -12]);
  p.mount({ x: 0, z: 0, angle: Math.PI });
  advance(5, { y: 1 });
  assert.ok(p.z >= -11.561 && p.z < -11.5);
});
test("all doors, spawns and exits are in the walkable region", () => {
  for (const place of places)
    for (const { x, z } of [place, arrival(place), arrival(place, true)]) {
      const e = (2 * x + z) / Math.sqrt(5),
        s = (-x + 2 * z) / Math.sqrt(5);
      assert.ok(
        e >= -677 && e <= 673 && s >= -646 && s <= 650,
        place.id + " " + e + " " + s,
      );
    }
});
test("through roads and bikeways are clear beneath bridges", () => {
  const hits = [];
  for (const [kind, line] of data.paths) {
    if (!["primary", "secondary", "unclassified", "cycleway"].includes(kind))
      continue;
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i];
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.75);
      for (let j = 0; j < steps; j++) {
        let a = x + ((u - x) * j) / steps,
          b = z + ((v - z) * j) / steps;
        if (blocked(a, b)) {
          hits.push([a, b]);
          break;
        }
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("M4 has no remaining building, waypoint or footprint", () => {
  assert.ok(!places.some((p) => p.id === "M4"));
  assert.ok(!data.buildings.some((b) => b[0] === "M4" || b[1] === "M4"));
  assert.ok(!blocked(139, -120));
});
test("a jump rises about three quarters of a metre and lands on the ground", () => {
  const { p, advance } = session();
  const floor = p.y;
  assert.ok(p.jump());
  assert.equal(p.jump(), false);
  advance(1 / 90, {});
  assert.equal(p.air, true);
  let top = floor;
  for (let i = 0; i < 90 && p.air; i++) {
    advance(1 / 90, {});
    top = Math.max(top, p.y);
  }
  assert.equal(p.air, false);
  assert.ok(top - floor > 0.6 && top - floor < 0.9);
  assert.ok(Math.abs(p.y - floor) < 0.05);
  assert.notEqual(p.state, "jump");
});
test("a running jump clears a fence but not a wall or a car", () => {
  for (const [kind, cleared] of [
    ["fence", true],
    ["wall", false],
    ["car", false],
  ]) {
    const { p, walls, advance } = session();
    const edge = walls.add([-5, -2], [5, -2], 0.05, kind === "wall");
    if (kind === "car") edge.vehicle = true;
    advance(1, { y: 1, run: true });
    p.jump();
    advance(1.2, { y: 1, run: true });
    assert.equal(p.z < -2, cleared, kind);
  }
  const { p, walls, advance } = session();
  walls.add([-5, -2], [5, -2], 0.05, false);
  advance(3, { y: 1, run: true });
  assert.ok(p.z > -2);
});
test("a jump at a fence vaults it, and a tall fence is a slower climb", () => {
  for (const [top, climb] of [
    [1.1, false],
    [1.6, true],
  ]) {
    const { p, walls, advance } = session();
    walls.add([-5, -2], [5, -2], 0.05, false).top = top;
    advance(1, { y: 1 });
    assert.ok(p.z > -2);
    p.jump();
    advance(1 / 90, { y: 1 });
    assert.equal(p.state, "vault");
    assert.equal(p.hop.climb, climb);
    let high = p.y,
      time = 0;
    while (p.hop && time < 3) {
      advance(1 / 90, { y: 1 });
      high = Math.max(high, p.y);
      time += 1 / 90;
    }
    assert.ok(p.z < -2.3, String(p.z));
    assert.ok(high > top - 0.7 && high < top, String(high));
    assert.ok(climb ? time > 0.9 : time < 0.75, String(time));
    assert.ok(Math.abs(p.y) < 0.1);
  }
});
test("a jump far from a fence or at a fence too tall to climb stays a jump", () => {
  const { p, walls, advance } = session();
  walls.add([-5, -2], [5, -2], 0.05, false).top = 2.2;
  advance(1, { y: 1 });
  p.jump();
  advance(1.5, { y: 1 });
  assert.ok(p.z > -2);
  const far = session();
  far.walls.add([-5, -6], [5, -6], 0.05, false);
  far.p.jump();
  far.advance(1 / 90, {});
  assert.equal(far.p.state, "jump");
});
test("a knock pushes a player away and fades", () => {
  const { p, advance } = session();
  p.knock(0, 1, 2.5);
  advance(1, {});
  assert.ok(p.z < -0.25 && p.z > -0.5, String(p.z));
  const z = p.z;
  advance(1, {});
  assert.ok(Math.abs(p.z - z) < 0.01);
});
test("four hits knock a player down until they stand at full health", () => {
  const { p, advance } = session();
  for (let i = 0; i < 3; i++) assert.equal(p.hurt(25), false);
  assert.equal(p.health, 25);
  assert.equal(p.hurt(25), true);
  assert.equal(p.state, "down");
  assert.equal(p.jump(), false);
  const x = p.x;
  advance(1, { y: 1, run: true });
  assert.equal(p.x, x);
  advance(Player.downTime, {});
  assert.equal(p.down, 0);
  assert.equal(p.health, 100);
  assert.notEqual(p.state, "down");
});
test("health returns after five quiet seconds", () => {
  const { p, advance } = session();
  p.hurt(50);
  advance(4, {});
  assert.equal(p.health, 50);
  advance(3, {});
  assert.ok(p.health > 60);
});
test("a rider turns to the deck's heading while walking up to a Lime", () => {
  const { p, advance } = session();
  const deck = { x: 1.2, z: 0, angle: Math.PI / 2 };
  p.mount(deck);
  advance(p.mountWalk + 0.55);
  assert.equal(p.state, "coast");
  assert.ok(Math.abs(Math.sin(p.angle - deck.angle)) < 0.01);
  assert.ok(Math.hypot(p.x - deck.x, p.z - deck.z) < 0.01);
});
