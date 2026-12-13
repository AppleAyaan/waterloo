import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { e5Location } from "../src/design-floor.js";
import { engineeringSeatNear } from "../src/engineering-seats.js";
import {
  seatNear,
  takeSeat,
  leaveSeat,
  advanceSeat,
} from "../src/campus-seat.js";
import { groundY, Player } from "../src/motion.js";

import {
  gear,
  gearDoors,
  gearSeats,
  commons,
} from "../src/design-gear-floor.js";
import { drawing } from "../src/engineering-axes.js";
import { e5Y } from "../src/design-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["E5"] });
const cast = indexRoutes(world.group);
const spaces = ["E5", "E5 2108", "E5 2103"].map((n) =>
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

walk(
  "2108 · across 2811, through 2113 and out the other side of the Commons",
  gear,
  [
    [-2.194, 5.32],
    [-2.194, 24.809],
    [6.234, 24.809],
    [15.214, 24.809],
    [15.214, 12.991],
    [15.88, 12.301],
    [15.88, 6.228],
    [21.87, 6.228],
    [21.87, 1.421],
  ],
);
walk("2103 · from 2814 into the conference room", gear, [
  [-1.527, 6.88],
  [2.191, 6.88],
  [4.417, 6.729],
  [4.417, 4.399],
  [0.551, 4.399],
  [0.551, 1.087],
  [4.838, 1.087],
]);
walk("2816 · both singles and the recess at 2106", gear, [
  [-1.339, 6.88],
  [8.454, 6.88],
  [8.454, 9.135],
  [8.454, 6.88],
  [15.995, 6.88],
  [27.218, 6.88],
]);
walk("2108 · two complete circuits of the desktop aisles", gear, [
  [6.322, 24.809],
  [8.201, 24.809],
  [8.201, 16.31],
  [21.076, 16.31],
  [21.076, 19.712],
  [8.201, 19.712],
  [8.201, 24.809],
  [19.15, 24.809],
  [19.15, 27.942],
  [20.974, 27.942],
  [20.974, 12.674],
  [16.171, 12.674],
  [16.171, 9.774],
]);
for (const d of gearDoors) {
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
    },
  );
}
test("2108 · separate east and west pairs and both double-height workbays below the slab", () => {
  assert.equal(gearDoors.filter((d) => d.name === "E5 2108").length, 2);
  assert.equal(gearDoors.length, 6);
  const count = commons.tables.reduce(
    (t, g) => ((t[Number(g.laptop)] += g.chairs.length), t),
    [0, 0],
  );
  assert.deepEqual(count, [64, 29]);
  for (const [x, z] of [
    [25.78, 20.771],
    [26.793, 26.383],
  ]) {
    const a = point(gear, x, 2.563, z),
      b = point(gear, x, -3.597, z);
    clear(a, b, "Workbay void");
    clear(b, a, "Workbay void");
    assert.equal(e5Y(...drawing(a.x, a.z), a.x, a.z, gear.level), undefined);
  }
});
test("E5 Commons and conference room seats match their pans and room boundaries", () => {
  const counts = {},
    errors = [];
  for (const seat of gearSeats) {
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
    if (!e5Location(seat.x, seat.z, gear.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    2103: 12,
    2108: 93,
  });
  assert.deepEqual(errors, []);
});
test("Sit and return at all E5 Commons and conference room aisle seats", () => {
  const errors = [];
  assert.equal(gearSeats.filter((c) => c.approach).length, 105);
  for (const seat of gearSeats) {
    if (!seat.approach) continue;
    const [x, z, y] = seat.approach;
    if (Math.hypot(x - seat.x, z - seat.z) > 0.938)
      errors.push(seat.id + " approach too far");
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

test("2108 · each desktop has a clear seated sightline to the centre of the screen", () => {
  for (const t of commons.tables)
    if (!t.laptop)
      for (const c of t.chairs) {
        const eye = point(gear, c.x, 1.202, c.z);
        const screen = point(
          gear,
          c.x + 0.756 * Math.sin(c.yaw),
          1.077,
          c.z + 0.756 * Math.cos(c.yaw),
        );
        clear(eye, screen, "monitor at " + c.x + "," + c.z);
      }
});
test("2103 · clear sightline from all twelve chairs to the meeting display", () => {
  for (const seat of gearSeats.slice(0, 12)) {
    const eye = new Vector3(seat.x, gear.level + 1.212, seat.z);
    clear(eye, point(gear, 0.158, 1.643, 2.762), seat.id);
  }
});
test("2811 · an open recess between the two washroom doors and two distinct elevator reveals", () => {
  for (const h of [0.191, 1.012, 2.017]) {
    const a = point(gear, -0.702, h, 16.831),
      b = point(gear, 0.987, h, 16.831);
    clear(a, b, "vestibule");
    clear(b, a, "vestibule");
  }
  for (const z of [9.291, 12.919]) {
    const a = point(gear, -0.752, 1.492, z);
    const dir = point(gear, 0.13, 1.492, z).sub(a).normalize();
    const h = cast(spaces, new Raycaster(a, dir, 0.001, 0.597));
    assert.ok(
      h && Math.abs(h.distance - 0.565) < 0.012,
      "recessed lift at " + z + " hit " + h?.distance,
    );
  }
});
