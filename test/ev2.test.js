import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import { ev2Doors, ev2Levels } from "../src/ev2-floor.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["EV1", "EV2", "EV3"],
});
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const [one, two] = ev2Levels;
const west = [-117.727, 331.357, one],
  south = [-103.345, 338.708, one],
  cross = [-102.525, 316.349, one],
  studios = [-102.913, 321.267, two],
  tables = [-76.871, 331.826, two];
const paths = [
  [
    "2002 east aisle and west lectern",
    [
      [-76.931, 324.291, two],
      [-79.659, 324.283],
      [-79.685, 329.973],
      [-89.313, 329.973],
      [-89.363, 332.895, two],
    ],
  ],
  [
    "Back to front in 2006 and 2022",
    [
      [-87.858, 342.147, two],
      [-78.904, 342.116],
      [-78.904, 338.442],
      [-96.997, 338.433],
      [-96.957, 341.034],
      [-93.402, 341.024],
      [-93.386, 345.474, two],
    ],
  ],
  [
    "Geddes and DMC station aisles",
    [
      [-108.988, 351.241, one],
      [-108.975, 338.879],
      [-114.006, 338.76],
      [-113.967, 331.307],
      [-115.783, 331.094],
      [-115.779, 336.166],
      [-119.661, 336.135],
      [-119.706, 334.579],
      [-111.655, 334.574],
      [-111.679, 338.302],
      [-100.491, 338.319],
      [-100.492, 335.853],
      [-102.261, 335.817],
      [-102.261, 323.354, two],
    ],
  ],
  [
    "KI teaching tables and 2001 counter",
    [
      [-82.161, 313.957, two],
      [-76.839, 313.902],
      [-76.839, 327.067],
      [-72.564, 327.023],
      [-72.587, 324.257, two],
    ],
  ],
  [
    "1011 printer bank and Magellan desks",
    [
      [-75.668, 346.816, one],
      [-74.762, 346.807],
      [-74.896, 339.67],
      [-69.34, 333.174],
      [-69.331, 323.378, one],
    ],
  ],

  [
    "Ring Road through both leaves to 1804 and EV3",
    [
      [-120.344, 331.358, one],
      west,
      [-113.339, 331.112],
      [-102.554, 331.124],
      cross,
      [-102.546, 312.73],
      [-101.663, 309.36],
      [-101.663, 304.877, one],
    ],
  ],
  [
    "EV3 through 1809 to the east approach",
    [
      [-101.711, 305.098, one],
      [-101.711, 309.431],
      [-102.541, 312.621],
      cross,
      [-77.394, 316.52],
      [-75.797, 316.52, one],
    ],
  ],
  [
    "Ring Road to the west study lab and Geddes at both entrances",
    [
      [-113.584, 328.467, one],
      [-113.589, 331.122],
      [-113.891, 335.166],
      [-113.954, 338.722],
      [-111.647, 338.722],
      [-103.483, 338.851],
      south,
    ],
  ],
  [
    "EV1 stair vestibule from the lower cross-halls",
    [
      west,
      [-113.543, 331.089],
      [-102.579, 331.123],
      [-102.594, 338.662],
      [-76.039, 338.631],
      [-69.785, 331.679],
      [-64.109, 331.704],
      [-62.568, 329.064],
      [-62.643, 326.291],
      [-57.375, 326.315, one],
    ],
  ],
  [
    "Outside the stair 154 portal to EV1",
    [
      [-62.16, 323.12, one],
      [-62.16, 326.244],
      [-57.319, 326.306, one],
    ],
  ],
  [
    "Help desk through the computer lab",
    [
      [-80.771, 338.697, one],
      [-80.771, 341.711],
      [-79.901, 342.507],
      [-79.901, 345.536],
      [-74.437, 345.524],
      [-74.891, 342.427],
      [-74.891, 339.654, one],
    ],
  ],
  [
    "ETIS, 1011, Magellan",
    [
      south,
      [-80.771, 338.641],
      [-80.771, 342.649],
      [-80.771, 338.647],
      [-76.105, 338.652],
      [-74.891, 339.614],
      [-74.891, 342.367],
      [-74.887, 339.49],
      [-69.351, 333.179],
      [-69.351, 328.324, one],
    ],
  ],
  [
    "All three flights of 1807 and 2811",
    [
      west,
      [-115.771, 331.377],
      [-115.762, 336.121],
      [-119.703, 336.154],
      [-119.701, 334.512],
      [-116.924, 334.542],
      [-111.583, 334.528, two],
    ],
  ],
  [
    "East and west doors at the EV3 gallery",
    [
      [-102.861, 305.283, two],
      studios,
      [-76.916, 321.272],
      [-76.804, 305.554, two],
    ],
  ],
  [
    "Knowledge Integration and the two 2002 portals",
    [
      [-76.801, 306.024, two],
      [-76.807, 313.907],
      [-79.135, 313.901],
      [-76.816, 313.901],
      [-76.916, 324.254],
      [-79.624, 324.254],
      [-79.675, 335.742],
      [-76.859, 335.742],
      tables,
    ],
  ],
  [
    "East link into 2802 and the commons",
    [
      [-64.013, 335.475, two],
      [-64.013, 331.835],
      [-67.613, 331.835],
      [-69.268, 330.854],
      [-76.756, 330.804],
      tables,
    ],
  ],
  [
    "Studio corridor, DMC, 2022 and 2006",
    [
      studios,
      [-111.614, 321.294],
      [-111.619, 338.347],
      [-100.492, 338.462],
      [-100.493, 335.915],
      [-100.492, 338.459],
      [-97.01, 338.445],
      [-97.011, 341.023],
      [-94.471, 341.023],
      [-97.015, 341.023],
      [-97.012, 338.428],
      [-78.914, 338.311],
      [-78.908, 340.641],
      [-78.451, 343.974],
      [-78.451, 346.592],
      [-76.925, 346.542],
      tables,
    ],
  ],
  [
    "Commons and meeting room 2003C",
    [
      tables,
      [-76.747, 335.716],
      [-71.761, 335.713],
      [-71.761, 339.106],
      [-71.511, 344.179],
      [-71.496, 349.065, two],
    ],
  ],
];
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
  test("EV2 · " + name, () => {
    for (let i = 0; i < 765; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, points, points[0][2], doors);
    checkSupport(points[0], points.slice(1));
  });
