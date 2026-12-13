import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { e7Location, station } from "../src/engineering-floor.js";
import { engineeringSeatNear } from "../src/engineering-seats.js";
import {
  seatNear,
  takeSeat,
  leaveSeat,
  advanceSeat,
} from "../src/campus-seat.js";
import { groundY, Player } from "../src/motion.js";

import {
  clinic,
  ideasSeats,
  ideasDoors,
  breakout,
  studio,
} from "../src/engineering-ideas-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const spaces = ["PSE", "E7 2409", "E7 2454–2466", "E7 2472"].map((n) =>
  world.group.getObjectByName(n),
);
function point(frame, x, y, z) {
  const [u, v] = frame.at(x, z);
  return new Vector3(u, frame.level + y, v);
}
function route(frame, coordinates) {
  return coordinates.map(([x, z, h]) => [
    ...frame.at(x, z),
    h === undefined ? undefined : frame.level + h,
  ]);
}
function clear(a, b, why) {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const hit = cast(
    spaces,
    new Raycaster(a, dir.normalize(), 0.003, len - 0.003),
  );
  assert.ok(
    !hit,
    why +
      " clipped " +
      hit?.object.material.name +
      " at " +
      hit?.point.toArray().join(","),
  );
}
function walk(label, frame, path) {
  test(label, () =>
    walkBothWays(world.walls, route(frame, path), frame.level, doors),
  );
}

test("E7 red stair landing to the projecting wall of 2409 via 2849", () => {
  walkBothWays(
    world.walls,
    [
      station(485, 566),
      station(547, 631),
      station(686, 647),
      ...route(clinic, [
        [11.487, 16.486],
        [11.521, 14.077],
      ]),
    ],
    clinic.level,
    doors,
  );
});
walk("2409 · from 2847 to 2849 through both recessed entrances", clinic, [
  [0.7555, -1.171],
  [0.7555, 1.554],
  [5.967, 1.533],
  [6.063, 14.472],
  [10.934, 14.139],
  [11.411, 14.279],
  [11.478, 16.651],
]);
walk("2409 · along Media B past the accessible desk", clinic, [
  [11.478, 16.597],
  [11.506, 14.127],
  [11.937, 13.456],
  [11.948, 1.422],
  [6.128, 1.384],
]);
walk(
  "2472 · through the door pair into the Event Space and along the aisle",
  clinic,
  [
    [11.519, 16.711],
    [11.518, 23.489],
    [11.263, 23.832],
    [-9.561, 23.819],
  ],
);
walk("2849 · from the blue well beyond the seminar rooms", clinic, [
  [-12.617, 16.659],
  [17.365, 16.624],
  [26.542, 16.61],
  [26.491, -1.167],
  [0.714, -1.078],
]);
for (const { id, lo, hi, x, other } of breakout) {
  const door = (lo + hi) / 2;
  const stop =
    other === null
      ? [[id === "2462" || id === "2458" ? x - 0.836 : x, 19.034]]
      : [
          [other + 0.527, 19.067],
          [other + 0.527, 23.713],
        ];
  walk(
    id +
      " · through the sidelight entrance" +
      (other === null ? "" : " into the event hall"),
    clinic,
    [[door, 16.642], [door, 18.961], ...stop],
  );
}
for (const z of [27.575, 31.364, 35.035]) {
  walk("2472 · clear between the rounds at " + z, clinic, [
    [-10.214, z],
    [13.927, z],
  ]);
}
for (const d of ideasDoors) {
  test(
    d.name +
      " · through the actual " +
      (d.single ? "single" : "paired") +
      " opening at " +
      d.z.toFixed(1),
    () => {
      const dx = Math.cos(d.angle),
        dz = -Math.sin(d.angle);
      const p = (u, y, v) =>
        new Vector3(d.x + dx * u - dz * v, d.y + y, d.z + dz * u + dx * v);
      for (const width of [-d.clear / 2 + 0.071, 0, d.clear / 2 - 0.071]) {
        for (const y of [0.097, 1.137, 2.063]) {
          const a = p(width, y, -0.344),
            b = p(width, y, 0.344);
          clear(a, b, d.name);
          clear(b, a, d.name);
        }
      }
      const inside = p(0, 0, -0.431),
        outside = p(0, 0, 0.451);

      const id = d.name.slice(3);
      const names = [inside, outside].map((p) => e7Location(p.x, p.z, d.y));
      assert.equal(
        names.filter((n) => n.includes(id)).length,
        1,
        names.join(" / "),
      );
    },
  );
}

