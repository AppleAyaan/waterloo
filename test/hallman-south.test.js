import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import { hFrame } from "../src/hallman-floor.js";
import { westDoor, southDoors } from "../src/hallman-south-floor.js";
import { cafe, passage } from "../src/health-levels.js";
import {
  sunRows,
  seminarTables,
  seminarChairs,
  wheelchairs,
} from "../src/hallman-south-seats.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["AHS", "BMH", "LHI", "PAC"],
});
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const join = [-10.463, 26.561, cafe];
const landing = [-30.364, 26.56, cafe];
const routes = [
  [
    "EXP 1836 across 1653 to Matthews Hall by 1654",
    [
      [-35.46, -2.266, cafe],
      [-35.484, 0.628, cafe],
      [-35.445, 4.431],
      [-30.435, 4.561],
      [-30.426, 18.413],
      landing,
      [-26.293, 26.562],
      [-22.071, 26.564],
      join,
      [-10.457, 6.994],
      [-10.422, -1.273],
      [-8.814, -1.294],
      [-8.519, -2.294],
      [-6.757, -2.441],
      [-6.78, -4.847, cafe],
    ],
  ],
  [
    "Lounge 1656 and seminar 1633",
    [
      [-10.467, 16.746, cafe],
      [-10.416, 8.63],
      [-13.615, 8.635],
      [-13.442, 4.083],
      [-13.48, 1.961, cafe],
    ],
  ],
  [
    "The court off the Fireplace Lounge",
    [
      [-10.458, 3.392, cafe],
      [-12.753, 3.377],
      [-13.614, 4.121],
      [-15.41, 4.164],
      [-17.729, 4.188],
      [-19.439, 5.281, cafe],
    ],
  ],
  [
    "Sun Life Auditorium, west door to east door via both aisles",
    [
      [-10.464, 6.917, cafe],
      [-8.787, 6.951],
      [-8.739, 8.442],
      [-8.695, 9.817],
      [-8.785, 10.161],
      [-8.779, 11.03, cafe],
      [-8.781, 18.699, passage],
      [-8.713, 19.351],
      [-1.288, 19.328, passage],
      [-1.278, 11.067, cafe],
      [-1.282, 10.213],
      [-1.368, 9.634],
      [-1.382, 8.337],
      [-1.304, 7.019, cafe],
    ],
  ],
  [
    "Stage to podium and lift",
    [
      [-8.762, 19.399, passage],
      [-8.217, 20.811],
      [-5.147, 21.249],
      [-3.025, 21.446, passage],
    ],
  ],
  [
    "Matthews 1401 to 1657",
    [
      [25.687, -2.004, cafe],
      [25.703, 2.589],
      [25.702, 6.903],
      [19.859, 6.81],
      [-10.433, 6.882, cafe],
    ],
  ],
  [
    "Kitchen 1623 from the green",
    [
      [8.626, 15.089, 0],
      [6.276, 15.075, cafe],
    ],
  ],
  [
    "Stair L from 1655 to lower 0608",
    [
      join,
      [-6.238, 26.547],
      [-4.912, 26.391],
      [-4.905, 24.851],
      [-5.121, 24.859, cafe],
      [-10.379, 24.855, passage],
      [-10.6, 22.68],
      [-17.599, 22.62, passage],
    ],
  ],
  [
    "Stair K to the doors below the walk",
    [
      landing,
      [-30.282, 30.573],
      [-30.205, 34.426],
      [-31.346, 34.384, cafe],
      [-31.34, 30.263, passage],
      [-30.784, 30.253],
      [-29.259, 30.274],
      [-29.263, 27.851],
      [-23.646, 27.907, passage],
    ],
  ],
  [
    "Manulife from 1601 via 1661",
    [
      [-35.501, 1.961, cafe],
      [-38.218, 2.169],
      [-38.358, 0.804],
      [-39.552, 0.791],
      [-40.982, 0.791],
      [-42.915, 0.796, cafe],
    ],
  ],
  [
    "Manulife main studio and assessment area",
    [
      [-45.001, -3.174, 0],
      [-44.977, -1.251],
      [-48.259, -0.983],
      [-59.992, -1.106],
      [-61.445, -1.147],
      [-65.118, -0.967],
      [-67.001, 0.283],
      [-67.082, 6.912, cafe],
    ],
  ],
  [
    "1606 assessment room from 1651",
    [
      [-30.438, 14.204, cafe],
      [-30.425, 10.833],
      [-32.645, 10.833, cafe],
    ],
  ],
];
const worldPoint = ([u, v, y]) => [...hFrame.point(u, v), y];
for (const [name, pts] of routes)
  test("Hallman South · " + name, () => {
    for (let i = 0; i < 90 * 9; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, pts.map(worldPoint), pts[0][2], doors);
  });

