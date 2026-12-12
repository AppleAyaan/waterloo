import test from "node:test";
import assert from "node:assert/strict";
import { Player, Walls, groundY } from "../src/motion.js";
import {
  scienceWalls,
  scienceFloors,
  scienceStairs,
} from "../src/science-floor.js";
import { snapshot, validSnapshot } from "../src/session.js";

const [lo, g, m, t] = scienceFloors;
const walls = new Walls();
scienceWalls(walls);
function roundTrip(route, initial = g) {
  const p = new Player();
  const [a, b] = route[0];
  p.place(a, b, Math.atan2(route[1][0] - a, route[1][1] - b), initial);
  for (const [x, z, y] of [
    ...route.slice(1),
    ...route.slice(0, -1).reverse(),
  ]) {
    const distance = () => Math.hypot(p.x - x, p.z - z);
    for (let i = 0; i < 2200 && distance() > 0.062; i++) {
      const before = p.y;
      p.step(
        1 / 90,
        { x: 0, y: 1, run: true },
        Math.atan2(p.x - x, p.z - z),
        walls,
        false,
      );
      assert.ok(
        Math.abs(p.y - before) < 0.06,
        `jump at ${p.x}, ${p.z} from ${before} to ${p.y}`,
      );
    }
    assert.ok(distance() < 0.063, `stuck at ${p.x},${p.y},${p.z} to ${x},${z}`);
    if (y !== undefined)
      assert.ok(
        Math.abs(p.y - y) < 0.062,
        `wrong floor at ${x}, ${z} (${p.y}, expected ${y})`,
      );
  }
}
test("STC Ring Road to both south exits and the museum staircase", () => {
  roundTrip([
    [-34, 47.95],
    [-15, 47.95],
    [-15, 51.56],
    [42.128, 51.56],
    [42.128, 83.31],
    [44.571, 83.31],
    [44.571, 98, 0],
  ]);
  roundTrip([
    [21.294, 92],
    [21.294, 78.95],
    [25.708, 78.95],
    [25.708, 51.493],
    [37.98, 51.493],
  ]);
  roundTrip([
    [-31, 45.609],
    [-14.351, 45.609],
    [-14.351, 44.961],
    [-1.459, 44.961, lo],
    [19.011, 44.961, lo],
    [19.011, 52.117, lo],
  ]);
});
test("STC stairs, mezzanine lobbies and both bridges form a continuous three-floor route", () => {
  roundTrip([
    [-4.164, 51.604],
    [-1.121, 51.604],
    [-1.121, 47.748],
    [10.39, 47.748, m],
    [10.39, 51.694, m],
    [38.139, 51.694, m],
    [38.139, 9.35, m],
  ]);
  roundTrip([
    [-1.125, 47.74],
    [10.39, 47.74, m],
    [21.605, 47.74, t],
    [21.605, 51.406, t],
    [33.809, 51.406, t],
    [33.809, 64.974, t],
    [-6.137, 64.974, t],
    [-6.831, 69.316, t],
    [-15.459, 81.372, t],
  ]);
});
test("B2 ground passage, beneath QNC and NH, remains independent of the bridges", () => {
  roundTrip([
    [-33, 28.32],
    [38.101, 28.32],
    [38.101, 47.785],
  ]);
  roundTrip([
    [38.151, 15],
    [38.151, 46.991],
  ]);
  roundTrip([
    [29.64, 12.567, 0],
    [42.193, 12.567, 0],
  ]);
  roundTrip([
    [-18.01, 70.948, 0],
    [-4.816, 80.138, 0],
  ]);
  roundTrip(
    [
      [6.265, 44.478, lo],
      [6.265, 53.472, lo],
    ],
    lo,
  );
});
test("STC 1012 aisles reach the rear doors, then return to the atrium", () => {
  for (const x of [3.92, 10.42, 16.92]) {
    const entry = x > 10.42 ? 19.683 : 0.445;
    roundTrip([
      [entry, 51.82],
      [entry, 56.436],
      [x, 56.436],
      [x, 69.403, m],
      [10.42, 69.403, m],
      [10.42, 73.36, m],
    ]);
  }
});
test("two avatars at the same coordinates can be on separate storeys", () => {
  for (const y of [lo, g, m, t]) {
    const p = new Player();
    p.place(25.71, 51.831, 0, y);
    const s = snapshot(p, "world");
    assert.ok(validSnapshot(s));
    assert.equal(s[9], y);
    assert.equal(groundY(p.x, p.z, p.y), y);
    s[9] = Infinity;
    assert.ok(!validSnapshot(s));
  }
});
test("the player cannot walk off a stair through a railing", () => {
  for (const f of scienceStairs) {
    const [x, z] = f.at(f.run / 2, 0),
      y = f.surface(f.run / 2);
    const p = new Player();
    Object.assign(p, { x, z, y });
    for (let i = 0; i < 140; i++)
      p.step(1 / 90, { x: 0, y: 1, run: true }, -Math.PI, walls, false);
    assert.ok(Math.abs(p.z - z) < f.width / 2 - 0.3);
    assert.ok(Math.abs(p.y - y) < 0.001);
  }
});
