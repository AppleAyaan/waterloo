import { clubSeats } from "../src/stc-clubs.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { Player, groundY } from "../src/motion.js";
import {
  scienceFloors,
  scienceLocation,
  scienceStairs,
} from "../src/science-floor.js";
import { stcDoors } from "../src/stc-walls.js";
import { theatres, banks, lowerHalls } from "../src/teaching-plan.js";
import { scienceSeats } from "../src/science-seats.js";
import { advanceSeat, leaveSeat, takeSeat } from "../src/campus-seat.js";

const [l, g, m, t, u, f] = scienceFloors;
const { world, doors } = await offlineWorld({
  withBuildings: ["STC", "B1", "B2"],
});
world.group.updateMatrixWorld(true);
const trip = (p, y) => walkBothWays(world.walls, p, y, doors);
const aperture = (d, z = 0) => [
  d.x + Math.sin(d.angle) * z,
  d.z + Math.cos(d.angle) * z,
  d.y,
];
test("Every STC threshold is walkable from either side", () => {
  for (const d of stcDoors) {
    assert.ok(Math.abs(groundY(d.x, d.z, d.y) - d.y) < 0.06, d.name);
    trip([aperture(d, 0.533), aperture(d), aperture(d, -0.533)], d.y);
  }
});
test("The fixed banks match the drawing rows, reserving the front accessible spaces", () => {
  const seats = theatres.map((room) => {
    let n = 0;
    for (let i = 0; i < room.rows; i++)
      for (const r of banks(room, i)) n += r.count;
    return [room.name, n];
  });
  assert.deepEqual(seats, [
    ["1012", 446],
    ["0010", 152],
    ["0020", 152],
    ["0040", 152],
    ["0050", 152],
    ["0060", 149],
  ]);
});
for (const room of lowerHalls) {
  test("STC " + room.name + " from the lower gallery to the top riser", () => {
    const sign = room.name === "0040" ? 1 : -1;
    const d = stcDoors.find((d) => d.name === room.name);
    const inside = aperture(d, -0.91);
    const v = room.frame.local(inside[0], inside[1])[1];
    trip(
      [
        aperture(d, 0.828),
        aperture(d),
        inside,
        room.frame.point(3.515, v),
        room.frame.point(3.515, sign * 4.926),
        [...room.frame.point(15.615, sign * 4.926), l + 1.68],
      ],
      l,
    );
  });
}

