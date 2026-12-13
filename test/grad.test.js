import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import {
  gradFrame,
  gradLevel,
  gradLocation,
  gradDoors,
  gradSeatNear,
} from "../src/grad-floor.js";
import { groundY } from "../src/motion.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["GH", "RCH", "DWE", "SCH", "SouthRing"],
});
const check = modelClearance(world, ["GH"]);
const A = 3.982,
  B = 7.266;
const onHill = (u, v) => groundY(...gradFrame.point(u, v));
function route(name, path, inside) {
  test("GH · " + name, () => {
    const points = path.map(([u, v, h]) => [...gradFrame.point(u, v), h]);
    walkBothWays(world.walls, points, points[0][2], doors);
    check(points, inside);
  });
}
route(
  "East entry",
  [
    [18.419, 13.639, onHill(18.419, 13.639)],
    [14.981, 13.639, A],
    [14.981, 15.237, A],
    [12.73, 15.237, A],
    [9.819, 14.95, A],
    [8.405, 14.868, A],
  ],
  (x, z) => gradFrame.local(x, z)[0] < 17.123,
);
route(
  "Rear event door",
  [
    [-2.81, 7.977, onHill(-2.81, 7.977)],
    [4.941, 7.977, A],
    [4.953, 9.501, A],
    [7.314, 9.501, A],
  ],
  (x, z) => gradFrame.local(x, z)[0] > 0.019,
);
route("U stair to the patio", [
  [6.644, 9.659, A],
  [6.666, 5.843, 4.9203],
  [9.443, 5.854, 6.3277],
  [9.443, 8.113, B],
  [3.924, 8.016, B],
]);
route("Lounge and boardroom", [
  [9.443, 8.11, B],
  [9.414, 13.914, B],
  [10.94, 14.56, B],
  [11.193, 16.367, B],
]);
route(
  "Fire escape",
  [
    [3.475, 22.032, onHill(3.475, 22.032)],
    [11.463, 22.032, B],
    [11.463, 19.452, B],
  ],
  (x, z) => gradFrame.local(x, z)[0] > 4.285,
);
test("GH · Two stairs down to SCH service courtyard", () => {
  const points = [
    [210.613, 271.311, groundY(210.613, 271.311)],
    [219.458, 271.311],
    [221.803, 271.647],
    [225.606, 275.985],
  ];
  walkBothWays(world.walls, points, points[0][2], doors);
});
test("GH · Upper level and lower level have independent rooms", () => {
  assert.equal(gradDoors.length, 11);
  const p = gradFrame.point(3.924, 8.016);
  assert.equal(gradLocation(...p, A), "GH 112");
  assert.equal(gradLocation(...p, B), "Graduate House · Roof patio");
  assert.equal(gradLevel(...p, B), B);
  assert.ok(gradSeatNear(...gradFrame.point(13.145, 13.65), A));
});

route(
  "South service entry",
  [
    [3.64, 20.795, onHill(3.64, 20.795)],
    [8.061, 20.795, A],
    [8.061, 19.069, A],
    [9.951, 19.069, A],
  ],
  (x, z) => gradFrame.local(x, z)[0] > 4.435,
);
test("GH · From the Wright west walk to South Campus Hall", () => {
  const points = [
    [188.931, 245.878, groundY(188.931, 245.878)],
    [181.673, 243.25],
    [181.673, 270.1],
    [183.09, 284],
    [183.097, 296.89],
  ];
  walkBothWays(world.walls, points, points[0][2], doors);
});
