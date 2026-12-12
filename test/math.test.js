import assert from "node:assert/strict";
import test from "node:test";
import { Player, Walls, groundY } from "../src/motion.js";
import { mcDoors, first } from "../src/mc-floor.js";
import {
  linkWalls,
  linkProfile,
  upperLabel,
  third,
  second,
  lowerTurn,
  turn,
} from "../src/math-link.js";
import { quantumWalls } from "../src/quantum-floor.js";
import { walkBothWays } from "./walk.js";
import { openings } from "../src/openings.js";

test("MC split south hall keeps 1107 under the landing above the west ramp", () => {
  const w = new Walls();
  walkBothWays(w, [
    [62.42, -56.3, 0],
    [62.42, -71.911, first],
    [62.42, -76.4, first],
  ]);
  walkBothWays(w, [
    [64.454, -56.3, 0],
    [64.454, -70.768, second],
    [62.42, -71.911, second],
    [62.42, -76.4, second],
  ]);
  walkBothWays(w, [
    [44.612, -54.425, 0],
    [44.612, -62.411, first],
    [44.612, -76.281, first],
  ]);
  assert.equal(mcDoors[0].banks, 1);
  assert.ok(mcDoors[0].assist);
  assert.equal(openings.find((x) => x.name === "1109").banks, 2);
  assert.equal(openings.find((x) => x.name === "1109").y, first);
});
test("MC 1091 and 2068 share a shaft with separate landings", () => {
  const w = new Walls();
  linkWalls(w);
  walkBothWays(
    w,
    [
      [38.025, -81.543, first],
      [38.02, -76.656, first],
      [31.783, -76.649, lowerTurn],
      [31.783, -79.109, lowerTurn],
      [37.613, -79.109, second],
      [37.621, -76.618, second],
      [31.812, -76.618, turn],
      [31.807, -79.071, turn],
      [38.121, -79.084, third],
      [38.164, -73.963, third],
      [34.465, -73.935, third],
      [34.44, -56.171, 5.087],
      [34.435, -36.202, 4.01],
    ],
    first,
  );
});
test("Behind 1841 the last incline is inside QNC. The route beneath stays level", () => {
  const w = new Walls();
  linkWalls(w);
  quantumWalls(w);
  walkBothWays(
    w,
    [
      [34.464, -71.322, 6.34],
      ...linkProfile.slice(1).map(([z, y]) => [34.464, z, y]),
      [34.487, -34.241, 4.01],
      [5.21, -34.241, 0.055],
    ],
    third,
  );
  assert.equal(groundY(34.437, -48, 0), 0);
  assert.equal(groundY(34.437, -56.31, 0), 0);
  assert.ok(groundY(34.437, -48, 4.26) > 4.44);
  assert.equal(upperLabel(34.437, -56.24, 0), "");
  assert.match(upperLabel(34.437, -56.24, 5.05), /MC 3/);
});
test("The glazed wall and landing guards contain a runner turning into the Math link", () => {
  const p = new Player(),
    w = new Walls();
  linkWalls(w);
  p.place(34.433, -64.427, -Math.PI / 2, 5.589);
  for (let i = 0; i < 90; i++)
    p.step(1 / 90, { x: 0, y: 1, run: true }, Math.PI / 2, w, false);
  assert.ok(p.x > 33.42 && p.x < 33.66);
  assert.ok(p.y > 5.53);
});
