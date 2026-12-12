import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { dcDoors } from "../src/davis-floor.js";
import { southPoint } from "../src/davis-south.js";

const { world, doors } = await offlineWorld();
const routes = [
  [
    "1812 exterior and both inner banks to 1830",
    [
      [237.915, 23],
      [237.915, 17.797],
      [236.08, 16.742],
      [235.562, 16.686],
      [235.562, -5.6, 0.046],
    ],
  ],
  [
    "1701 to the 1830 corridor beside the piers",
    [
      [231.497, 24],
      [231.488, 16.663],
      [235.91, 16.603],
      [235.962, -5.741, 0.046],
    ],
  ],
  [
    "1812 exterior through both flights and the upper 2812 landing",
    [
      [237.919, 23],
      [237.859, 20.449, 0.046],
      [242.175, 20.449, 2.138],
      [242.175, 19.116, 2.138],
      [237.124, 19.116, 4.23],
      [234.997, 19.116, 4.23],
    ],
  ],
];
for (const [name, path] of routes) {
  test(name, () => walkBothWays(world.walls, path, 0, doors));
}
test("The whole right leaf of 1830 clears the corner pier", () => {
  const d = dcDoors.find((d) => d.name === "1830");
  const [x] = southPoint(500, 600);
  assert.ok(d.x + d.clear / 2 + 0.06 < x - 0.256);
});
test("The office approach 2836A has two opposing doors separate from stair 2811", () => {
  const doors = dcDoors.filter((d) => d.name === "2836A");
  assert.deepEqual(
    doors.map((d) => d.swing),
    [-1, 1],
  );
  assert.ok(doors.every((d) => d.single && d.hinge === 1 && d.y === 4.23));
  assert.ok(doors[0].x + doors[0].clear < doors[1].x - doors[1].clear);
});
