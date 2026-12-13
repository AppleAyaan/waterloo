import { needlesGrade } from "../src/needles-grade.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import {
  needlesDoors,
  needlesLevels,
  needlesFrame,
  nhStairs,
  gateFrame,
  entryY,
} from "../src/needles-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["STC", "NH"] });
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const [base, one, two, three] = needlesLevels;
const p = (x, z, y) => [...needlesFrame.point(x, z), y];
const west = [-36.314, 145.428, one];
const centre = [-36.17, 158.844, one];
const east = [-15.512, 158.56, two];
const office = [-33.088, 117.918, one];
const high = [-33.105, 111.43, three];
const chamber = [0.043, 9.763, three];
const entry = (d, y) => [...gateFrame.point(0, d), y];
function turn(i) {
  const f = nhStairs[i],
    g = nhStairs[i + 1];
  return [
    [...f.at(-0.619, 0), f.low],
    f.at(f.run + 0.554, 0),
    g.at(-0.547, 0),
    [...g.at(g.run + 0.629, 0), g.high],
  ];
}
const paths = [
  [
    "West stairs to The Centre",
    [
      [-59.149, 145.428, 0],
      [-56.931, 145.428],
      [-49.444, 145.428],
      [-45.751, 145.428],
      west,
      [-32.421, 145.044, one],
    ],
  ],
  [
    "Ring Road to AccessAbility Services",
    [
      entry(4.66),
      entry(1.18),
      entry(-3.515, entryY),
      [-42.954, 109.701],
      [-38.198, 109.703, one],
      [-33.105, 109.703],
      [-33.105, 106.414],
      p(-3.051, 27.812),
      p(-3.01, 25.026, one),
    ],
  ],
  [
    "Switchback ramp and link into the older building",
    [
      [-56.926, 113.409],
      [-55.252, 113.443],
      [-45.153, 110.435],
      [-44.15, 110.684],
      [-44.135, 111.94],
      [-45.17, 112.218],
      [-50.124, 113.745],
      [-51.016, 113.746],
      [-51.016, 115.588],
      [-50.124, 115.588],
      [-41.279, 113.27],
      [-39.7, 114.045],
      [-36.209, 114.045, one],
      [-33.083, 113.755],
      office,
      [-33.35, 122.818],
      [-36.185, 124.172],
      west,
    ],
  ],
  [
    "Modern Languages side to 1809 and the west core",
    [
      [-2.584, 175.485],
      [-2.584, 169.977],
      [-2.584, 164.762, one],
      [-2.584, 158.775],
      centre,
      west,
    ],
  ],
  [
    "East stair from the library walk to 2100",
    [
      [17.8, 158.557],
      [17.001, 158.557],
      [15.998, 158.557],
      [-1.712, 158.557, two],
      [-5.267, 158.557],
      east,
      [-21.639, 158.557, two],
    ],
  ],
  [
    "Double-height stair and glazed 2101",
    [
      west,
      [-36.224, 149.344],
      [-31.15, 149.344],
      [-26.27, 154.365],
      [-26.27, 158.773, two],
      [-22.365, 158.58],
      [-22.365, 151.75, two],
    ],
  ],
  [
    "Third-floor link, meeting suite and the upper gallery",
    [
      [-12.851, 77.667, three],
      p(0, -1.146),
      p(0, 2.863),
      p(...chamber),
      p(-0.179, 22.616),
      p(-1.505, 28.626),
      high,
      [-33.085, 121.68],
      [-36.419, 124.862],
      [-36.412, 158.67],
      [-21.229, 158.826],
      [-21.253, 155.529, three],
    ],
  ],
  [
    "Senate north door",
    [p(0.02, 1.212, three), p(-2.544, 1.212), p(-4.581, 1.457, three)],
  ],
  [
    "Senate south door",
    [p(-0.633, 19.967, three), p(-2.36, 18.901), p(-3.928, 17.366, three)],
  ],
  [
    "3318 and 3308 entrances",
    [
      p(2.852, 4.795, three),
      p(0.118, 4.795),
      p(0.118, 20.996),
      p(2.105, 22.643),
      p(4.076, 21.374, three),
    ],
  ],
  [
    "The 1401 exam centre",
    [
      p(-3.01, 25.026, one),
      p(-2.587, 19.833),
      p(-0.811, 19.688),
      p(-0.811, 18.284),
      p(-0.81, 16.05),
      p(-3.223, 16.053, one),
    ],
  ],
  [
    "Exam Centre to the north stair via 1844",
    [
      p(-3.332, 6.94, one),
      p(-3.485, 3.486),
      p(0.145, 3.541),
      p(0.133, 0.321),
      ...turn(0),
      p(0.039, 1.62),
      p(0.112, 3.529),
      p(-12.457, 3.499),
      p(-12.473, 12.983),
      p(-10.372, 12.983, two),
    ],
  ],
  [
    "Cross corridor 1544 to the second entrance",
    [
      p(-0.814, 16.282, one),
      p(-0.818, 3.521),
      p(-3.483, 3.521),
      p(-3.483, 6.051, one),
    ],
  ],
  [
    "2447 to 2834 and Registrar",
    [
      p(-10.451, 12.976, two),
      p(-12.412, 12.986),
      p(-12.398, 20.461),
      p(-4.221, 20.523),
      p(-4.185, 28.868),
      p(-1.541, 28.871),
      [-33.118, 111.456],
      [-33.095, 118.32, two],
    ],
  ],
  [
    "Entry from the car park",
    [
      [-28.688, 127.865, base],
      [-36.013, 127.869],
      [-36.013, 122.341],
      [-36.013, 114.053, base],
    ],
  ],
  [
    "Core stair to the patio",
    [
      ...turn(12),
      [-42.985, 148.411],
      ...turn(14),
      [-40.896, 146.976],
      [-36.181, 146.982],
      [-36.174, 158.603],
      [-21.262, 158.702],
      [-21.254, 156.349, three],
    ],
  ],
  ...[
    [0, "1846"],
    [2, "2846"],
    [4, "0837"],
    [6, "1837"],
    [8, "2837"],
    [10, "0011"],
    [12, "1802"],
    [14, "2108"],
    [16, "1814"],
    [18, "2114"],
    [20, "1808"],
    [22, "2115"],
  ].map(([i, label]) => ["Both flights at " + label, turn(i)]),
];
function support(route) {
  let [[x, z, y], ...points] = route;
  y ??= groundY(x, z);
  for (const [u, v] of points) {
    const n = Math.ceil(Math.hypot(x - u, z - v) / 0.113);
    for (let j = 0; j <= n; j++) {
      const a = x + ((u - x) * j) / n,
        c = z + ((v - z) * j) / n,
        h = groundY(a, c, y);
      const k = [a, h, c].map((n) => n.toFixed(3)).join(", ");
      assert.ok(Math.abs(h - y) < 0.151, "grade " + k + " from " + y);
      const hit = (d, len) =>
        cast(
          [fixed],
          new Raycaster(new Vector3(a, h + 0.23, c), d, 0.005, len),
        );
      assert.ok(hit(down, 0.397), "unsupported " + k);
      assert.ok(!hit(up, 1.671), "clipped " + k);
      y = h;
    }
    x = u;
    z = v;
  }
}
for (const [label, route] of paths) {
  test("Needles Hall · " + label, () => {
    support(route);
    walkBothWays(
      world.walls,
      route,
      route[0][2] ?? groundY(...route[0]),
      doors,
    );
  });
}
test("The NH leaves have clear apertures", () => {
  const troubles = [];
  for (const d of needlesDoors) {
    const a = Math.sin(d.angle),
      c = Math.cos(d.angle);
    for (const u of [-0.28, 0, 0.28]) {
      const start = new Vector3(
        d.x - a * 0.21 + c * u,
        d.y + 1.3,
        d.z - c * 0.21 - a * u,
      );
      const hit = cast(
        [fixed],
        new Raycaster(start, new Vector3(a, 0, c), 0.001, 0.42),
      );
      if (hit) troubles.push([d.name, u]);
    }
  }
  assert.deepEqual(troubles, []);
});
import {
  nhSeats,
  nhChairs,
  nhTables,
  needlesSeatNear,
} from "../src/needles-seats.js";
test("All three meeting suites face their desks. Return aisles are clear", () => {
  for (const [room, n] of [
    [3407, 100],
    [3308, 20],
    [3318, 32],
  ])
    assert.equal(nhChairs.filter((c) => c.room === room).length, n);
  const issues = [];
  for (const seat of nhSeats) {
    const { room, id, angle } = seat;
    const [x, z, y] = seat.approach;
    if (world.walls.blocked({ x, z, y }, 0.309)) issues.push(id + " blocked");
    if (needlesSeatNear(x, z, y)?.id !== id) issues.push(id + " nearby");
    if (Math.abs(groundY(x, z, y) - y) > 0.049) issues.push(id + " grade");
    const u = seat.x + 0.6 * Math.sin(angle),
      v = seat.z + 0.6 * Math.cos(angle);
    const hit = nhTables.some(
      (t) =>
        t.room === room &&
        Math.abs((u - t.x) * Math.cos(angle) - (v - t.z) * Math.sin(angle)) <
          t.width * 0.5 &&
        Math.abs((u - t.x) * Math.sin(angle) + (v - t.z) * Math.cos(angle)) <
          0.23,
    );
    if (!hit) issues.push(id + " orientation");
  }
  assert.deepEqual(issues, []);
});
test("The Senate, meeting rooms and split entry look through a single outward pane", () => {
  const shell = [];
  world.group.updateMatrixWorld(true);
  for (const item of world.group.children)
    if (item.name === "NH")
      item.traverseVisible((o) => {
        if (o.isMesh) shell.push(o);
      });
  const q = (u, v) => {
    const [x, z] = needlesFrame.point(u, v);
    return [x, three + 1.541, z];
  };
  for (const [eye, end] of [
    [q(-19.1, 8.51), q(-23.6, 8.51)],
    [q(-9.18, 0.81), q(-9.18, -1.7)],
    [q(8.17, 6.976), q(12.23, 6.976)],
    [q(8.101, 18.427), q(12.313, 18.427)],
    [
      [-41.56, 2.43, 109.338],
      [-41.56, 2.43, 113.151],
    ],
  ]) {
    const origin = new Vector3(...eye),
      dir = new Vector3(...end).sub(origin);
    const distance = dir.length();
    const ray = new Raycaster(origin, dir.normalize(), 0.01, distance);
    ray.layers.enableAll();
    const hits = ray.intersectObjects(shell, false);
    assert.deepEqual(
      hits.map(({ object: o }) => o.userData.surface ?? o.name),
      ["Science vision"],
    );
    const [{ object, face }] = hits;
    assert.ok(object.material.transparent && object.material.opacity < 0.32);
    assert.ok(
      face.normal.clone().transformDirection(object.matrixWorld).dot(dir) >
        0.91,
    );
  }
});
test("The four grade seams return to the surrounding terrain", () => {
  for (const x of [-58, -54, -42, -21, -6, 1.86])
    for (const z of [95.8, 186]) {
      assert.ok(Math.abs(needlesGrade(x, z)) < 0.028);
      // The north seam runs beneath the occupied extension on 01.
      if (z === 95.8 && (x === -42 || x === -21)) {
        assert.equal(groundY(x, z, one), one);
      } else assert.ok(Math.abs(groundY(x, z)) < 0.028);
    }
  for (let z = 96; z < 186; z += 2)
    for (const x of [-58, 1.86]) {
      if (z >= 156.9 && z <= 160.015) continue;
      assert.ok(Math.abs(groundY(x, z)) < 0.028, "grade edge " + x + " " + z);
    }
});
