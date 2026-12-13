import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3, DoubleSide } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { Player, groundY } from "../src/motion.js";
import { scienceLocation } from "../src/science-floor.js";
import { biologyFloors } from "../src/science-levels.js";
import { biologyClassDoors, banks370 } from "../src/biology-classroom-floor.js";
import { scienceSeats } from "../src/science-seats.js";
import { advanceSeat, leaveSeat, takeSeat } from "../src/campus-seat.js";

const [g, m, t] = biologyFloors;
const buildings = ["B1", "B2", "STC"];
const { world, doors } = await offlineWorld({ withBuildings: buildings });
world.group.updateMatrixWorld(true);
const shells = [];
for (const obj of world.group.children)
  if (buildings.includes(obj.name)) {
    obj.traverse((o) => {
      if (o.isMesh) shells.push(o);
    });
  }
function hits(origin, target) {
  const a = new Vector3(...origin),
    v = new Vector3(...target).sub(a);
  const ray = new Raycaster(a, v.clone().normalize(), 0.003, v.length());
  ray.layers.enableAll();
  return ray.intersectObjects(shells, false);
}
function finishes(origin, target) {
  return hits(origin, target).map(
    (h) =>
      h.object.userData.surface +
      " near " +
      h.point.toArray().map((n) => n.toFixed(3)),
  );
}
function support(x, z, y) {
  const point = [x, y + 0.68, z];
  const floors = hits(point, [x, y - 0.21, z]);
  assert.ok(
    floors.length && Math.abs(floors[0].point.y - y) < 0.03,
    "Missing floor at " + [x, y, z] + ": " + (floors[0]?.point.y ?? "-"),
  );
  assert.deepEqual(
    finishes([x, y + 0.092, z], [x, y + 2.024, z]),
    [],
    "Inside " + [x, y, z],
  );
}
function trip(points, y) {
  walkBothWays(world.walls, points, y, doors);
}
for (const d of biologyClassDoors) {
  test(d.building + " " + d.name + " opens through the full wall depth", () => {
    const at = (s) => [
      d.x + Math.sin(d.angle) * s,
      d.z + Math.cos(d.angle) * s,
      d.y,
    ];
    trip([at(0.815), at(0), at(-1.233)], d.y);
    for (const k of [-1.174, -0.382, 0.187]) support(...at(k));
    for (const h of [0.073, 1.428, 2.018])
      for (const s of [-0.267, 0.268]) {
        const p = (k) => {
          const [x, z, y] = at(k);
          return [x + s * Math.cos(d.angle), y + h, z - s * Math.sin(d.angle)];
        };
        assert.deepEqual(finishes(p(0.526), p(-1.089)), [], [s, h].join(","));
      }
  });
}
const classrooms = [
  [
    "169",
    g,
    [
      [59.78, 42.982],
      [56.726, 42.982],
      [56.726, 44.44],
      [48.319, 44.44],
      [48.319, 47.469],
      [56.726, 47.469],
      [56.726, 49.076],
      [59.694, 49.076],
    ],
  ],
  [
    "266",
    m,
    [
      [64.147, 18.833],
      [64.147, 16.057],
      [67.093, 16.057],
      [71.969, 16.057],
      [71.969, 13.389],
    ],
  ],
  [
    "273",
    m,
    [
      [59.741, 43.082],
      [57.199, 43.082],
      [57.199, 41.608],
      [52.137, 41.608],
    ],
  ],
  [
    "370",
    t,
    [
      [41.866, 38.472],
      [41.866, 35.958],
      [41.528, 34.646],
      [41.528, 28.823],
      [52.404, 28.823],
      [52.404, 27.38],
      [59.792, 27.38],
    ],
  ],
  [
    "374",
    t,
    [
      [59.79, 49.68],
      [56.751, 49.68],
      [56.751, 51.95],
      [48.177, 51.95],
      [48.177, 57.948],
      [56.751, 57.948],
      [56.751, 59.966],
      [59.737, 59.966],
    ],
  ],
  [
    "378",
    t,
    [
      [59.852, 60.601],
      [68.738, 60.601],
      [68.738, 70.903],
      [59.872, 70.903],
    ],
  ],
  [
    "149",
    g,
    [
      [-20.534, 27.407],
      [-20.534, 30.474],
      [-18.1, 30.474],
      [-18.1, 38.429],
      [-12.127, 38.429],
      [-12.127, 30.455],
      [-9.563, 30.455],
      [-9.563, 27.515],
    ],
  ],
  [
    "150",
    g,
    [
      [-9.567, 27.313],
      [-9.567, 24.874],
      [-4.202, 24.874],
      [-4.202, 18.521],
      [1.969, 18.521],
      [1.969, 24.881],
      [1.404, 24.881],
      [1.404, 27.395],
    ],
  ],
  [
    "151",
    g,
    [
      [-5.906, 27.402],
      [-5.906, 29.989],
      [-0.43, 29.989],
      [-0.43, 35.861],
      [5.941, 35.861],
      [5.941, 29.986],
      [5.061, 29.986],
      [5.061, 27.415],
    ],
  ],
  [
    "351",
    t,
    [
      [-20.562, 27.41],
      [-20.562, 30.222],
      [-17.276, 30.222],
      [-17.276, 38.476],
      [-13.121, 38.476],
      [-13.121, 30.221],
      [-9.588, 30.221],
      [-9.588, 27.415],
    ],
  ],
  [
    "355",
    t,
    [
      [-5.94, 27.39],
      [-5.94, 30.413],
      [-3.443, 30.413],
      [-3.443, 38.436],
      [2.715, 38.436],
      [2.715, 30.43],
      [5.045, 30.43],
      [5.045, 27.391],
    ],
  ],
];
for (const [id, y, points] of classrooms) {
  test(
    "Biology " + id + " from the hall between the workstations and back",
    () => {
      trip(points, y);
      for (const [x, z] of points) {
        support(x, z, y);
        assert.ok(Math.abs(groundY(x, z, y) - y) < 0.007, [x, z, y]);
      }
      const [x, z] = points[Math.floor(points.length / 2)];
      assert.ok(
        scienceLocation(x, z, y).includes(id),
        scienceLocation(x, z, y),
      );
    },
  );
}

