import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import {
  ev1Levels,
  ev1Stairs,
  ev1Doors,
  ev1Level,
  ev1Name,
  ev1Porches,
} from "../src/ev1-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["EV1"] });
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const [one, two, three] = ev1Levels;
const west = [-50.023, 326.318, one],
  l = [-24.002, 326.315, one],
  a = [-20.619, 319.679, two],
  upper = [-24.058, 319.725, three];
const paths = [
  [
    "153 from EV2, 152 and 143 around the central spine",
    [
      [-61.971, 326.316, one],
      west,
      l,
      [-24.002, 313.952],
      [-50.023, 313.952],
      west,
    ],
  ],
  [
    "137 lounge to ES Coffee Shop and the student society",
    [
      [-53.01, 316.991, one],
      [-50.023, 316.991],
      [-50.023, 314.239],
      [-52.399, 314.239],
      [-52.399, 310.91],
      [-50.144, 310.91],
      [-46.561, 310.91],
      [-46.561, 313.937, one],
    ],
  ],
  [
    "132 through both entries",
    [
      west,
      [-47.648, 326.3],
      [-47.648, 324.329],
      [-36.65, 324.329],
      [-36.65, 326.318],
      l,
    ],
  ],
  [
    "135, 134, 131 and 130",
    [
      [-53.814, 328.758, one],
      [-53.814, 326.318],
      [-51.547, 326.318],
      [-51.547, 328.673],
      [-36.696, 328.673],
      [-36.696, 326.33],
      [-29.659, 326.33],
      [-29.659, 328.663, one],
    ],
  ],
  [
    "Internal openings from reception through both teaching labs to 130",
    [
      [-53.814, 328.758, one],
      [-53.814, 329.487],
      [-53.402, 330.802],
      [-51.594, 330.802],
      [-51.577, 328.681],
      [-31.149, 328.681],
      [-31.146, 333.453],
      [-29.177, 333.453, one],
    ],
  ],
  [
    "Main stair access from three halls",
    [
      [-24.002, 313.947, one],
      [-24.022, 319.176],
      [-26.157, 319.176],
      [-30.377, 319.176],
      [-30.377, 321.118],
      [-26.173, 321.118],
      [-24.088, 321.118, two],
      [-24.078, 319.171],
      [-26.151, 319.17],
      [-30.368, 319.17],
      [-30.372, 321.104],
      [-26.12, 321.104],
      [-24.054, 321.104],
      [-24.052, 326.313, three],
    ],
  ],
  [
    "136 from the west link",
    [
      [-61.938, 326.316, one],
      west,
      [-50.023, 323.287],
      [-53.194, 323.287, one],
    ],
  ],
  [
    "146, east corridor and 156",
    [
      [5.277, 337.196, one],
      [5.277, 312.278],
      [-23.05, 312.279],
      [-23.045, 313.93],
      [-31.539, 313.936, one],
    ],
  ],
  [
    "Both entries to the Galileo computer room",
    [
      [-62.839, 326.322, two],
      [-39.123, 326.337],
      [-39.123, 328.433],
      [-29.451, 328.433],
      [-29.451, 326.337],
      [-20.619, 326.337],
      a,
    ],
  ],
  [
    "Courtyard, defence room and east stair",
    [
      a,
      [-20.618, 316.974],
      [-16.314, 316.974],
      [-6.885, 317.176],
      [-4.531, 317.176],
      [-4.531, 323.134],
      [-6.881, 323.134],
      [-16.357, 323.307],
      [-20.619, 323.307],
      a,
    ],
  ],
  [
    "210, 221 east, 225 and 260",
    [
      a,
      [-20.617, 310.053],
      [-4.085, 310.053],
      [-4.085, 312.052],
      [-4.085, 310.053],
      [7.238, 310.053],
      [7.238, 323.229],
      [5.238, 323.229],
      [7.238, 323.229],
      [7.238, 330.242],
      [5.121, 330.242],
      [5.121, 328.188],
      [5.241, 330.242],
      [5.277, 337.218, two],
    ],
  ],
  [
    "Courtyard to the south return and 255",
    [
      [-50.215, 313.938, two],
      [-20.618, 313.938],
      a,
      [-20.618, 330.241],
      [4.871, 330.242, two],
    ],
  ],
  [
    "Third floor classroom and seminar rooms",
    [
      [-62.731, 326.327, three],
      [-50.181, 326.327],
      [-50.175, 319.955],
      [-52.593, 319.955],
      [-50.175, 319.955],
      [-50.175, 313.79],
      [-52.627, 313.79],
      [-50.175, 313.79],
      [-47.128, 313.947],
      [-47.128, 326.327],
      [-24.051, 326.327],
      upper,
    ],
  ],
  [
    "317, 324A, 324, 325 and 364 via 371 and 368",
    [
      upper,
      [-24.149, 310.075],
      [0.678, 310.075],
      [0.678, 313.337],
      [0.649, 315.642],
      [3.458, 315.642],
      [3.458, 318.658],
      [3.458, 321.913],
      [7.361, 321.913],
      [7.361, 316.927],
      [5.251, 316.927],
      [7.361, 316.927],
      [7.361, 330.289],
      [5.277, 330.289],
      [5.277, 337.216],
      [5.277, 330.289],
      [-24.151, 330.289],
      upper,
    ],
  ],
];
for (const { id, runs } of ev1Stairs)
  for (const [i, { out, back }] of runs.entries()) {
    const start = (f) => [...f.at(-0.664, 0), f.low],
      end = (f) => [...f.at(f.run + 0.589, 0), f.high];
    paths.push([
      id + " flight " + (1 + i),
      [start(out), end(out), start(back), end(back)],
    ]);
  }
