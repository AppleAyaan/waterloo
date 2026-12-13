import assert from "node:assert/strict";
import test from "node:test";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { groundY } from "../src/motion.js";
import { pacGrade } from "../src/pac-grounds.js";
import { axes } from "../src/plan.js";
import { walkBothWays } from "./walk.js";

const { world } = await offlineWorld({ withBuildings: ["PAC", "SLC"] });
const { point } = axes(-97, -206, -0.754);
const panes = [];
world.group.updateMatrixWorld(true);
for (const group of world.group.children) {
  if (group.name !== "PAC" && group.name !== "SLC") continue;
  group.traverseVisible((mesh) => {
    if (mesh.isMesh && mesh.userData.surface) panes.push(mesh);
  });
}

function sightline(from, to, glazed = false) {
  const position = ([u, v, h]) => {
    const [x, z] = point(u, v);
    return new Vector3(x, h, z);
  };
  const origin = position(from);
  const dir = position(to).sub(origin);
  const distance = dir.length();
  const ray = new Raycaster(origin, dir.normalize(), 0, distance);
  ray.layers.enableAll();
  const hits = ray.intersectObjects(panes, false);
  assert.deepEqual(
    hits.map(({ object }) => object.userData.surface),
    glazed ? ["PAC cardio lights"] : [],
    "PAC sightline from " + from + " to " + to,
  );
  for (const { object, face } of hits) {
    const material = object.material;
    assert.equal(material.side, DoubleSide);
    assert.ok(material.transparent && material.opacity < 0.28);
    assert.ok(!material.depthWrite && !object.castShadow);
    // The normal determines which side gets the interior reflection.
    assert.ok(
      face.normal.clone().transformDirection(object.matrixWorld).dot(dir) >
        0.99,
    );
  }
}
test("Neither exterior shell blocks the public PAC East threshold or the raised SLC link", () => {
  for (const v of [-31.68, -29.62, -26.86, -24.33, -21.11])
    for (const y of [0.429, 2.21, 4.118])
      sightline([36.9, v, y], [38.93, v, y]);
  for (const v of [23.13, 24.077, 25.06])
    for (const y of [4.461, 5.73, 6.231])
      sightline([37.621, v, y], [38.776, v, y]);
  for (const u of [38.31, 41.91, 47.91])
    for (const h of [1.611, 5.73]) sightline([u, -20.436, h], [u, -19.693, h]);
});

test("The five cardio bays and their two returns look through one pane at both seated and standing height", () => {
  for (const h of [5.248, 5.728]) {
    for (const v of [
      -14.98, -10.472, -8.593, -2.807, -0.361, 1.204, 10.133, 16.731,
    ])
      sightline([47.6, v, h], [49.6, v, h], true);
    for (const u of [39.518, 42.71, 44.714, 46.914])
      sightline([u, 21.651, h], [u, 22.883, h], true);
  }
});

test("Each of the four rooflights has an opening through the ceiling and its own outward-facing pane", () => {
  for (const v of [-4.46, 1.04, 6.54, 12.04])
    for (const u of [38.639, 39.48, 40.127])
      sightline([u, v + 0.227, 5.723], [u, v + 0.227, 9.014], true);
});

test("Red South treads share the same diagonal at the parking corner", () => {
  for (let i = 0; i <= 11; i++) {
    const step = i / 11,
      u = 44.108 + step * 3.522,
      v = 49.782 - step * 3.522;
    for (const [x, z] of [point(u, v), point(u, 51.077), point(32.11, v)]) {
      assert.ok(Math.abs(groundY(x, z) - step * 1.702) < 0.001);
    }
  }
  assert.equal(pacGrade(...point(22, -2)), undefined);
  assert.equal(pacGrade(...point(38.34, 24.077)), undefined);
});

for (const [label, route] of [
  [
    "South upper doors",
    [
      [25.383, 53, 0],
      [25.383, 44.029, 1.702],
      [25.383, 37.529, 3.527],
    ],
  ],
  [
    "South return and east bank",
    [
      [41.829, 52.559, 0],
      [48.274, 52.559],
      [48.274, 44.421],
      [46.157, 44.421],
      [46.157, 27.453, 1.702],
      [39.152, 27.453, 3.527],
    ],
  ],
  [
    "West double stair",
    [
      [-23.68, 51.028, 0.036],
      [-23.68, 44.134, 1.634],
      [-23.68, 37.494, 3.527],
    ],
  ],
  [
    "North and pool court",
    [
      [-26.67, -56.89],
      [-26.67, -41.05],
      [-17.911, -41.05, 3.527],
      [-17.911, -48.532, 0.752],
      [-15.403, -48.532, 0.752],
      [-15.403, -68.177],
    ],
  ],
  [
    "Hallman walk to the event entrance",
    [
      [-11.451, -76.312],
      [20.11, -76.312],
      [20.11, -54.636],
      [23.724, -48.219],
      [26.678, -48.219],
    ],
  ],
]) {
  test("The PAC approach is continuous in both directions at " + label, () => {
    const worldPath = route.map(([u, v, y]) => [...point(u, v), y]);
    walkBothWays(world.walls, worldPath, groundY(...worldPath[0]));
  });
}
