import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { upperLabel } from "../src/math-link.js";
import { fourth, third, mcGrid } from "../src/mc-grid.js";
import {
  fourthDoors,
  fourthClasses,
  fourthGrade,
  consulting,
} from "../src/mc-four-floor.js";
import { mcSeatNear, roomSeats } from "../src/mc-classrooms.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const { walls } = world;
const cast = indexRoutes(world.group);
const units = [...fourthClasses, consulting];
const groups = [
  "MC",
  "MC 02",
  "MC 03",
  "MC 04",
  "MC bridge",
  ...units.map((r) => "MC " + r.number),
].map((n) => world.group.getObjectByName(n));
function clear(a, b, n) {
  const v = b.clone().sub(a),
    far = v.length();
  const hit = cast(groups, new Raycaster(a, v.normalize(), 0.004, far - 0.005));
  assert.ok(!hit, n + " hit " + hit?.point.toArray().join(","));
}
const foot = (x, z, h) => new Vector3(x, fourthGrade(x, z) + h, z);
const plan = (...path) => path.map(([u, v]) => mcGrid.point(u, v));
test("MC west stair climbs from 3080 to 4101 and returns to the same landing", () => {
  const path = [
    [37.54, -76.627, third],
    [35.715, -76.627],
    [32.951, -76.627],
    [31.811, -76.627, 8.25],
    [31.811, -79.081, 8.25],
    [35.84, -79.081, fourth],
    [37.505, -79.081],
    [37.505, -81.311, fourth],
  ];
  walkBothWays(walls, path, third, doors);
  for (const h of [0.31, 1.15, 1.969]) {
    for (const [z, y0, y1] of [
      [-76.627, third, 8.25],
      [-79.081, fourth, 8.25],
    ]) {
      const at = (x, y) => new Vector3(x, y + h, z);
      clear(at(35.71, y0), at(32.99, y1), "flight " + z);
    }
  }
});
test("MC 04 the loop via 4125, 4128, 4127, 4126 and the mid hall", () => {
  walkBothWays(
    walls,
    plan(
      [20.448, 21.501],
      [20.448, -16.13],
      [17.41, -16.13],
      [17.41, -20.503],
      [-3.044, -20.503],
      [-29.849, -20.503],
      [-29.849, 21.628],
      [-3.041, 21.628],
      [-3.041, -20.422],
    ),
    fourth,
    doors,
  );
});
test("MC 04 reaches the closed DC link and the 4102 lifts", () => {
  walkBothWays(
    walls,
    plan(
      [-32.33, -30.46],
      [-30.5, -30.46],
      [-30.5, -20.58],
      [-29.822, -20.58],
      [-29.822, 21.597],
      [20.232, 21.597],
      [20.232, 27.71],
      [18.933, 27.71],
      [18.933, 32.158],
    ),
    fourth,
    doors,
  );
});
for (const d of fourthDoors.filter((d) => d.classroom)) {
  const offset =
    d.name.endsWith("rear") && ["4061", "4059"].includes(d.classroom)
      ? 0.858
      : 0.928;
  const at = (n) => [d.x + Math.sin(d.angle) * n, d.z + Math.cos(d.angle) * n];
  const p = [at(offset), at(0), at(-0.821)];
  test("MC " + d.name + " actual clear width and moving leaf", () => {
    walkBothWays(walls, p, fourthGrade(...p[0]), doors);
    for (const h of [0.37, 1.081, 1.929])
      clear(foot(...p[0], h), foot(...p[2], h), d.name);
  });
}
const counts = {
  4021: 112,
  4020: 126,
  4059: 120,
  4061: 122,
  4045: 104,
  4040: 72,
  4041: 68,
  4042: 66,
  4044: 16,
  4058: 66,
  4060: 66,
  4062: 16,
  4063: 66,
  4064: 46,
  4065: 20,
};
for (const r of units) {
  test(
    "MC " + r.number + " seats, room boundaries and aisle clearances",
    () => {
      const seats = roomSeats(r),
        name = "MC " + r.number;
      assert.equal(seats.length, counts[r.number]);
      assert.equal(upperLabel(...r.frame.point(0, 1.14), fourth), name);
      for (const seat of seats) {
        const origin = foot(seat.x, seat.z, 1.232);
        assert.ok(
          Math.abs(origin.y - seat.y - 0.765) < 0.012,
          seat.id + " grade",
        );
        if (r !== consulting) {
          const target = foot(...r.frame.point(0.293 * seat.u, 0.27), 2.053);
          clear(origin, target, seat.id + " view");
        }
        assert.ok(
          cast(
            groups,
            new Raycaster(
              foot(seat.x, seat.z, 0.608),
              new Vector3(0, -1, 0),
              0,
              0.206,
            ),
          ),
          seat.id + " cushion",
        );
        if (!seat.approach) continue;
        const [x, z, y] = seat.approach;
        assert.equal(
          walls.blocked({ x, z, y }, 0.311),
          false,
          seat.id + " landing " + [x, z].join(","),
        );
        assert.ok(
          Math.abs(fourthGrade(x, z) - y) < 0.079,
          seat.id + " floor at approach",
        );
        assert.equal(mcSeatNear(x, z, y)?.id, seat.id);
        assert.equal(mcSeatNear(x, z, y - 3.82)?.id === seat.id, false);
      }
    },
  );
}

test("The three small landings serve full climbs and descents between the aisles", () => {
  const paths = [
    [
      [-17.226, 21.596],
      [-17.226, 18.912],
      [-17.289, 16.422],
      [-17.41, 15.108],
      [-17.41, 1.64],
    ],
    [
      [-29.803, -18.272],
      [-27.197, -18.272],
      [-25.762, -18.272],
      [-17.153, -18.272],
      [-17.153, -1.499],
    ],
    [
      [-3.148, 4.312],
      [-5.535, 4.312],
      [-5.535, 6.635],
      [-5.363, 7.36],
      [-5.363, 15.767],
    ],
    [
      [-3.148, 4.312],
      [-5.535, 4.312],
      [-5.535, 1.738],
      [-5.44, -0.138],
      [-5.44, -7.977],
    ],
  ];
  for (const path of paths) walkBothWays(walls, plan(...path), fourth, doors);
});

test("The CS Consulting Centre has open clerestories above the 03 balcony", () => {
  const panes = [];
  for (const group of groups)
    group.traverse((o) => {
      if (o.isMesh) panes.push(o);
    });
  for (const x of [73.106, 74.655, 76.12, 77.549, 79.476]) {
    const ray = new Raycaster(
      new Vector3(x, 11.687, -61.064),
      new Vector3(0, 0, 1),
      0.002,
      5.121,
    );
    ray.layers.enableAll();
    const surfaces = ray
      .intersectObjects(panes, false)
      .map((h) => h.object.userData.surface ?? h.object.name);
    assert.deepEqual(surfaces, ["MC south vision"], "clerestory at " + x);
  }
});

test("The former double-height MC–DC link has no path through the construction site", () => {
  const [x, z] = mcGrid.point(-34.487, -30.41);
  assert.ok(walls.blocked({ x, z, y: fourth }, 0.311));
  const p = plan([-32.17, -30.392], [-35.511, -30.392]);
  const target = foot(...p[1], 1.42),
    origin = foot(...p[0], 1.42);
  assert.ok(
    cast(
      groups,
      new Raycaster(origin, target.sub(origin).normalize(), 0.003, 3.13),
    ),
  );
});
