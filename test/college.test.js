import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { groundY } from "../src/motion.js";
import { byId, arrival } from "../src/places.js";
import { cgr, collegeLevel } from "../src/college-halls.js";

const codes = ["CGR"];
const { world, doors } = await offlineWorld({ withBuildings: codes });
const clear = modelClearance(world, codes);
function walk(site, points) {
  const path = points.map(([u, v, y]) => {
    const [x, z] = site.frame.point(u, v);
    return [x, z, y ?? groundY(x, z)];
  });
  walkBothWays(world.walls, path, path[0][2], doors);
  clear(path, (x, z, h) => !!collegeLevel(x, z, h, true));
}
const lower = -3.022,
  dining = 0.283,
  deck = 0.251,
  chapel = 3.703;
const pit = [
  [13.415, 70.216, lower],
  [13.415, 74.318, lower],
  [13.415, 81.228, dining],
  [13.415, 83.228, dining],
];
test("Grebel · campus walk to the gallery over the entrance", () => {
  const { x, z } = arrival(byId.CGR);
  assert.equal(cgr.doors.length, 6);
  walk(cgr, [cgr.frame.local(x, z), [16.665, 70.216, lower], ...pit]);
});
test("Grebel · parking portal, reception and the residence gallery", () => {
  walk(cgr, [
    [-3.609, 118.52],
    [-2.098, 110.109, dining],
    [-1.304, 105.603, dining],
    [-1.304, 100.829, dining],
    [8.41, 100.829, dining],
    [12.31, 96.399, dining],
    [13.415, 83.228, dining],
    [11.291, 82.365, dining],
    [11.331, 69.379, dining],
    [12.883, 63.694, dining],
  ]);
});
test("Grebel · dining room up to the chapel and ramp", () => {
  walk(cgr, [
    [12.997, 56.228, dining],
    [12.997, 44.129, dining],
    [16.383, 44.129, dining],
    [16.383, 42.641, dining],
    [16.383, 36.772, chapel],
    [16.383, 27.254, chapel],
    [21.237, 27.254, chapel],
    [16.921, 27.254, chapel],
    [16.921, 22.762, chapel],
    [16.921, 16.22],
  ]);
});
for (const v of [49.76, 63.695])
  test("Grebel · patio door at " + v, () => {
    walk(cgr, [
      [12.857, v - 0.81, dining],
      [15.577, v - 0.81, dining],
      [17.82, v, dining],
      [21.712, v, deck],
      [26.48, v, deck],
    ]);
  });
test("Grebel · north patio door and stair foot", () => {
  walk(cgr, [
    [20.444, 42, deck],
    [20.444, 37.637, dining],
    [18.398, 37.637, dining],
    [18.398, 44.486, dining],
    [16.383, 44.129, dining],
  ]);
});
