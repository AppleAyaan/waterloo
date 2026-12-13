import test from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import {
  quantumWalls,
  qLevels,
  qDoors,
  qStairs,
  westAisles,
  half,
} from "../src/quantum-floor.js";
import { scienceWalls } from "../src/science-floor.js";
import { qHalls } from "../src/quantum-classrooms.js";
import { walkBothWays } from "./walk.js";
const [conc, g, up] = qLevels;
const walls = new Walls();
quantumWalls(walls);
scienceWalls(walls);
const both = (points, level = g) => walkBothWays(walls, points, level);
test("QNC west, north, east and B2 doors keep their approaches", () => {
  assert.equal(qDoors.filter((d) => !d.internal).length, 4);
  both([
    [-51.42, -33.064],
    [-24.303, -33.064],
    [-24.303, -39.44],
    [-23.941, -51.9],
    [-23.941, -67.29, 0.618],
    [-23.3, -79.64],
  ]);
  both([
    [35.321, -49.62],
    [35.321, -32.03, g],
    [38.843, -31.47],
    [38.843, 14.7, 0],
  ]);
});
test("QNC ground, gallery and B2 bridge elevations remain distinct", () => {
  for (const f of qStairs) {
    for (let i = 0; i < 101; i++) {
      const u = (i * f.run) / 100;
      const h = f.surface(u);
      assert.ok(Math.abs(groundY(...f.at(u, 0), h) - h) < 0.002);
    }
  }
  both([
    [5, -32.193],
    [17.006, -32.193, conc],
    [28, -32.193, conc],
  ]);
  both([
    [5, -34.298],
    [20.476, -34.298, up],
    [38.142, -34.298, up],
    [38.142, 22.59, up],
  ]);
});
test("1822 turns on a half landing between the IQC lobby and gallery", () => {
  both([
    [-1.11, -34.13],
    [-1.11, -38.46],
    [-5.056, -38.46],
    [-5.056, -45.443, half],
    [-3.158, -45.443, half],
    [-3.158, -39.061, up],
    [-1.091, -39.061, up],
    [-1.091, -35.841, up],
  ]);
});
test("Each 0101 aisle meets the stage at its lower end", () => {
  for (const z of westAisles)
    both([
      [-40.093, z],
      [-50.913, z, -3.073],
    ]);
});
test("Each teaching room has a continuous centre aisle between its 123 chairs", () => {
  for (const r of qHalls) {
    assert.equal(
      r.banks.flat().reduce((a, c) => a + c),
      123,
    );
    for (const [l, right] of r.entries) {
      const x = (l + right) / 2;
      both(
        [
          [x, -30.547],
          [x, -26.495],
          [r.mid, -26.495],
          [r.mid, -17.88, r.y + 0.9],
        ],
        r.y,
      );
    }
  }
});
