import { walkBothWays } from "./walk.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Player, Walls, groundY } from "../src/motion.js";
import {
  scienceWalls,
  scienceFloors,
  scienceStairs,
} from "../src/science-floor.js";
import { stairCores } from "../src/stc-floors.js";
import { scienceRoutes } from "../scripts/science-routes.js";
import { snapshot, validSnapshot } from "../src/session.js";

const [lo, g] = scienceFloors;
const walls = new Walls();
scienceWalls(walls);
const roundTrip = (route, initial = g) => walkBothWays(walls, route, initial);
for (const [name, path] of scienceRoutes) {
  test(name + " in both directions with the leaves held open", () =>
    roundTrip(path, path[0][2]),
  );
}
test("The B2 ground passage is independent of the QNC and NH bridges", () => {
  roundTrip([
    [-33, 27.372],
    [38.101, 27.372],
    [38.101, 43.262],
    [39.639, 43.262],
    [39.639, 47.697],
  ]);
  roundTrip([
    [41.657, 15],
    [41.657, 19.093],
    [38.151, 19.093],
    [38.151, 43.262],
    [39.639, 43.262],
    [39.639, 47.697],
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
      [5.011, 44.478, lo],
      [5.011, 47.538, lo],
    ],
    lo,
  );
});
test("Six avatars can occupy different levels of one STC cross section", () => {
  for (const y of scienceFloors) {
    const p = new Player();
    p.place(30.125, 59.754, 0, y);
    const s = snapshot(p, "world");
    assert.ok(validSnapshot(s));
    assert.equal(s[9], y);
    assert.equal(groundY(p.x, p.z, p.y), y);
    s[9] = Infinity;
    assert.ok(!validSnapshot(s));
  }
});
for (const c of stairCores) {
  test("STC " + c.name + " stair returns to every drawing landing", () => {
    const path = [];
    for (const f of c.legs)
      path.push(
        [...f.at(-0.723, 0), f.low],
        [...f.at(f.run + 0.723, 0), f.high],
      );
    roundTrip(path, c.legs[0].low);
  });
}
test("A player running sideways cannot cross a stair railing", () => {
  for (const f of scienceStairs) {
    const [x, z] = f.at(f.run / 2, 0),
      y = f.surface(f.run / 2);
    for (const yaw of [f.angle, f.angle + Math.PI]) {
      const p = new Player();
      p.place(x, z, yaw, y);
      for (let i = 0; i < 140; i++)
        p.step(1 / 90, { x: 0, y: 1, run: true }, yaw, walls, false);
      assert.ok(Math.hypot(p.x - x, p.z - z) < f.width / 2 - 0.3);
      assert.ok(Math.abs(p.y - f.tread(p.x, p.z)) < 0.001);
    }
  }
});
