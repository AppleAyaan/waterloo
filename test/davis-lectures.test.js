import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { davisLocation } from "../src/davis-floor.js";
import {
  lectureDoors,
  floor01,
  ft,
  theatres,
  seats,
  stage,
} from "../src/davis-lecture-floor.js";

const { world, doors } = await offlineWorld();
for (const h of theatres) {
  const walk = (side, path) => {
    const points = path.map(([u, v, y]) => [...ft(h, u, side * v), y]);
    walkBothWays(world.walls, points, floor01, doors);
  };
  for (const side of [-1, 1]) {
    const label =
      h.room + " " + (side === 1 ? "library" : "Tutte Way") + " side";
    const entry = [
      [-5.25, 9.444, floor01],
      [-0.887, 9.444],
      [-0.887, 3.848],
      [0.916, 3.848],
    ];
    test(label + " both pairs via the centre aisle to the board", () => {
      walk(side, [...entry, [0.916, 0], [15.437, 0, stage], [15.437, 4.001]]);
      assert.match(
        davisLocation(...ft(h, 15.437, 0), stage),
        new RegExp(h.room),
      );
    });
    test(label + " side aisle clear of desk and stage hardware", () =>
      walk(side, [
        ...entry,
        [0.918, 7.604],
        [2.351, 9.858],
        [4.72, 10.061],
        [6.012, 9.352],
        [9.404, 9.031],
        [10.823, 9.063],
        [13.041, 8.16],
        [14.601, 7.134],
        [15.721, 6.71],
        [15.432, 3.691],
      ]),
    );
    if (side === 1)
      test(h.room + " rear aisle connects all four pairs", () =>
        walk(side, [
          ...entry,
          [0.924, 0],
          [0.911, -3.842],
          [-0.887, -3.842],
          [-0.887, -9.444],
          [-4.85, -9.444],
        ]),
      );
  }
}
test("Two independent lobbies per theatre and two manual door sets per lobby", () => {
  assert.equal(lectureDoors.length, 8);
  for (const d of lectureDoors) {
    assert.equal(d.internal, true);
    assert.equal(d.angle, 0);
    assert.equal(d.swing, Math.sign(d.z + 128.665));
  }
  assert.equal(2 * seats.reduce((a, b) => a + b), 250);
});