for (const i of [-1, 0, 1]) {
  const x = -20.619 + 0.966 * i;
  paths.push([
    "270 to 271 through vestibule " + (i + 2),
    ev1Porches.flatMap(({ tip, foot, top, side }) => {
      const points = [
        [
          x,
          tip - 0.446 * side,
          foot + (0.446 * (two - foot)) / Math.abs(top - tip),
        ],
        [x, top - 0.6 * side, two],
        [x, 320.106, two],
      ];
      return side < 0 ? points : points.slice(0, 2).reverse();
    }),
  ]);
}
function checkSupport([u, v, h], points) {
  for (const [x, z] of points) {
    const n = Math.max(1, Math.ceil(Math.hypot(x - u, z - v) / 0.096));
    for (let i = 0; i <= n; i++) {
      const a = u + (i * (x - u)) / n,
        c = v + (i * (z - v)) / n,
        y = groundY(a, c, h);
      const at = [a, y, c].map((n) => n.toFixed(3)).join(", ");
      assert.ok(Math.abs(y - h) < 0.171, "drop at " + at);
      h = y;
      const p = new Vector3(a, h + 0.217, c);
      assert.ok(
        cast([fixed], new Raycaster(p, down, 0, 0.437)),
        "unsupported at " + at,
      );
      assert.ok(
        !cast([fixed], new Raycaster(p, up, 0.014, 1.683)),
        "clipped at " + at,
      );
    }
    u = x;
    v = z;
  }
}
for (const [name, points] of paths)
  test("EV1 · " + name, () => {
    for (let i = 0; i < 765; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, points, points[0][2], doors);
    checkSupport(points[0], points.slice(1));
  });
test("Every EV1 leaf has floor at the threshold and clearance over the head", () => {
  for (const d of ev1Doors) {
    const q = (l) => [
      d.x + l * Math.sin(d.angle),
      d.z + l * Math.cos(d.angle),
      d.y,
    ];
    checkSupport(q(-0.472), [q(0.472)]);
  }
});
test("The upper courtyard void has no invisible third storey", () => {
  assert.equal(ev1Level(-12, 320.042, three), two);
});