function audit([x, z, h], points, grade = false) {
  let y = groundY(x, z, h);
  for (const [u, v] of points) {
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.093);
    for (let i = 0; i <= n; i++) {
      const a = x + (i / n) * (u - x),
        b = z + (i / n) * (v - z);
      const h1 = groundY(a, b, y),
        at = [a, b, h1].map((n) => n.toFixed(3)).join(", ");
      const p = new Vector3(a, h1 + 0.215, b);
      const top = cast([fixed], new Raycaster(p, up, 0.013, 1.681));
      p.y = h1 + (grade ? 0.052 : 0.214);
      const floor = cast(
        [fixed],
        new Raycaster(p, down, 0, grade ? 0.104 : 0.43),
      );
      assert.ok(floor, "No floor at " + at);
      assert.ok(!top, "Overhead obstruction at " + at);
      if (grade) assert.ok(Math.abs(h1 - y) < 0.09, "Grade seam at " + at);
      y = h1;
    }
    x = u;
    z = v;
  }
}
test("Both sets of stairs and every door in Hallman South have support and clearance", () => {
  for (const d of [...southDoors, westDoor]) {
    const q = (l) => [
      d.x + Math.sin(d.angle) * l,
      d.z + Math.cos(d.angle) * l,
      d.y,
    ];
    const [a, b] = [q(-0.492), q(0.492)].map((p) =>
      d === westDoor ? p : worldPoint(p),
    );
    audit(a, [b]);
  }
  for (const [, pts] of routes) {
    const [a, ...path] = pts.map(worldPoint);
    audit(a, path);
  }
});

test("The PAC and Hallman paths meet without gaps along the garden and underpass", () => {
  for (const [x, z, u, v] of [
    [-76.41, -304, -76.41, -275],
    [-79, -303, -38.365, -303],
    [-79, -282, -48, -282],
    [-48, -287, -48, -268],
    [-45, -264, -32.167, -264],
    [-37.094, -260.963, 5.021, -260.963],
    [-44.281, -285.287, -44.281, -270.762],
    [-23.35, -299.19, -23.35, -261.441],
    [-24.273, -297.397, -23.804, -272.52],
    [-22.325, -297.294, -21.716, -272.616],
    [-18.61, -270.633, -17.73, -261.758],
    [8.975, -285.641, 8.975, -262.058],
    [-2.292, -276.927, -2.292, -262],
    [-3.701, -271.876, 6.265, -271.876],
    [-31.912, -263.273, -33.713, -269.124],
    [-39.148, -267.609, -39.148, -261.667],
  ])
    audit([x, z, 0], [[u, v]], true);
  // Existing tree locations at the BMH Green edge.
  for (const [x, z] of [
    [-15.8, -261.41],
    [-0.39, -263.11],
    [7.06, -273.65],
  ])
    audit([x, z, 0], [[x + 0.094, z]], true);
});

test("There is one 1653 bridge and the roof over 1657 closes beside the auditorium", () => {
  const [x, z] = hFrame.point(-22.387, 27.967);
  assert.ok(
    !cast([fixed], new Raycaster(new Vector3(x, 3.927, z), up, 0.04, 5.94)),
  );
  const [a, b] = hFrame.point(-8.921, 7.266);
  assert.ok(
    cast([fixed], new Raycaster(new Vector3(a, 1.621, b), up, 0.98, 1.731)),
  );
});

test("Sun Life and 1633 follow the published seating and table counts", () => {
  assert.equal(sunRows.flatMap((r) => r.seats).length, 93);
  assert.equal(wheelchairs.length, 2);
  assert.equal(seminarTables.length, 8);
  assert.equal(seminarChairs.length, 20);
});

test("Clear panes look out to the lower walk, service court and BMH Green", () => {
  for (const [asset, x, y, z, a, b] of [
    ["LHI", -24.818, 1.723, 26.474, -24.818, 28.484],
    ["LHI", -24.991, 1.795, 26.392, -24.991, 24.75],
    ["LHI", -67.452, 1.869, 10.6, -67.452, 12.5],
    ["LHI", -43.16, 1.845, 10.6, -43.16, 12.5],
    ["BMH", -6.227, 1.756, 26.146, -6.227, 28.442],
    ["BMH", -18.465, 1.717, 0.94, -19.817, 0.94],
  ]) {
    const [wx, wz] = hFrame.point(x, z),
      [px, pz] = hFrame.point(a, b);
    const p = new Vector3(wx, y, wz),
      d = new Vector3(px - wx, 0, pz - wz);
    const ray = new Raycaster(p, d.clone().normalize(), 0.002, d.length());
    ray.layers.enableAll();
    const hits = ray.intersectObject(world.group.getObjectByName(asset), true);
    const at = "from " + [x, y, z].join(", ");
    assert.deepEqual(
      hits.map((h) => h.object.userData.surface),
      ["Science vision"],
      at,
    );
    const { face, object } = hits[0];
    assert.ok(
      object.material.transparent &&
        !object.material.depthWrite &&
        object.material.opacity < 0.25,
      at,
    );
    assert.ok(
      face.normal
        .clone()
        .transformDirection(object.matrixWorld)
        .dot(d.normalize()) > 0.96,
      at,
    );
  }
});
