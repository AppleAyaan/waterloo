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
  mme,
  mmeDoors,
  mmeSeats,
  teachingRooms,
} from "../src/design-teach-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["E5"] });
const cast = indexRoutes(world.group);
const spaces = [
  "E5",
  "E5 3101",
  "E5 3102",
  "E5 3052",
  "E5 3812A",
  "E5 3812",
].map((n) => world.group.getObjectByName(n));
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
  "3812 · E3 bridge door by the study tables, both MME approaches and the black stair",
  mme,
  [
    [21.498, 19.718],
    [-5.559, 19.718],
    [-6.944, 16.397],
    [-9.616, 16.397],
    [-9.622, -1.161],
    [-24.796, -1.151],
    [-24.796, 1.211],
    [-24.935, 3.874],
    [-19.282, 3.877],
  ],
);
walk("3102 · recessed double from 3812 to the 3809 single", mme, [
  [9.439, 19.698],
  [9.437, 16.157],
  [10.364, 15.842],
  [10.337, 1.661],
  [6.221, 1.631],
  [6.221, -1.155],
]);
walk(
  "3101 · single from E7, around the partition and through the bridge doors",
  mme,
  [
    [13.981, -3.268],
    [13.977, -1.216],
    [14.856, -1.216],
    [14.856, 1.484],
    [12.041, 1.479],
    [12.051, 16.314],
    [18.279, 16.669],
    [20.246, 16.821],
    [20.246, 19.712],
    [21.359, 19.716],
  ],
);
walk("3101 · through the central aisle toward the chalkboards", mme, [
  [12.026, 14.811],
  [12.012, 8.662],
  [20.472, 8.668],
  [20.474, 1.575],
  [14.856, 1.554],
]);
walk("3102 · either side of the concrete beam to the presentation floor", mme, [
  [10.324, 1.599],
  [10.321, 8.656],
  [0.982, 8.662],
  [0.988, 16.191],
  [8.114, 16.038],
  [9.417, 15.734],
]);
for (const d of mmeDoors) {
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
      const names = [inside, outside].map(
        (p) => e5Location(p.x, p.z, d.y) ?? "",
      );
      assert.equal(
        names.filter((n) => n.includes(id)).length,
        1,
        names.join(" / "),
      );
    },
  );
}

test("E5 classroom and west gallery seats match their pans and room boundaries", () => {
  const counts = {},
    errors = [];
  for (const seat of mmeSeats) {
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
    if (!e5Location(seat.x, seat.z, mme.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    3101: 114,
    3102: 118,
    3052: 20,
    "3812A": 12,
    3812: 29,
  });
  assert.deepEqual(errors, []);
});
test("Sit and return at all E5 classroom and west gallery aisle seats", () => {
  const errors = [];
  assert.equal(mmeSeats.filter((c) => c.approach).length, 99);
  for (const seat of mmeSeats) {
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

test("Five room doors and a closed partition leave every seated sightline to the front clear", () => {
  assert.equal(mmeDoors.length, 5);
  for (const { id, front, facing, tables } of teachingRooms) {
    for (const t of tables)
      for (const c of t.chairs) {
        const z = id === 3052 ? 3.873 : c.z < 8.641 ? 5.138 : 12.142;
        clear(
          point(mme, c.x, 1.237, c.z),
          point(mme, front - facing * 0.392, 2.071, z),
          id + " from " + c.x + "," + c.z,
        );
      }
  }
});
test("Each ceiling projector has a clear throw in the packed E5 shell", () => {
  for (const { id, front, facing, beam } of teachingRooms) {
    for (const z of id === 3052 ? [3.873] : [5.138, 12.142]) {
      const x = id === 3052 ? -22.381 : beam + facing * 0.759;
      clear(
        point(mme, x + facing * 0.285, 2.499, z),
        point(mme, front - facing * 0.393, 2.091, z),
        id + " lens at " + x + "," + z,
      );
    }
  }
});

test("3052 · no legacy atrium mullion or sheet of glass through the teaching wall", () => {
  for (const z of [1.477, 3.887, 6.41])
    for (const h of [1.292, 2.423]) {
      const a = point(mme, -18.309, h, z),
        b = point(mme, -17.623, h, z);
      const ray = new Raycaster(a, b.sub(a).normalize(), 0.003, 0.676);
      ray.layers.enableAll();
      assert.deepEqual(
        ray
          .intersectObject(spaces[0], true)
          .map((hit) => hit.object.userData.surface),
        [],
        [z, h].join(","),
      );
    }
});
