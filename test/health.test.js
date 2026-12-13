import test from "node:test";
import assert from "node:assert/strict";
import { Group, Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { groundY } from "../src/motion.js";
import { healthLocation, healthDoors } from "../src/health-floor.js";
import {
  expFloors,
  cafe,
  columbia,
  exitSouth,
  passage,
  gallery,
} from "../src/health-levels.js";
import { expWells } from "../src/exp-floor.js";
import {
  healthSeats,
  healthSeatNear,
  room1686,
  room2677,
} from "../src/health-seats.js";
import { desks1689 } from "../src/exp-1689-plan.js";
import { walkBothWays } from "./walk.js";
const [one, two, three, four] = expFloors;
const { world, doors } = await offlineWorld({
  withBuildings: ["AHS", "LHI", "BMH"],
});
world.group.updateMatrixWorld(true);
const cast = indexRoutes(world.group);
const near = (a, b, name, d = 0.062) =>
  assert.ok(Math.abs(a - b) < d, name + " (" + a + " vs " + b + ")");

test("Health exterior doors meet real walkways and interior frontages", () => {
  for (const { name, x, z, y, angle, internal } of healthDoors) {
    if (internal) continue;
    const dx = Math.sin(angle) * 0.444,
      dz = Math.cos(angle) * 0.444;
    assert.ok(healthLocation(x - dx, z - dz, y), "inside " + name);
    assert.equal(healthLocation(x + dx, z + dz, y), "", "outside " + name);
    near(groundY(x + dx, z + dz, y), y, name);
    near(groundY(x - dx, z - dz, y), y, name);
  }
  for (const [x, z] of [
    [-22.381, -280],
    [19.03, -333],
    [28, -336.4],
    [31.27, -298.77],
    [43, -345.5],
    [8, -332.12],
  ])
    assert.equal(healthLocation(x, z), "");
  for (const [x, z] of [
    [40, -329],
    [48, -341],
    [8, -312.12],
  ])
    assert.match(healthLocation(x, z), /Matthews Hall/);
});

test("AHS 1689 matches the 344 places in the inventory, including four chair-free stations", () => {
  const count = (wing) =>
    desks1689
      .filter((d) => d.wing === wing)
      .reduce((n, row) => n + row.count, 0);
  assert.deepEqual([count(-1), count(0), count(1)], [89, 165, 86]);
  assert.deepEqual(
    desks1689.filter((d) => d.spaces).map((d) => [d.i + 1, d.wing, d.spaces]),
    [
      [5, -1, 1],
      [5, 1, 1],
      [15, 1, 2],
    ],
  );
  assert.equal(
    room1686.reduce((n, r) => n + r.chairs.length, 0),
    50,
  );
  assert.equal(room2677.length, 18);
});

test("Teaching-room seats stand back up on clear floor at their own level", () => {
  const ids = new Set();
  for (const s of healthSeats) {
    assert.ok(!ids.has(s.id), s.id);
    ids.add(s.id);
    const [x, z, y] = s.approach;
    assert.equal(healthSeatNear(x, z, y)?.id, s.id);
    near(groundY(x, z, y), y, s.id);
    assert.ok(!world.walls.blocked({ x, y, z }, 0.302), s.id);
  }
  assert.equal(
    healthSeats.filter((s) => s.id.startsWith("EXP/1689")).length,
    60,
  );
});

const stair = [
  [-19.69, -331.327, one],
  [-19.69, -343.724, two],
  [-22.334, -344.445, two],
];
const lectureRoutes = [
  [
    "Lower north entry to the teaching station",
    [
      [-26.984, -347.433, one],
      [-54.118, -347.433],
      [-54.165, -341.63],
      [-54.322, -338.045, one],
    ],
  ],
  [
    "Both lower entries beneath the splayed rear rows",
    [
      [-27.115, -347.433, one],
      [-54.214, -347.433],
      [-54.153, -339.128],
      [-54.175, -328.674],
      [-30.608, -328.674, one],
    ],
  ],
  [
    "Front of 1689 from north cross-corridor 1822",
    [
      [-46.131, -349.614, one],
      [-56.491, -349.614],
      [-56.491, -346.363],
      [-54.269, -345.883],
      [-54.184, -329.917],
      [-56.491, -329.682],
      [-56.491, -326.527],
      [-52.398, -326.513, one],
    ],
  ],
  [
    "North stepped aisle to upper entrance",
    [
      [-54.489, -342.212, one],
      [-33.482, -342.212, two],
      [-33.486, -347.466],
      [-28.102, -347.466, two],
    ],
  ],
  [
    "South stepped aisle to upper entrance",
    [
      [-54.489, -333.843, one],
      [-33.468, -333.843, two],
      [-33.468, -328.676],
      [-27.699, -328.676, two],
    ],
  ],
  [
    "Upper cross-aisle between both door pairs",
    [
      [-27.107, -347.466, two],
      [-33.457, -347.466],
      [-33.461, -328.676],
      [-27.107, -328.676, two],
    ],
  ],
  [
    "Both 1686 recesses",
    [
      [-28.061, -349.617, one],
      [-41.494, -349.617],
      [-41.494, -351.197],
      [-41.626, -352.282],
      [-41.699, -356.812],
      [-41.692, -352.105],
      [-41.494, -349.62],
      [-53.71, -349.62],
      [-53.693, -353.396],
      [-53.71, -349.561, one],
    ],
  ],
  ["Open stair 1823 between atrium and upper foyer", stair],
  [
    "Upper foyer, gallery flight and meeting room 2677",
    [
      ...stair,
      [-26.661, -344.482],
      [-26.471, -326.624],
      [-26.471, -321.709, gallery],
      [-26.474, -318.461],
      [-32.135, -318.461, gallery],
    ],
  ],
  [
    "North ramp to the full-height gallery",
    [
      [-21.075, -362.107, columbia],
      [-21.075, -353.333],
      [-19.812, -352.703],
      [-19.799, -341.46, one],
      [-22.524, -341.46],
      [-22.413, -326.657],
      [-24.592, -326.472],
      [-24.593, -315.168, cafe],
    ],
  ],
  [
    "South doors to the open Hallman underpass",
    [
      [-23.683, -300.819, exitSouth],
      [-23.683, -298.408],
      [-22.675, -272.091, passage],
      [-22.521, -269.524, passage],
      [-20.992, -260.51],
    ],
  ],
];
for (const s of expWells) {
  const v = s.axis ? 0.681 : s.name === "A" ? 0.896 : -0.815;
  const path = (u, x, y) => (s.axis ? [x, u, y] : [u, x, y]);
  const landing = s.axis
    ? [-32.54, -324.347]
    : [s.name === "A" ? -56.734 : -55.49, s.edge - v];
  const start = [
    s.name === "A" ? -56.765 : s.name === "B" ? -55.502 : -32.571,
    s.name === "A" ? -349.632 : -326.58,
  ];
  const route = [
    [...start, one],
    [...landing, one],
  ];
  for (const [i, f] of s.legs.entries()) {
    route.push(
      path(s.first, s.head + v, f.low),
      path(s.first, (s.turn + s.back) / 2, f.mid),
      path(s.last, (s.turn + s.back) / 2, f.mid),
      path(s.last, s.head + v, f.high),
    );
    route.push([...landing, f.high], [...start, f.high]);
    if (i + 1 < s.legs.length) route.push([...landing, f.high]);
  }
  lectureRoutes.push(["Stair " + s.name + " into every served floor", route]);
}
lectureRoutes.push(
  [
    "3686, 3688 and 3689 via the north lab gallery",
    [
      [-56.749, -349.736, three],
      [-56.661, -343.846],
      [-47.158, -343.846],
      [-47.158, -351.881, three],
      [-47.158, -343.881],
      [-38.342, -343.841],
      [-38.342, -351.519],
      [-38.342, -343.863],
      [-29.171, -343.856],
      [-29.171, -354.793, three],
    ],
  ],
  [
    "Neuroscience teaching space 3687",
    [
      [-48.655, -343.967, three],
      [-41.441, -343.982],
      [-41.441, -342.251, three],
    ],
  ],
  [
    "Locker lobby to 3683 and the far end of 3827",
    [
      [-32.568, -326.741, three],
      [-42.501, -326.798],
      [-45.421, -327.286],
      [-48.187, -327.519],
      [-51.089, -327.543],
      [-53.279, -327.558],
      [-53.285, -341.218],
      [-52.989, -343.778, three],
    ],
  ],
  [
    "Fourth-floor work tables from the opposite stairs",
    [
      [-56.761, -349.558, four],
      [-56.765, -346.725],
      [-27.933, -346.708],
      [-28.135, -326.82],
      [-32.601, -326.82, four],
    ],
  ],
);
for (const [name, route] of lectureRoutes)
  test("EXP · " + name, () => {
    for (let i = 0; i < 90 * 9; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, route[0][2], doors);
  });

// Height queries drive movement. Independently cast through the packed
// surfaces to catch protruding walls, a low landing, or a missing step.
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const down = new Vector3(0, -1, 0),
  up = new Vector3(0, 1, 0);
function standing(x, z, h, name, dy = 0.18) {
  const p = new Vector3(x, h + dy, z);
  const why = name + " near " + [x, h, z].map((n) => n.toFixed(3)).join(", ");
  assert.ok(
    cast([fixed], new Raycaster(p, down, 0, dy * 2 + 0.003)),
    "No floor at " + why,
  );
  const overhead = cast([fixed], new Raycaster(p, up, 0.013, 1.87 - dy));
  assert.ok(!overhead, "Obstruction at " + why + " y=" + overhead?.point.y);
}

test("Every teaching route and door crosses supported, open space", () => {
  const check = [...lectureRoutes];
  for (const d of healthDoors) {
    if (d.building !== "AHS") continue;
    const p = (k) => [
      d.x + k * Math.sin(d.angle),
      d.z + k * Math.cos(d.angle),
      d.y,
    ];
    check.push([d.name, [p(-0.434), p(0.434)]]);
  }
  for (const [name, points] of check) {
    let [a, b, h] = points[0];
    for (const [x, z] of points.slice(1)) {
      const count = Math.ceil(Math.hypot(x - a, z - b) / 0.126);
      for (let i = 0; i < count; i++) {
        const u = a + ((x - a) * i) / count,
          v = b + ((z - b) * i) / count;
        h = groundY(u, v, h);
        standing(u, v, h, name);
      }
      a = x;
      b = z;
    }
  }
});

test("The Hallman and Columbia aprons taper continuously into the campus terrain", () => {
  for (const z of [-369.988, -365.55, -363.67, -360.084]) {
    for (const x of [-60.4, -7.54])
      near(groundY(x, z), 0, "edge of Columbia berm", 0.002);
  }
  for (const x of [-54.7, -49.6, -38.8, -30.9, -19]) {
    near(groundY(x, -370.01), 0, "Columbia tie", 0.002);
  }
  for (const x of [-25.92, -23.15, -20.81, -15.25, -12.4]) {
    near(groundY(x, -261.19), 0, "PAC tie", 0.002);
  }
  const seams = [
    [-23.435, -370.1, -23.435, -359.41],
    [-57.99, -365.71, -58.527, -349.997],
    [-25.022, -363.504, -16.62, -363.504],
    [-23.682, -299.243, -22.617, -271.462],
    [-22.617, -271.462, -20.825, -260.791],
    [-21.006, -267.87, -12.124, -267.87],
  ];
  for (const [x, z, u, v] of seams) {
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.088);
    let y = groundY(x, z);
    for (let i = 0; i <= n; i++) {
      const a = x + ((u - x) * i) / n,
        b = z + ((v - z) * i) / n;
      const h = groundY(a, b, y);
      near(h, y, "Slope seam " + [a, b], 0.063);
      standing(a, b, h, "grade", 0.043);
      y = h;
    }
  }
  // The grass bank used to come up through the base of the stair.
  for (const z of [-301.161, -300.119]) {
    for (const x of [-24.89, -23.048, -21.601, -20.217, -19.646]) {
      standing(x, z, exitSouth, "South landing", 0.041);
    }
  }
});