const doorsFromHall = [
  [
    "1013",
    g,
    [
      [27.73, 47.786],
      [27.73, 49.327],
      [27.384, 52.991],
      [27.746, 56.891],
    ],
  ],
  [
    "2062",
    m,
    [
      [30.315, 76.798],
      [22.118, 76.78],
      [22.118, 73.733],
    ],
  ],
  [
    "3039",
    t,
    [
      [-8.846, 59.669],
      [-10.742, 59.669],
      [-10.742, 57.126],
      [-10.976, 53.242],
    ],
  ],
  [
    "3029",
    t,
    [
      [0.477, 59.669],
      [2.62, 59.669],
      [2.62, 53.235],
      [6.328, 53.558],
    ],
  ],
  [
    "3019",
    t,
    [
      [20.883, 59.669],
      [17.198, 59.669],
      [17.198, 57.134],
      [16.737, 53.677],
      [19.456, 53.638],
    ],
  ],
  [
    "3028",
    t,
    [
      [0.52, 59.669],
      [2.223, 59.669],
      [2.22, 63.064],
      [1.756, 67.53],
    ],
  ],
  [
    "3018",
    t,
    [
      [23.864, 59.669],
      [27.517, 59.669],
      [27.517, 63.186],
      [27.899, 70.391],
    ],
  ],
  [
    "3002",
    t,
    [
      [30.25, 59.67],
      [30.25, 63.931],
      [33.425, 63.931],
      [33.425, 68.407],
    ],
  ],
  [
    "4029",
    u,
    [
      [0.533, 59.669],
      [5.681, 59.669],
      [5.681, 57.004],
      [5.193, 52.719],
    ],
  ],
  [
    "4019",
    u,
    [
      [19.274, 59.669],
      [12.399, 59.669],
      [12.399, 56.987],
      [12.006, 52.719],
    ],
  ],
  [
    "4028",
    u,
    [
      [12.405, 59.669],
      [9.754, 59.669],
      [9.303, 65.771],
      [4.02, 65.771],
    ],
  ],
  [
    "4018",
    u,
    [
      [14.798, 59.669],
      [11.972, 59.669],
      [11.972, 63.518],
      [11.959, 69.788],
    ],
  ],
  [
    "4009",
    u,
    [
      [30.13, 65.442],
      [30.13, 69.081],
      [28.052, 69.081],
      [27.518, 72.31],
      [27.158, 75.597],
    ],
  ],
  [
    "4008",
    u,
    [
      [30.131, 64.659],
      [30.131, 69.473],
      [32.734, 69.473],
      [32.734, 75.662],
    ],
  ],
  [
    "5002",
    f,
    [
      [39.651, 67.146],
      [39.651, 71.914],
      [31.675, 71.914],
      [31.675, 70.778],
      [26.959, 70.785],
    ],
  ],
];
for (const [name, y, path] of doorsFromHall) {
  test("STC " + name + " between the benches from its corridor", () => {
    trip(path, y);
    assert.ok(scienceLocation(...path.at(-1), y).includes(name));
  });
}
test("The fifth floor corridor turns past the service core to the upper stair", () => {
  trip(
    [
      [39.497, 87.239],
      [39.571, 59.117],
      [36.415, 59.117],
      [36.415, 51.031],
      [35.114, 50.245],
    ],
    f,
  );
});
const seats = scienceSeats.filter((s) => s.id.startsWith("STC/"));
test("Lecture hall and seminar seats return to clear aisles at their own level", () => {
  assert.equal(seats.length, 149 + clubSeats.length);
  for (const { id, approach } of seats) {
    const p = new Player();
    const [x, z, y] = approach;
    p.place(x, z, 0, y);
    assert.equal(world.walls.blocked(p, 0.31), false, id);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.005, id);
    assert.ok(takeSeat(p), id);
    const still = { x: 0, y: 0 };
    for (let i = 0; i < 65; i++) advanceSeat(p, 1 / 60, still);
    assert.equal(p.seated.target.id, id);
    leaveSeat(p);
    for (let i = 0; i < 65 && p.seated; i++) advanceSeat(p, 1 / 60, still);
    assert.equal(p.seated, null, id);
    assert.deepEqual([p.x, p.z, p.y], approach, id);
  }
});
test("STC floors and overhead openings in the exported model line up with the routes", () => {
  const meshes = [];
  for (const name of ["STC", "B1", "B2", "STC 1012 seating"]) {
    const group = world.group.getObjectByName(name);
    assert.ok(group, name);
    group.traverse((o) => {
      if (o.isMesh) meshes.push(o);
    });
  }
  const ray = new Raycaster();
  ray.layers.enableAll();
  const up = new Vector3(0, 1, 0),
    down = new Vector3(0, -1, 0);
  function clear(id, x, z, y, plate = false) {
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.062, id);
    ray.set(new Vector3(x, y + 0.259, z), up);
    ray.far = 1.699;
    const [top] = ray.intersectObjects(meshes, false);
    assert.ok(
      !top,
      id + " at " + x + ", " + z + " meets " + top?.object.userData.surface,
    );
    if (plate) {
      ray.set(new Vector3(x, y + 0.247, z), down);
      ray.far = 0.401;
      const [floor] = ray.intersectObjects(meshes, false);
      assert.ok(
        floor && Math.abs(floor.point.y - y) < 0.106,
        id + " requires a physical sill",
      );
    }
  }
  for (const d of stcDoors)
    for (const depth of d.internal ? [-0.512, 0, 0.512] : [-0.512, 0])
      clear(d.name, ...aperture(d, depth), true);
  for (const stair of scienceStairs)
    for (let u = 0.081; u < stair.run; u += 0.341)
      clear("flight", ...stair.at(u, 0), stair.surface(u));
  for (const s of seats) clear(s.id, ...s.approach);
});
