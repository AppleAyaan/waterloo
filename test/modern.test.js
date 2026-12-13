import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import { modernDoors, modernLevels, mStairs } from "../src/modern-floor.js";
import { radial, houseAxes, houseBottom } from "../src/modern-theatre-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["EV1", "ML"] });
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const [one, two, three] = modernLevels;
const low = [-5.813, 241.423, one];
const concourse = [-12.062, 241.772, two];
const east = [-3.508, 243.498, two];
const top = [-11.043, 240.793, three];
function turn(i) {
  const f = mStairs[i],
    g = mStairs[i + 1];
  return [
    [...f.at(-0.535, 0), f.low],
    f.at(f.run + 0.471, 0),
    g.at(-0.467, 0),
    [...g.at(g.run + 0.604, 0), g.high],
  ];
}
const paths = [
  [
    "EV1 109 to Arts Lecture Hall 002",
    [
      [2.807, 311.696, one],
      [2.811, 290.558],
      [27.379, 290.558, one],
    ],
  ],
  [
    "ML 108 to EV1 through the T",
    [
      low,
      [-5.846, 272.276],
      [0.952, 272.322],
      [0.961, 274.003],
      [2.804, 281.561],
      [2.81, 311.703, one],
    ],
  ],
  [
    "Arts Quad, paired doors, 256 and the theatre",
    [
      [19.81, 243.499],
      [12, 243.499, 0],
      [7.78, 243.499],
      [5.701, 243.499, two],
      east,
      [-10.465, 243.538],
      concourse,
      [-36.381, 241.713, two],
    ],
  ],
  [
    "Lobby ramp",
    [
      [9.378, 227.208],
      [9.378, 241.176, two],
      [5.008, 241.218],
      [4.47, 246.117],
      [-2.992, 246.101, two],
    ],
  ],
  [
    "South court and 108A",
    [
      [-18.232, 277.143],
      [-18.232, 267.639, one],
      [-17.226, 263.832],
      [-5.941, 263.775, one],
    ],
  ],
  [
    "North door and 114",
    [
      [-17.781, 225.565, one],
      [-5.829, 225.565],
      [-2.657, 225.565, one],
    ],
  ],
  ["Lab 113", [low, [-5.816, 238.133], [-3.083, 238.134, one]]],
  ["Lab 109", [low, [-5.816, 256.302], [-3.12, 256.302, one]]],
  [
    "Digital classroom 117 and room 115",
    [
      low,
      [-5.825, 225.569],
      [-8.287, 225.554],
      [-8.277, 228.058, one],
      [-8.277, 223.381, one],
    ],
  ],
  [
    "ML 101 and 104",
    [
      low,
      [-5.79, 248.739],
      [-8.161, 248.75],
      [-5.818, 248.742],
      [-5.815, 250.518],
      [-8.575, 250.519, one],
    ],
  ],
  [
    "Lower gallery off 120",
    [
      [-26.489, 241.411, one],
      [-16.741, 241.416],
      [-16.736, 237.501, one],
    ],
  ],
  [
    "Seminars and departmental library",
    [
      [-11.236, 242.03, two],
      [-11.226, 234.081],
      [-8.877, 234.082, two],
      [-11.228, 234.086],
      [-11.25, 251.453],
      [-8.811, 251.453, two],
      [-11.074, 251.455],
      [-11.068, 248.678],
      [-0.632, 248.667],
      [-0.623, 260.838],
      [-2.346, 260.843, two],
    ],
  ],
  [
    "Upper classrooms",
    [
      top,
      [-11.092, 234.901],
      [-8.899, 234.901, three],
      [-11.071, 234.929],
      [-11.075, 255.087],
      [-8.758, 255.086, three],
    ],
  ],
  [
    "North lobby to the café",
    [
      [-17.97, 225.599, one],
      [-8.212, 225.598],
      [-5.846, 225.628],
      low,
      [-5.84, 263.295],
      [-0.251, 263.295, one],
    ],
  ],
  [
    "East gallery to EV1",
    [
      east,
      [-11.185, 243.437],
      [-14.422, 242.428],
      ...turn(4).reverse(),
      [-12.857, 241.452],
      low,
      [-5.87, 272.286],
      [0.993, 272.346],
      [0.993, 274.078],
      [2.814, 281.637],
      [2.817, 311.697, one],
    ],
  ],
  [
    "Top ring and south stairs",
    [
      top,
      [-11.049, 241.095],
      [-14.582, 241.056],
      ...turn(6).reverse(),
      [-11.206, 244.677],
      [-11.123, 264.915],
      [-11.083, 265.567],
      ...turn(8).reverse(),
      [-13.102, 263.803],
      [-5.852, 263.839],
      low,
    ],
  ],
  ...[-1, 1].map((s, i) => [
    "House stair " + (i + 1),
    [
      concourse,
      [-36.316, 241.738, two],
      [-36.734, 244.782],
      radial(16.676, s * 0.29),
      radial(16.584, s * 0.52),
      radial(16.383, s * 0.781),
      radial(16.458, s * 1.019),
      [-45.691, 244.784 + s * 14.297],
      [-46.65, 244.784 + s * 14.261],
      [-47.715, 244.784 + s * 14.683],
      [-49.823, 244.784 + s * 15.282],
      [-51.007, 244.784 + s * 15.443],
      [-51.59, 244.784 + s * 15.467],
      ...turn(12 + 2 * i).reverse(),
    ],
  ]),
  ...houseAxes.map((a, i) => [
    "256 to aisle " + (i + 1),
    [
      concourse,
      [-36.316, 241.738, two],
      [-36.734, 244.782],
      radial(16.676, Math.sign(a) * 0.29),
      radial(16.584, Math.sign(a) * 0.52),
      ...(Math.abs(a) > 1
        ? [radial(16.383, Math.sign(a) * 0.781), radial(16.458, a)]
        : []),
      radial(14.307, a),
    ],
  ]),
  ...[0, 2, 4, 6, 8, 10, 12, 14].map((i) => [
    "Two-flight stair " + (1 + i / 2),
    turn(i),
  ]),
  ...houseAxes.map((a, i) => [
    "House aisle " + (i + 1),
    [
      [...radial(16.658, a), two],
      radial(14.19, a),
      [...radial(4.313, a), houseBottom],
    ],
  ]),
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
  test("Modern Languages · " + label, () => {
    support(route);
    walkBothWays(
      world.walls,
      route,
      route[0][2] ?? groundY(...route[0]),
      doors,
    );
  });
}
test("The ML leaves have clear apertures", () => {
  const troubles = [];
  for (const d of modernDoors) {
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
import { modernSeats, modernSeatNear, mlChairs } from "../src/modern-seats.js";
import { theatreChairs } from "../src/modern-theatre-floor.js";
test("Theatre chart, language lab stations and usable seat returns", () => {
  assert.equal(theatreChairs.length, 402);
  assert.equal(theatreChairs.filter((c) => c.usable).length, 397);
  assert.equal(mlChairs.filter((c) => c.room === 109).length, 16);
  assert.equal(mlChairs.filter((c) => c.room === 113).length, 25);
  const problems = [];
  for (const s of modernSeats) {
    const [x, z, y] = s.approach;
    if (world.walls.blocked({ x, y, z }, 0.309))
      problems.push(s.id + " blocked");
    if (modernSeatNear(x, z, y)?.id !== s.id) problems.push(s.id + " prompt");
    if (Math.abs(groundY(x, z, y) - y) > 0.104) problems.push(s.id + " floor");
  }
  assert.deepEqual(problems, []);
});
test("Modern Languages stair towers, upper study and theatre connector each have a single outward pane", () => {
  const shell = [];
  world.group.updateMatrixWorld(true);
  for (const item of world.group.children)
    if (item.name === "ML")
      item.traverseVisible((o) => {
        if (o.isMesh) shell.push(o);
      });
  const issues = [];
  for (const [eye, end] of [
    [
      [-13.861, -1.25, 266.88],
      [-16.661, -1.25, 266.88],
    ],
    [
      [-24.7, -1.221, 241.55],
      [-24.7, -1.221, 239],
    ],
    [
      [-24.32, 2.713, 241.55],
      [-24.32, 2.713, 239],
    ],
    [
      [2.2, 2.71, 230.594],
      [5.1, 2.71, 230.594],
    ],
    [
      [2.2, 6.073, 230.971],
      [5.1, 6.073, 230.971],
    ],
  ]) {
    const origin = new Vector3(...eye),
      d = new Vector3(...end).sub(origin),
      distance = d.length();
    const ray = new Raycaster(origin, d.normalize(), 0.01, distance);
    ray.layers.enableAll();
    const hits = ray.intersectObjects(shell, false);
    const materials = hits.map(({ object: o }) => o.userData.surface ?? o.name);
    const dots = hits.map(({ object, face }) =>
      face.normal.clone().transformDirection(object.matrixWorld).dot(d),
    );
    if (materials.join(",") !== "Science vision" || dots[0] < 0.62)
      issues.push([...eye, materials, dots]);
  }
  assert.deepEqual(issues, []);
});