test("PSE 2409 · all 29 rolling tables match the setup including the free position", () => {
  assert.equal(studio.tables.length, 10);
  assert.equal(
    studio.tables.reduce((n, t) => n + t.w / 1.524, 0),
    29,
  );
  assert.equal(studio.tables.at(-1).chairs.length, 11);
  const [x, z] = clinic.at(10.004, 13.779);
  assert.ok(!world.walls.blocked({ x, z, y: clinic.level }, 0.338));
});
test("Event and Clinic seating · match seat pans in the live room and permanent banquet model", () => {
  const counts = {},
    errors = [];
  for (const seat of ideasSeats) {
    const id = seat.id.split("/")[1];
    counts[id] = (counts[id] ?? 0) + 1;
    const hit = cast(
      spaces,
      new Raycaster(
        new Vector3(seat.x, seat.y + 0.076, seat.z),
        new Vector3(0, -1, 0),
        0.001,
        0.094,
      ),
    );
    if (!hit || Math.abs(hit.point.y - seat.y) > 0.021)
      errors.push(seat.id + " pan at " + hit?.point.y);
    if (!e7Location(seat.x, seat.z, clinic.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    2409: 115,
    2472: 192,
    2454: 6,
    2456: 6,
    2458: 8,
    2462: 8,
    2464: 6,
    2466: 6,
  });
  assert.deepEqual(errors, []);
});
test("IDEAs Clinic, breakouts and Event Space · use every aisle seat and return to the same place", () => {
  const errors = [];
  for (const seat of ideasSeats) {
    if (!seat.approach) continue;
    const [x, z, y] = seat.approach;
    if (world.walls.blocked({ x, z, y }, 0.314))
      errors.push(seat.id + " blocked");
    if (Math.abs(groundY(x, z, y) - y) > 0.001)
      errors.push(seat.id + " height");
    if (engineeringSeatNear(x, z, y)?.id !== seat.id)
      errors.push(seat.id + " wrong seat");
    if (engineeringSeatNear(x, z, y + 4.37)?.id === seat.id)
      errors.push(seat.id + " wrong floor");
    const p = new Player();
    p.place(x, z, seat.angle, y);
    if (seatNear(p)?.id !== seat.id || !takeSeat(p))
      errors.push(seat.id + " unavailable");
    else {
      for (let i = 0; i < 96; i++) advanceSeat(p, 1 / 90, { x: 0, y: 0 });
      assert.equal(p.seated.t, 1);
      assert.ok(Math.abs(p.y - seat.y) < 0.001);
      leaveSeat(p);
      for (let i = 0; i < 96 && p.seated; i++)
        advanceSeat(p, 1 / 90, { x: 0, y: 0 });
      assert.equal(p.seated, null);
      assert.ok(Math.hypot(p.x - x, p.z - z, p.y - y) < 0.002, seat.id);
    }
  }
  assert.deepEqual(errors, []);
});

test("2409 · both projections reach the writing wall", () => {
  for (const z of [3.881, 11.712]) {
    const target = point(clinic, 0.326, 2.238, z);
    clear(point(clinic, 5.928, 3.114, z), target, "projector " + z);
    for (const seat of ideasSeats) {
      if (!seat.id.startsWith("E7/2409/")) continue;
      clear(new Vector3(seat.x, clinic.level + 1.238, seat.z), target, seat.id);
    }
  }
});
test("2409 · see the studio through all seven panels along 2849", () => {
  const axis = new Vector3(-Math.cos(0.0228), 0, Math.sin(0.0228));
  for (const [x, z] of [
    [0.632, 15.571],
    [2.219, 15.571],
    [3.157, 15.571],
    [5.349, 15.571],
    [6.795, 15.571],
    [8.066, 15.571],
    [9.496, 15.571],
  ]) {
    const p = point(clinic, x, 1.574, z - 0.344);
    const hit = cast(spaces, new Raycaster(p, axis, 0.005, 0.692));
    assert.ok(
      hit?.object.material.transparent,
      x + "," + z + " got " + hit?.object.material.name,
    );
  }
});
