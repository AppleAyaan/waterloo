import assert from "node:assert/strict";
import test from "node:test";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { groundY } from "../src/motion.js";
import { pacGrade, pacCut } from "../src/pac-grounds.js";
import { onPlan, axes } from "../src/plan.js";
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
  for (const v of [-33.205, -31.68, -29.62, -26.86, -24.33, -21.11])
    for (const y of [0.829, 2.21, 3.387])
      sightline([36.9, v, y], [38.93, v, y]);
  for (const v of [21.813, 22.7, 23.56])
    for (const y of [0.814, 1.667, 2.724, 3.471])
      sightline([37.621, v, y], [38.776, v, y]);
  for (const u of [38.31, 41.91, 47.91])
    for (const h of [1.301, 2.894]) sightline([u, -20.436, h], [u, -19.693, h]);
});

test("The five cardio bays and their two returns look through one pane at both seated and standing height", () => {
  for (const h of [1.809, 2.319]) {
    for (const v of [
      -14.98, -10.472, -8.593, -2.807, -0.361, 1.204, 10.133, 16.731,
    ])
      sightline([47.6, v, h], [49.6, v, h], true);
    for (const u of [39.518, 42.71, 44.714, 46.914])
      sightline([u, 20.64, h], [u, 21.478, h], true);
  }
});

test("Each of the four rooflights has an opening through the ceiling and its own outward-facing pane", () => {
  for (const v of [-4.46, 1.04, 6.54, 12.04])
    for (const u of [38.639, 39.48, 40.127])
      sightline([u, v + 0.227, 2.319], [u, v + 0.227, 9.014], true);
});

test("Red South treads share the same diagonal at the parking corner", () => {
  for (let i = 0; i <= 11; i++) {
    const step = i / 11,
      u = 44.108 + step * 3.522,
      v = 49.782 - step * 3.522;
    for (const [x, z] of [point(u, v), point(u, 51.077), point(32.11, v)]) {
      assert.ok(Math.abs(groundY(x, z) + 2.835 - step * 1.702) < 0.001);
    }
  }
  assert.equal(pacGrade(...point(22, -2)), undefined);
  assert.equal(pacGrade(...point(38.34, 24.077)), -1.133);
});

test("Activity room and pool gallery openings stay clear of the shell", () => {
  for (const h of [-1.397, -0.813])
    for (const v of [11.143, 13.791, 16.044, 18.711])
      sightline([48.665, v, h], [49.512, v, h], true);
  for (const h of [-2.26, -1.303, -0.431])
    for (const v of [-39.923, -39.478, -39.086])
      sightline([17.328, v, h], [18.218, v, h]);
  for (const h of [1.55, 2.684, 3.214])
    for (const v of [-37.18, -36.72, -36.21]) {
      sightline([-14.16, v, h], [-12.123, v, h]);
      sightline([17.121, v, h], [19.43, v, h]);
    }
});

test("The ground cut includes the lower wings, pool lane and sunken car park", () => {
  for (const p of [
    [53, -5],
    [49, 15],
    [20, -43],
    [0, -46],
    [-15, -43],
    [-22, 46],
    [12, 61],
    [23, 65],
  ]) {
    const [x, z] = point(...p);
    assert.ok(onPlan(x, z, pacCut), p.join(","));
    const ray = new Raycaster(
      new Vector3(x, 0.161, z),
      new Vector3(0, -1, 0),
      0,
      0.25,
    );
    ray.layers.enableAll();
    const lawn = ray
      .intersectObject(world.group, true)
      .filter((o) => Math.abs(o.point.y + 0.018) < 0.001);
    assert.equal(lawn.length, 0, "lawn through " + p);
  }
});

for (const [label, route] of [
  [
    "South upper doors",
    [
      [25.383, 53, -2.802],
      [25.383, 44.029, -1.133],
      [25.383, 37.529, 0.692],
    ],
  ],
  [
    "South return and east bank",
    [
      [41.829, 52.559, -2.802],
      [48.274, 52.559],
      [48.274, 44.421],
      [46.157, 44.421],
      [46.157, 27.453, -1.133],
      [39.152, 27.453, 0.692],
    ],
  ],
  [
    "West double stair",
    [
      [-23.68, 51.028, -2.799],
      [-23.68, 44.134, -1.201],
      [-23.68, 37.494, 0.692],
    ],
  ],
  [
    "North and pool court",
    [
      [-26.67, -56.89],
      [-26.67, -41.05],
      [-17.911, -41.05, 0.692],
      [-17.911, -48.532, -2.083],
      [-15.403, -48.532, -2.083],
      [-15.403, -42.55],
      [-15.403, -48.532, -2.083],
      [-15.403, -68.177],
    ],
  ],
  [
    "Hallman walk to the event entrance",
    [
      [-11.451, -76.312],
      [20.11, -76.312],
      [20.11, -54.636],
      [21.94, -50.739],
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

test("The PAC 3 landings and stair flights clear all four sloping roofs", () => {
  // The two flights meet at the inside corner of 3808. Follow the
  // corresponding stairs through 3807, 3806 and 3809 as well.
  const paths = [
    [
      [24.135, -30.092, 0.692],
      [24.135, -27.337, 2.282],
      [24.135, -24.582, 3.871],
      [23.824, -22.817, 3.871],
      [23.824, -20.713, 3.871],
      [21.388, -18.276, 3.871],
    ],
    [
      [32.692, -22.012, 0.692],
      [29.926, -22.012, 2.282],
      [27.159, -22.012, 3.871],
      [25.099, -21.272, 3.871],
      [23.447, -20.713, 3.871],
    ],
  ];
  for (const west of [false, true])
    for (const south of [false, true])
      for (const path of paths) {
        let previous;
        for (const [x, z, feet] of path) {
          const u = west ? 4.86 - x : x;
          const v = south ? -0.92 - z : z;
          sightline([u, v, feet + 0.065], [u, v, feet + 2.07]);
          const head = [u, v, feet + 1.659];
          if (previous) sightline(previous, head);
          previous = head;
          const [a, b] = point(u, v);
          const ray = new Raycaster(
            new Vector3(a, feet + 2.07, b),
            new Vector3(0, 1, 0),
            0,
            16,
          );
          ray.layers.enableAll();
          assert.ok(
            ray
              .intersectObjects(panes, false)
              .some(({ object }) => !object.material.transparent),
            "Open roof above " + [u, v],
          );
        }
      }
});

test("The 1804, 2811 and 2812 doorways keep both sides of the pool passage open", () => {
  for (const v of [-37.203, -36.72, -36.122]) {
    sightline([-17.615, v, 2.311], [-14.455, v, 2.311]);
    for (const h of [-0.817, 2.311]) sightline([19.96, v, h], [22.614, v, h]);
  }
});

test("Pool changing rooms, upper lift and 2812 corridor clear both building shells", () => {
  for (const h of [-2.27, -1.31, -0.19]) {
    sightline([23.4, -37.07, h], [23.4, -35.87, h]);
    sightline([24.09, -35.17, h], [28.74, -35.17, h]);
    sightline([29.59, -35.21, h], [29.59, -33.59, h]);
  }
  for (const h of [3.72, 5.12, 6.38]) {
    sightline([26.21, -18.7, h], [47.42, -18.7, h]);
    sightline([34.82, -21.82, h], [42.34, -21.82, h]);
  }
  for (const u of [28.95, 32.6, 37.83])
    for (const h of [0.56, 1.72, 3.29])
      sightline([u, -33.17, h], [u, -32.4, h]);
});