test("Lower ecology bays, 240, 353, 354 and the lantern see outside", () => {
  for (const [x, y, z, a, h, b] of [
    [-44.048, -0.625, 332.85, -44.048, -0.625, 335.82],
    [-41.584, -0.46, 307.787, -41.584, -0.46, 304.523],
    [-34.197, 2.654, 334, -34.197, 2.654, 336.526],
    [-59.341, 6.78, 321.394, -61.731, 6.78, 321.394],
    [-59.341, 6.78, 316.461, -61.731, 6.78, 316.461],
    [-13.99, 2.723, 321.011, -13.99, 14.512, 321.011],
  ]) {
    const p = new Vector3(x, y, z),
      d = new Vector3(a - x, h - y, b - z);
    const ray = new Raycaster(p, d.clone().normalize(), 0.002, d.length());
    ray.layers.enableAll();
    const hits = ray.intersectObject(world.group.getObjectByName("EV1"), true);
    const at = "from " + [x, y, z].join(", ");
    assert.deepEqual(
      hits.map((i) => i.object.userData.surface),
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
        .dot(d.normalize()) > (h === y ? 0.981 : 0.713),
      at,
    );
  }
});
import { ev1Chairs, ev1Seats, ev1SeatNear } from "../src/ev1-floor.js";
test("Registrar and Faculty seat counts, facing the board or the work surface", () => {
  for (const [id, n] of [
    [132, 49],
    [350, 50],
    [225, 16],
    [210, 8],
    [221, 37],
    [317, 8],
    ["324A", 8],
    [353, 20],
    [354, 20],
    [240, 29],
  ]) {
    const items = ev1Chairs.filter((c) => c.room === id);
    assert.equal(items.length, n, "EV1 " + id);
    if ([132, 350, 221].includes(id))
      assert.ok(items.every((c) => Math.sin(c.angle) > 0.988));
    if (id === 240) assert.ok(items.every((c) => Math.cos(c.angle) < -0.988));
  }
});
test("EV1 places with a sit prompt have a clear, unique return to an aisle", () => {
  const blocked = [];
  for (const seat of ev1Seats) {
    const [x, z, y] = seat.approach;
    if (world.walls.blocked({ x, z, y }, 0.309)) blocked.push(seat.id);
    assert.equal(ev1SeatNear(x, z, y)?.id, seat.id);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.049);
  }
  assert.deepEqual(blocked, []);
});
test("Sightlines across both sets of glazed porch leaves", () => {
  for (let j = 0; j < 780; j++) doors.step(null, 1 / 90);
  doors.flush(new Vector3(-20.619, two, 302.1));
  world.group.updateMatrixWorld(true);
  for (const x of [-21.585, -20.619, -19.653]) {
    const ray = new Raycaster(
      new Vector3(x, two + 1.583, 302.1),
      new Vector3(0, 0, 1),
      0.001,
      36.11,
    );
    ray.layers.enableAll();
    const hits = ray.intersectObject(world.group, true);
    assert.deepEqual(
      hits.map((i) => Math.round(i.point.z * 1000)),
      [304953, 307928, 332390, 335365],
    );
    for (const {
      object: { material },
    } of hits)
      assert.ok(
        material.transparent && material.opacity < 0.25 && !material.depthWrite,
      );
  }
});
test("EV1 labels follow the independent teaching plans", () => {
  for (const [x, z, y, room] of [
    [-47.649, 321.122, one, 132],
    [-40.229, 330.391, one, 131],
    [-28.409, 331.235, one, 130],
    [-53.838, 329.737, one, 135],
    [-53.187, 320.461, one, 136],
    [-47.649, 331.36, one, 134],
    [-52.202, 311.191, one, 138],
    [-41.789, 307.58, one, 139],
    [-30.158, 330.196, two, 240],
    [-16.761, 322.331, two, 250],
    [-3.175, 312.418, two, 210],
    [-4.44, 322.88, two, 221],
    [4.129, 326.513, two, 225],
    [-47.238, 324.235, three, 350],
    [-54.763, 315.414, three, 354],
    [-55.632, 320.284, three, 353],
    [-1.048, 312.972, three, 317],
    [-1.29, 315.48, three, "324A"],
    [3.131, 321.571, three, 325],
  ])
    assert.ok(ev1Name(x, z, y).startsWith("EV1 " + room + " ·"), String(room));
});
