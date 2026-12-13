import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { e7Location, e7Doors } from "../src/engineering-floor.js";
import { engineeringSeatNear } from "../src/engineering-seats.js";
import {
  seatNear,
  takeSeat,
  leaveSeat,
  advanceSeat,
} from "../src/campus-seat.js";
import { groundY, Player } from "../src/motion.js";

import {
  lab,
  labSeats,
  labDoors,
  wide,
  narrow,
} from "../src/engineering-ground-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const spaces = ["PSE", "E7 1427", "E7 1437", "E7 1401"].map((n) =>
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
  "1427 · step into the ground studio from beside the Engineering C&D",
  lab,
  [
    [1.917, 24.42],
    [1.964, 21.535],
    [2.072, 16.922],
    [2.186, 9.88],
    [2.044, -1.653],
    [-3.364, -1.495],
    [-9.325, -1.495],
    [-11.927, -1.497],
  ],
);
walk(
  "1427 · column breaks beside the third bank, through 1851 to the court",
  lab,
  [
    [15.14, 1.286],
    [15.14, 16.386],
    [8.588, 16.842],
    [8.641, 19.725],
    [11.55, 19.738],
    [11.531, 24.814],
    [14.416, 24.803],
  ],
);
walk("1437 · knock-through into the other studio before heading outside", lab, [
  [19.173, 16.844],
  [22.446, 16.849],
  [24.974, 16.865],
  [25.039, 21.231],
  [28.246, 21.664],
  [28.223, 24.863],
]);
walk(
  "1437 · along the windows from the demonstration frames to the podium",
  lab,
  [
    [28.25, 21.862],
    [28.455, 19.025],
    [28.59, 13.312],
    [28.566, 8.234],
    [28.451, 1.476],
  ],
);
walk(
  "1851 · between the old atrium and court, past the doors to the lab and café",
  lab,
  [
    [7.334, 24.637],
    [11.157, 24.647],
    [11.232, 33.278],
    [14.042, 33.272],
  ],
);
walk(
  "1401 · across the team bays past the concrete piers to the window workbenches",
  lab,
  [
    [-11.849, -1.482],
    [-9.875, -1.493],
    [0.026, -1.493],
    [0.096, -5.878],
    [3.693, -5.852],
  ],
);
test("The courtyard and lobby pairs retain clear thresholds at court and walking height", () => {
  for (const d of e7Doors.filter((d) => d.transom)) {
    const dx = Math.cos(d.angle),
      dz = -Math.sin(d.angle);
    const p = (u, h, k) =>
      new Vector3(d.x + dx * u - dz * k, d.y + h, d.z + dz * u + dx * k);
    for (const h of [0.077, 1.547, 2.067])
      for (const x of [-d.clear / 2 + 0.102, 0, d.clear / 2 - 0.102]) {
        clear(p(x, h, -0.224), p(x, h, 0.224), d.name);
        clear(p(x, h, 0.224), p(x, h, -0.224), d.name);
      }
  }
});
for (const d of labDoors) {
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

test("1427 and 1437 · accessible positions on the studio setup stay unoccupied", () => {
  for (const [room, n, free] of [
    [wide, 50, 4],
    [narrow, 15, 4],
  ]) {
    assert.equal(
      room.tables.reduce((a, t) => a + t.w / 1.524, 0),
      n,
    );
    const desk = room.tables[free];
    assert.equal(desk.chairs.length, 11);
    // Clear approach to the edge of the top, including the last 1.5 m
    // before the rolling base tucks under it.
    for (let i = 0; i <= 30; i++) {
      const [x, z] = lab.at(
        desk.x - desk.w / 2 + 0.381,
        desk.z + 0.856 + i * 0.05,
      );
      assert.ok(
        !world.walls.blocked({ x, z, y: lab.level }, 0.446),
        room.name + " station " + i,
      );
    }
  }
});
test("Team assembly and studio chairs sit on their injection moulded pans", () => {
  const counts = {},
    errors = [];
  for (const seat of labSeats) {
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
    if (!e7Location(seat.x, seat.z, lab.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    1427: 199,
    1437: 59,
    1401: 16,
  });
  assert.deepEqual(errors, []);
});
test("1401, 1427 and 1437 · sit and return at all 86 aisle seats", () => {
  const errors = [];
  assert.equal(labSeats.filter((c) => c.approach).length, 86);
  for (const seat of labSeats) {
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

test("Studio 1427 and 1437 · the central writing wall and presentation screen sightlines", () => {
  for (const seat of labSeats) {
    if (seat.id.startsWith("E7/1401")) continue;
    const target = seat.id.startsWith("E7/1427")
      ? point(lab, 21.234, 1.62, 6.533)
      : point(lab, 26.121, 1.737, 0.229);
    clear(new Vector3(seat.x, lab.level + 1.265, seat.z), target, seat.id);
  }
});
test("Studio glass · atrium, inside window, demonstration frames and team benches", () => {
  for (const [x, z, dx, dz, h] of [
    ...[-0.664, 0.381, 3.352, 5.169, 6.482, 7.86, 8.754].map((x) => [
      x,
      22.641,
      0,
      1,
      1.6,
    ]),
    [6.815, 0.009, 0, 1, 2.714],
    [2.426, -7.555, 0, 1, 1.651],
    [2.426, -7.555, 0, 1, 2.747],
    [31.017, 4.342, 1, 0, 1.587],
    [31.017, 4.342, 1, 0, 2.752],
    [25.174, 23.193, 0, 1, 1.574],
    [25.174, 23.193, 0, 1, 2.761],
  ]) {
    const a = point(lab, x - dx * 0.344, h, z - dz * 0.344);
    const end = point(lab, x + dx * 0.344, h, z + dz * 0.344);
    const hit = cast(
      spaces,
      new Raycaster(a, end.sub(a).normalize(), 0.002, 0.687),
    );
    assert.ok(
      hit?.object.material.transparent ||
        /glass|glazing|clear|vision/i.test(hit?.object.material.name),
      [x, z, h, hit?.object.material.name].join(","),
    );
    assert.doesNotMatch(
      hit.object.material.name,
      /insulated|spandrel|blue|shaded/i,
    );
  }
});