test("Every EV2 leaf has floor at the threshold and clearance over the head", () => {
  for (const d of ev2Doors) {
    const q = (l) => [
      d.x + l * Math.sin(d.angle),
      d.z + l * Math.cos(d.angle),
      d.y,
    ];
    checkSupport(q(-0.472), [q(0.472)]);
  }
});
import {
  ev2SeatNear,
  ev2Seats,
  ev2Tables,
  ev2Chairs,
  ev2Name,
  ev2Level,
} from "../src/ev2-floor.js";
test("EV2 public window and atrium sightlines pass one correctly wound pane", () => {
  for (const [x, z, y, a, c] of [
    [-111.424, 350.43, one, -111.424, 353.114],
    [-108.841, 350.67, one, -108.841, 353.174],
    [-74.117, 351.01, one, -74.117, 353.211],
    [-69.774, 324.05, one, -69.774, 321.052],
    [-87.227, 309.017, two, -87.227, 306.874],
    [-89.791, 309.039, two, -89.791, 306.881],
    [-74.548, 324.354, two, -74.548, 321.632],
    [-71.585, 324.194, two, -71.585, 321.677],
    [-69.549, 324.044, two, -69.549, 321.791],
    [-70.149, 342.104, two, -68.041, 342.104],
    [-69.727, 350.966, two, -67.942, 350.966],
    [-69.745, 350.862, two, -69.745, 353.11],
  ]) {
    const p = new Vector3(x, y + 1.637, z);
    const d = new Vector3(a - x, 0, c - z);
    const ray = new Raycaster(p, d.clone().normalize(), 0.002, d.length());
    ray.layers.enableAll();
    const hits = ray.intersectObject(world.group.getObjectByName("EV2"), true);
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
        .dot(d.normalize()) > 0.99,
      at,
    );
  }
});
test("The published room capacities match the seats in each teaching room", () => {
  for (const [room, n] of [
    [2002, 84],
    [2006, 36],
    [2022, 18],
    ["2003C", 10],
    [2001, 17],
    [2802, 12],
  ]) {
    const seats = ev2Chairs.filter((a) => a.room === room);
    assert.equal(seats.length, n, "EV2 " + room);
    if (room === 2002 || room === 2006)
      assert.ok(seats.every((c) => Math.sin(c.angle) < -0.998));
    if (room === 2022) assert.ok(seats.every((c) => Math.cos(c.angle) > 0.998));
  }
});
test("Every teaching seat is in its own room and faces a desk", () => {
  for (const chair of ev2Chairs) {
    const { room, x, z, angle: a, floor: y, id } = chair;
    const label = ev2Name(x, z, y);
    assert.ok(
      label.startsWith("EV2 " + room + " ·"),
      [id, label, x, z].join(", "),
    );
    const u = x + 0.416 * Math.sin(a),
      v = z + 0.416 * Math.cos(a);
    assert.ok(
      ev2Tables.some(
        (t) =>
          t.room === room &&
          Math.abs(t.x - u) < t.w / 2 &&
          Math.abs(t.z - v) < t.d / 2,
      ),
      id,
    );
  }
});
test("EV2 sit prompts return to open aisles at the right height", () => {
  const blocked = [];
  for (const seat of ev2Seats) {
    const [x, z, y] = seat.approach;
    if (world.walls.blocked({ x, z, y }, 0.309)) blocked.push(seat.id);
    assert.equal(ev2SeatNear(x, z, y)?.id, seat.id);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.049);
  }
  assert.deepEqual(blocked, []);
});
test("No phantom second floor across the cut at 1807", () => {
  assert.ok(ev2Level(-115.762, 335.381, two) < one + 1.67);
  assert.ok(ev2Level(-117.681, 336.384, two) < two - 1.178);
  assert.equal(ev2Level(-119.081, 331.375, two), two);
  assert.equal(ev2Level(-111.791, 341.716, 6.205), undefined);
});