test("Gleave's Library, the conference room and the ends of 370's rows have clear standing returns", () => {
  const seats = scienceSeats.filter((s) => /^B1\/(266|273|370)\//.test(s.id));
  assert.equal(banks370.length * 5, 80);
  assert.equal(seats.length, 26 + 12 + 32);
  for (const { id, approach } of seats) {
    const [x, z, y] = approach;
    const p = new Player();
    p.place(x, z, 0, y);
    assert.equal(world.walls.blocked(p, 0.31), false, id);
    support(x, z, y);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.005, id);
    assert.ok(takeSeat(p), id);
    for (let i = 0; i < 65; i++) advanceSeat(p, 1 / 60, { x: 0, y: 0 });
    assert.equal(p.seated.target.id, id);
    leaveSeat(p);
    for (let i = 0; i < 65 && p.seated; i++)
      advanceSeat(p, 1 / 60, { x: 0, y: 0 });
    assert.equal(p.seated, null, id);
    assert.deepEqual([p.x, p.z, p.y], approach, id);
  }
});
function windowView(start, end) {
  const panes = hits(start, end);
  assert.deepEqual(
    panes.map((p) => p.object.userData.surface),
    ["Science vision"],
    start.join(","),
  );
  const { object, face } = panes[0];
  assert.equal(object.material.side, DoubleSide);
  assert.ok(object.material.transparent && !object.material.depthWrite);
  const n = face.normal.clone().transformDirection(object.matrixWorld);
  assert.ok(
    n.dot(new Vector3(...end).sub(new Vector3(...start)).normalize()) > 0.98,
  );
}
test("B1 outside and retained interior walls have a single vision pane", () => {
  for (const x of [65.519, 68.381])
    windowView([x, m + 1.666, 10.834], [x, m + 1.666, 9.003]);
  windowView([71.368, m + 1.647, 13.308], [73.238, m + 1.647, 13.308]);
  for (const z of [62.866, 65.631, 68.502, 71.11])
    windowView([71.604, t + 1.671, z], [73.43, t + 1.671, z]);
  for (const [y, stations] of [
    [g, [41.851, 43.495, 47.384, 48.917]],
    [t, [49.007, 52.848, 54.475, 58.382, 60.027]],
  ]) {
    for (const z of stations)
      windowView([48.095, y + 1.785, z], [46.38, y + 1.785, z]);
  }
});
test("B2 rooms face the atrium or the QNC walk through the actual masonry", () => {
  for (const x of [-10.203, -5.144, -2.991, 2.139])
    windowView([x, g + 1.735, 15.606], [x, g + 1.735, 13.818]);
  for (const y of [g, t])
    for (const x of [
      -21.13, -16.278, -13.799, -8.906, -6.543, -1.608, 0.827, 5.603,
    ])
      windowView([x, y + 1.714, 38.701], [x, y + 1.714, 40.509]);
});
