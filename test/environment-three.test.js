import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { indexRoutes } from "../scripts/route-geometry.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import {
  atriumStairs,
  escapeStairs,
  ev3Doors,
  ev3Floors,
  ev3SeatNear,
  ev3Location,
  ev3Level,
} from "../src/environment-three-floor.js";
import {
  ev3AisleSeats,
  hallRows,
  meetings,
  seminars,
} from "../src/environment-three-seating.js";

const { world, doors, textures } = await offlineWorld({
  withBuildings: ["EV3"],
});
const { walls } = world;
const [g, m, t, f] = ev3Floors;
world.group.updateMatrixWorld(true);
function surfaces(x, y, z, dx, dy, dz, length) {
  const ray = new Raycaster(
    new Vector3(x, y, z),
    new Vector3(dx, dy, dz),
    0.001,
    length,
  );
  ray.layers.enableAll();
  return ray
    .intersectObject(world.group, true)
    .map(({ object }) =>
      object.material === textures.insideGlass
        ? "clear"
        : (object.userData.surface ?? object.material.name),
    );
}
test("EV3 vestibules have clear inner and outer moving leaves on each side", () => {
  for (const [x, z, d, r] of [
    [-104.98, 303.077, -1, 1.245],
    [-103.438, 303.067, 1, 1.23],
    [-76.73, 302.899, 1, 1.678],
    [-76.73, 302.899, -1, 1.678],
  ]) {
    assert.deepEqual(surfaces(x, g + 1.556, z, d, 0, 0, r), ["clear"]);
  }
});
test("EV3 looks outside across the café, north worktop, terrace and atrium roof", () => {
  const glass = ["EV3 vision"];
  for (const y of [g, m, t, f])
    assert.deepEqual(
      surfaces(-104.113, y + 1.601, 285.527, 0, 0, -1, 1.678),
      glass,
    );
  for (const y of [m, t, f])
    assert.deepEqual(
      surfaces(-78.521, y + 1.591, 285.54, 0, 0, -1, 1.734),
      glass,
    );
  assert.deepEqual(surfaces(-104.62, t + 1.6, 341.198, -1, 0, 0, 1.593), glass);
  assert.deepEqual(surfaces(-90.442, 4.63, 303.643, 0, 1, 0, 15.039), glass);
});
const cast = indexRoutes(world.group);
const fittings = world.group.children.filter(
  (g) => !g.name || g.name.startsWith("EV3"),
);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
function hit(x, y, z, direction, length) {
  return cast(
    fittings,
    new Raycaster(new Vector3(x, y, z), direction, 0.001, length),
  );
}
test("EV3 both stair systems have full standing clearance at each riser", () => {
  for (const a of [...atriumStairs, ...escapeStairs]) {
    for (const dx of [0, -0.277, 0.277])
      for (let j = 0; j < a.steps; j++) {
        const u = ((j + 0.5) * a.run) / a.steps,
          [x, z] = a.at(u, dx),
          y = a.surface(u);
        assert.ok(
          !hit(x, y + 0.224, z, up, 1.749),
          "clear headroom at " + [x, y, z],
        );
      }
  }
});
test("EV3 every accessible seat has a seat pan, clear knees, clear approach and headroom", () => {
  for (const s of ev3AisleSeats) {
    const [x, z, y] = s.approach;
    assert.ok(hit(s.x, s.y + 0.072, s.z, down, 0.172), s.id + " cushion");
    assert.ok(!hit(s.x, s.y + 0.027, s.z, up, 1.14), s.id + " back");
    assert.ok(!hit(x, y + 0.247, z, up, 1.603), s.id + " aisle");
    const forward = new Vector3(Math.sin(s.angle), 0, Math.cos(s.angle));
    assert.ok(!hit(s.x, s.y + 0.071, s.z, forward, 0.399), s.id + " knees");
  }
});
function walk(name, y, route) {
  test("EV3 " + name, () => walkBothWays(walls, route, y, doors));
}
walk("Ring Road through both assisted pairs to the EV1 side", g, [
  [-106.828, 303.79, g],
  [-104.31, 303.769, g],
  [-101.33, 303.73, g],
  [-85.08, 303.754, g],
  [-78.62, 303.745, g],
  [-76.592, 303.748, g],
  [-74.229, 303.66, g],
]);
walk("first landing to 2401, bends to 3834 and 4834", g, [
  [-98.095, 301.469, g],
  [-93.667, 301.469],
  [-89.223, 301.469, m],
  [-89.196, 299.636, m],
  [-89.171, 301.449, m],
  [-83.904, 301.469],
  [-78.948, 301.48, t],
  [-78.93, 303.278, t],
  [-83.612, 303.278],
  [-83.617, 305.026],
  [-78.995, 305.018, f],
  [-77.081, 305.042, f],
]);
walk("2401 west passage to the studio and the east return", m, [
  [-102.848, 306.991, m],
  [-101.354, 302.851, m],
  [-101.35, 295.634, m],
  [-101.33, 299.304, m],
  [-77.598, 299.358, m],
  [-76.832, 302.321, m],
  [-76.825, 306.725, m],
]);
walk("north café entrance and counter", g, [
  [-97.625, 283.47, g],
  [-97.624, 285.014, g],
  [-100.127, 285.101, g],
  [-100.128, 292.861, g],
]);
walk("paired auditorium exits", g, [
  [-84.486, 301.77, g],
  [-84.454, 298.887, g],
  [-82.226, 298.734, g],
  [-82.193, 301.786, g],
]);
walk("third-floor west lounge to 3229 terrace", t, [
  [-104.568, 304.191, t],
  [-100.699, 304.064, t],
  [-100.758, 342.983, t],
  [-104.482, 342.979, t],
  [-107.658, 342.976, t],
]);
walk("freestanding south stair ascends past the blind EV2 return", g, [
  [-76.154, 354.757, g],
  [-74.571, 354.749, g],
  [-74.518, 359.104],
  [-75.913, 359.091],
  [-75.92, 354.687, m],
  [-74.567, 354.687, m],
  [-74.53, 359.118],
  [-75.88, 359.12],
  [-75.92, 354.556, t],
  [-74.52, 354.521, t],
  [-74.52, 359.11],
  [-75.893, 359.119],
  [-75.918, 354.541, f],
  [-75.897, 351.332, f],
]);
for (const id of [
  "3406",
  "3408",
  "3412",
  "4408",
  "4412",
  "3401",
  "3403",
  "4401",
  "4403",
  "4407",
]) {
  const d = ev3Doors.find((d) => d.name === id);
  const x = Math.sin(d.angle),
    z = Math.cos(d.angle);
  const v = (k) => [d.x + x * k, d.z + z * k, d.y];
  walk(id + " threshold", d.y, [v(1.127), v(-0.824)]);
}
test("EV3 seating follows classroom and meeting room capacities with aisle approaches", () => {
  assert.equal(hallRows.flatMap((r) => r.chairs).length, 144);
  assert.deepEqual(
    seminars.map((s) => s.tables.reduce((n, row) => n + row.chairs.length, 0)),
    [26, 27, 60, 58, 58],
  );
  assert.deepEqual(
    meetings.map((room) => room.chairs.length),
    [9, 10, 8, 8, 8],
  );
  for (const seat of ev3AisleSeats) {
    const [x, z, y] = seat.approach;
    assert.equal(ev3SeatNear(x, z, y)?.id, seat.id);
    assert.ok(Math.abs(ev3Level(x, z, y) - y) < 0.061, seat.id + " floor");
    assert.ok(!walls.blocked({ x, z, y }, 0.315), seat.id + " approach");
  }
});
test("EV3 service action is in the café beside the counter", () => {
  const action = world.actions.find((a) => a.building === "EV3");
  assert.ok(
    action && ev3Location(action.x, action.z, action.y).includes("Café"),
  );
  assert.ok(!walls.blocked(action, 0.296));
});