test("Single outward panes face Columbia, the garden and Lot M from the teaching floors", () => {
  const shell = world.group.getObjectByName("AHS");
  for (const [x, y, z, a, b] of [
    [-44.92, 2.217, -356.08, -44.92, -360.22],
    [-44.92, 6.634, -356.08, -44.92, -360.22],
    [-44.92, 11.128, -356.08, -44.92, -360.22],
    [-44.92, 15.616, -356.08, -44.92, -360.22],
    [-26.9, 11.238, -338.64, -23.691, -338.64],
    [-26.9, 15.838, -338.64, -23.691, -338.64],
    [-20.122, 2.413, -333.132, -16.254, -333.132],
    [-20.122, 6.659, -345.912, -16.254, -345.912],
    [-35.121, 1.649, -310.191, -39.212, -310.191],
    [-55.081, 1.91, -353.111, -58.981, -353.111],
  ]) {
    const p = new Vector3(x, y, z),
      d = new Vector3(a - x, 0, b - z);
    const far = d.length(),
      ray = new Raycaster(p, d.normalize(), 0.002, far);
    ray.layers.enableAll();
    const hits = ray.intersectObject(shell, true);
    const where = "from " + p.toArray().join(", ");
    assert.deepEqual(
      hits.map((hit) => hit.object.userData.surface),
      ["Science vision"],
      where,
    );
    const { face, object } = hits[0];
    assert.ok(
      object.material.transparent &&
        !object.material.depthWrite &&
        object.material.opacity < 0.25,
    );
    assert.ok(
      face.normal.clone().transformDirection(object.matrixWorld).dot(d) > 0.96,
      where,
    );
  }
});
