import {
  northChairs,
  northTables,
  hallmanSeats,
} from "../src/hallman-seats.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import {
  hFrame,
  hallmanLevels,
  northDoors,
  northStairs,
  gatheringRise,
} from "../src/hallman-floor.js";
import { hallmanLanding } from "../src/exp-floor.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["AHS", "BMH", "LHI"],
});
const [one, two, three] = hallmanLevels;
const d0 = hallmanLanding;
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);

const arrivals = [
  [
    "1816 to 1812 via Stair D",
    [
      [-18.435, -47.939, d0],
      [-13.79, -47.924],
      [-13.78, -46.053],
      [-11.916, -46.049],
      [-11.922, -51.416, one],
      [1.683, -51.335],
      [13.91, -51.375],
      [13.888, -48.544, one],
    ],
  ],
  [
    "Columbia to the EXP ramp",
    [
      [-15.976, -52.672, 1.12],
      [-15.976, -48.72],
      [-15.945, -47.911],
      [-18.407, -47.944, d0],
    ],
  ],
  [
    "Entrance through 1801 to the teaching doors",
    [
      [35.763, -42.194, 0],
      [33.723, -40.112],
      [31.518, -38.914],
      [30.563, -40.376],
      [29.476, -41.716],
      [27.397, -43.735],
      [27.004, -45.995],
      [24.164, -44.642],
      [24.149, -42.666, one],
    ],
  ],
  [
    "Garden doors to 1703",
    [
      [27.188, -36.179, 0],
      [28.768, -37.985],
      [30.529, -40.256],
      [29.466, -41.776],
      [27.291, -43.714],
      [27.022, -48.067],
      [20.994, -47.913],
      [18.319, -47.901, one],
    ],
  ],
  [
    "First-floor office loop around 1813",
    [
      [20.936, -51.398, one],
      [17.246, -51.451],
      [6.119, -51.395],
      [6.117, -45.53],
      [1.172, -45.533],
      [1.176, -51.262],
      [-10.544, -51.311, one],
    ],
  ],
  [
    "Second-floor seminar 2703 through both doors",
    [
      [21.511, -53.126, two],
      [13.884, -52.447],
      [13.874, -50.121],
      [16.323, -50.121],
      [16.487, -45.169],
      [21.433, -45.161, two],
    ],
  ],
  [
    "Third floor east landing and the 3701 approach",
    [
      [21.611, -53.163, three],
      [22.451, -53.138],
      [22.418, -50.576],
      [21.727, -48.353],
      [25.638, -48.316],
      [26.927, -47.656],
      [27.119, -44.295],
      [25.641, -43.332],
      [25.613, -40.262, three + gatheringRise],
      [24.115, -40.26, three + gatheringRise],
    ],
  ],
  [
    "Hallman North 3725 through 3812",
    [
      [20.615, -51.527, three],
      [17.105, -51.518],
      [1.632, -51.414],
      [-10.599, -51.414],
      [-10.561, -53.006, three],
    ],
  ],
];
for (const label of ["D", "E"]) {
  const path =
    label === "D"
      ? [
          [-12.004, -51.211, one],
          [-11.934, -46.093, d0],
        ]
      : [[20.011, -51.77, one]];
  for (const s of northStairs) {
    const [a, b] = s[label];
    const h = label === "D" ? s.dm : s.em;
    const start = a.at(-0.5, 0),
      end = b.at(b.run + 0.484, 0);
    path.push(
      [...start, a.low],
      [...a.at(a.run + 0.651, 0), h],
      [...b.at(-0.691, 0), h],
      [...end, b.high],
    );
    if (label === "D") path.push([-11.972, -46.111, b.high]);
    else path.push([21.762, -53.281, b.high]);
  }
  path.push(
    label === "D" ? [-11.934, -51.39, three] : [22.419, -51.102, three],
  );
  arrivals.push(["Stair " + label + " between all three floors", path]);
}
const worldPoint = ([u, v, y]) => [...hFrame.point(u, v), y];
for (const [name, pts] of arrivals)
  test("Hallman · " + name, () => {
    for (let i = 0; i < 90 * 9; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, pts.map(worldPoint), pts[0][2], doors);
  });

// Also sample the actual mesh in the world frame. Passing the player
// through a doorway is not sufficient if a wall still spans its opening.
function clearPath(name, pts) {
  let [a, b, h] = pts[0];
  for (const [x, z] of pts.slice(1)) {
    const n = Math.ceil(Math.hypot(x - a, z - b) / 0.112);
    for (let j = 0; j <= n; j++) {
      const u = a + (j / n) * (x - a),
        v = b + (j / n) * (z - b);
      const [wx, wz] = hFrame.point(u, v);
      h = groundY(wx, wz, h);
      const p = new Vector3(wx, h + 0.182, wz);
      const top = cast([fixed], new Raycaster(p, up, 0.014, 1.691));
      const bottom = cast([fixed], new Raycaster(p, down, 0, 0.361));
      const at = name + " at " + [u, h, v].map((n) => n.toFixed(3)).join(", ");
      assert.ok(bottom, "No floor in " + at);
      assert.ok(!top, "Head obstruction in " + at);
    }
    a = x;
    b = z;
  }
}
test("Every public door, landing and stair has a real deck and a clear head", () => {
  for (const door of northDoors) {
    const q = (d) => [
      door.x + d * Math.sin(door.angle),
      door.z + d * Math.cos(door.angle),
      door.y,
    ];
    clearPath(door.name, [q(-0.49), q(0.49)]);
  }
  for (const [name, points] of arrivals) clearPath(name, points);
});

test("The curtain walls of both stairs and the meeting rooms face outwards", () => {
  const shell = world.group.getObjectByName("LHI");
  for (const [x, y, z, a, b] of [
    [14.108, 1.758, -42.176, 14.108, -40.772],
    [14.108, 5.122, -41.398, 14.108, -39.257],
    [14.108, 9.353, -42.175, 14.108, -40.912],
    [21.381, 1.823, -39.686, 21.381, -37.722],
    [21.381, 9.532, -39.686, 21.381, -37.722],
    [-11.553, 2.011, -41.745, -11.553, -39.366],
    [21.247, 5.061, -58.967, 21.247, -61.622],
    [21.247, 9.143, -58.967, 21.247, -61.622],
  ]) {
    const [wx, wz] = hFrame.point(x, z),
      [px, pz] = hFrame.point(a, b);
    const p = new Vector3(wx, y, wz),
      d = new Vector3(px - wx, 0, pz - wz);
    const ray = new Raycaster(p, d.clone().normalize(), 0.002, d.length());
    ray.layers.enableAll();
    const hits = ray.intersectObject(shell, true);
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

test("Hallman meeting rooms use the published seating and table counts", () => {
  for (const [room, seats, tables] of [
    [1701, 10, 4],
    [1703, 24, 8],
    [2703, 30, 10],
    [3725, 6, 1],
  ]) {
    assert.equal(northTables.filter((t) => t.room === room).length, tables);
    assert.equal(northChairs.filter((t) => t.room === room).length, seats);
    assert.ok(hallmanSeats.some((s) => s.id.startsWith("LHN/" + room + "/")));
  }
});
