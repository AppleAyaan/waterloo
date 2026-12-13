import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { qLevels, qLocation } from "../src/quantum-floor.js";
import { labSeats, qLabDoors } from "../src/quantum-lab-floor.js";
import { quantumSeatNear } from "../src/quantum-classrooms.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";

const [, one, two] = qLevels;
const { world, doors } = await offlineWorld({
  withBuildings: ["QNC", "STC", "B2"],
});
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);

function check(y, [[a, c], ...rest]) {
  for (const [x, z] of rest) {
    const n = Math.max(1, Math.ceil(Math.hypot(x - a, z - c) / 0.091));
    for (let i = 0; i <= n; i++) {
      const p = new Vector3(
        a + ((x - a) * i) / n,
        y + 0.172,
        c + ((z - c) * i) / n,
      );
      const at = p
        .toArray()
        .map((v) => v.toFixed(3))
        .join(", ");
      assert.ok(Math.abs(groundY(p.x, p.z, y) - y) < 0.051, "step at " + at);
      assert.ok(
        cast([fixed], new Raycaster(p, down, 0, 0.293)),
        "no floor at " + at,
      );
      assert.ok(
        !cast([fixed], new Raycaster(p, up, 0.022, 1.733)),
        "overlap at " + at,
      );
    }
    a = x;
    c = z;
  }
}

const paths = [
  [
    "2506 to 2509 across both internal doors",
    two,
    [
      [8.506, -7.532],
      [8.511, -11.799],
      [8.832, -14.831],
      [13.537, -14.833],
      [15.317, -14.833],
      [17.607, -14.898],
      [21.116, -14.861],
      [22.506, -14.849],
      [22.858, -10.607],
      [23.219, -9.647],
      [23.177, -7.486],
    ],
  ],
  [
    "2507 to 2612",
    two,
    [
      [15.878, -14.044],
      [15.816, -10.818],
      [15.819, -7.661],
      [19.84, -7.497],
      [19.847, -5.349],
      [19.789, 6.321],
    ],
  ],
  [
    "2614 to 2613 to 2612",
    two,
    [
      [5.182, -7.737],
      [5.182, -5.681],
      [5.428, 5.925],
      [5.917, 6.865],
      [8.241, 6.893],
      [13.721, 6.899],
      [15.623, 6.896],
      [19.705, 6.876],
    ],
  ],
  [
    "2613 to 2856",
    two,
    [
      [12.663, 5.327],
      [12.54, -5.317],
      [12.514, -7.562],
      [32.225, -7.492],
      [32.266, -12.879],
    ],
  ],
  [
    "2852 into 2611 beside the lifts",
    two,
    [
      [32.495, -7.645],
      [23.475, -7.617],
      [23.448, -3.788],
      [23.177, 0.694],
      [23.538, 1.027],
      [27.582, 1.097],
      [27.516, 6.972],
    ],
  ],
  [
    "1868 vending counter to 1866",
    one,
    [
      [34.803, -7.513],
      [34.807, -5.186],
      [35.097, 1.095],
      [35.039, 2.734],
      [26.453, 2.734],
      [16.982, 2.667],
      [5.734, 2.842],
    ],
  ],
  [
    "B2 inner lobby to stair C",
    one,
    [
      [38.843, 6.633],
      [38.833, 3.394],
      [34.567, 3.326],
      [30.071, 3.368],
    ],
  ],
];
for (const [name, y, route] of paths)
  test("QNC • " + name, () => {
    for (let j = 0; j < 713; j++) doors.step(null, 1 / 90);
    walkBothWays(
      world.walls,
      route.map((p) => [...p, y]),
      y,
      doors,
    );
    check(y, route);
  });

test("Every teaching-lab door has an opening in the shell", () => {
  for (const d of qLabDoors) {
    const at = (v) => [
      d.x + Math.sin(d.angle) * v,
      d.z + Math.cos(d.angle) * v,
    ];
    check(d.y, [at(-0.616), at(0.616)]);
  }
});

test("The lab stools and computer chairs have a matching pan and a clear return", () => {
  for (const s of labSeats) {
    const [x, z, y] = s.approach;
    assert.equal(world.walls.blocked({ x, y, z }, 0.312), false, s.id);
    assert.equal(quantumSeatNear(x, z, y)?.id, s.id, s.id);
    const room = s.id.split("/")[1];
    assert.ok(qLocation(x, z, y).includes(room), s.id);
    const mesh = world.group.getObjectByName("QNC " + room);
    const ray = new Raycaster(
      new Vector3(s.x, s.y + 0.25, s.z),
      down,
      0.006,
      0.31,
    );
    const pan = ray.intersectObject(mesh, true)[0];
    assert.ok(pan && Math.abs(s.y - pan.point.y) < 0.039, s.id);
    check(y, [
      [x, z],
      [x, z],
    ]);
  }
});

test("The south teaching rooms look through single panes", () => {
  const shell = world.group.getObjectByName("QNC");
  for (const x of [
    2.624, 6.09, 7.819, 10.163, 12.951, 15.531, 17.496, 19.991, 22.881, 26.156,
    27.628, 30.022,
  ]) {
    const ray = new Raycaster(
      new Vector3(x, two + 1.121, 7.288),
      new Vector3(0, 0, 1),
      0.03,
      1.04,
    );
    ray.layers.enableAll();
    const panes = ray.intersectObject(shell, true);
    assert.deepEqual(
      panes.map((p) => p.object.userData.surface),
      ["Science vision"],
      String(x),
    );
    assert.ok(
      panes[0].face.normal
        .clone()
        .transformDirection(panes[0].object.matrixWorld).z > 0.993,
    );
  }
});
