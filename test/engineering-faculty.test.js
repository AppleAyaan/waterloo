import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { e7Location } from "../src/engineering-floor.js";
import { engineeringSeatNear } from "../src/engineering-seats.js";
import {
  seatNear,
  takeSeat,
  leaveSeat,
  advanceSeat,
} from "../src/campus-seat.js";
import { groundY, Player } from "../src/motion.js";

import {
  faculty,
  facultyDoors,
  facultySeats,
  roundtables,
  hallSections,
} from "../src/engineering-faculty-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const spaces = [
  "PSE",
  "E7 7303",
  "E7 7301",
  "E7 7331",
  "E7 7411",
  "E7 7431",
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
  "7834 · red stair landing through the two leaves to the window study",
  faculty,
  [
    [35.132, 24.873],
    [32.482, 24.883],
    [32.485, 16.305],
    [32.485, 7.426],
    [32.479, -3.962],
    [32.481, -6.161],
  ],
);
walk(
  "Faculty Hall · both pairs from the lobby to the front and out through the single",
  faculty,
  [
    [31.2, 6.508],
    [27.943, 6.504],
    [27.97, 10.217],
    [31.19, 10.217],
    [27.95, 10.211],
    [27.919, 8.343],
    [16.892, 8.356],
    [16.974, 13.519],
    [16.97, 16.625],
    [26.701, 17.106],
    [31.434, 17.127],
  ],
);
walk(
  "7824 and 7826 · two routes through the north wing, both 7331 entrances",
  faculty,
  [
    [30.612, -1.677],
    [7.362, -1.665],
    [7.36, 16.529],
    [-7.013, 16.547],
    [-7.041, 10.159],
    [-4.546, 10.156],
    [-4.547, 9.029],
    [-5.422, 8.928],
    [-5.421, 5.337],
    [-7.017, 5.305],
    [-7.011, -1.241],
    [7.369, -1.226],
  ],
);
walk(
  "7853 · from upper south spine around the conference table and back to the lifts",
  faculty,
  [
    [31.611, -1.679],
    [59.361, -1.677],
    [59.37, 1.305],
    [56.27, 1.304],
    [56.273, 0.741],
    [51.446, 1.049],
    [51.453, 9.453],
    [52.003, 10.411],
    [55.841, 10.432],
    [56.069, 10.006],
    [58.367, 9.997],
    [58.363, 17.129],
    [37.819, 17.134],
    [33.167, 15.914],
  ],
);
walk(
  "7431 · from 7847 through the half-glass return into the small meeting room",
  faculty,
  [
    [56.875, -1.107],
    [72.665, -1.12],
    [72.662, 5.69],
    [70.711, 5.692],
    [69.981, 5.698],
    [72.668, 5.695],
    [72.679, 16.611],
    [59.68, 16.6],
  ],
);
for (const d of facultyDoors) {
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
        (p) => e7Location(p.x, p.z, d.y) ?? "",
      );
      assert.equal(
        names.filter((n) => n.includes(id)).length,
        1,
        names.join(" / "),
      );
    },
  );
}

test("Faculty Hall, boardroom and study seats match their pans and room boundaries", () => {
  const counts = {},
    errors = [];
  for (const seat of facultySeats) {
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
    if (!e7Location(seat.x, seat.z, faculty.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    7303: 59,
    7363: 59,
    7411: 25,
    7331: 15,
    7431: 8,
    7301: 4,
  });
  assert.deepEqual(errors, []);
});
test("Sit and return at all Faculty Hall, boardroom and study aisle seats", () => {
  const errors = [];
  assert.equal(facultySeats.filter((c) => c.approach).length, 78);
  for (const seat of facultySeats) {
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

test("Faculty Hall · current UW room inventory with an open partition", () => {
  assert.equal(facultyDoors.length, 17);
  for (const { id, desks } of hallSections) {
    assert.equal(desks.length, 31);
    const z = id === 7303 ? 3.985 : 12.128;
    for (const d of desks)
      for (const c of d.chairs) {
        clear(
          point(faculty, c.x, 1.237, c.z),
          point(faculty, 14.909, 1.962, z),
          id + " from " + c.x + "," + c.z,
        );
      }
  }
});
test("Conference tables and displays match their own room", () => {
  const sets = [
    [7411, 53.822, 1.998, 10.948],
    [7331, 0.188, 1.807, 7.841],
    [7431, 68.596, 1.759, 7.934],
  ];
  for (const [id, x, y, z] of sets)
    for (const c of roundtables.find((a) => a.id === id).chairs)
      clear(
        point(faculty, c.x, 1.253, c.z),
        point(faculty, x, y, z),
        id + " seat at " + c.x + "," + c.z,
      );
});

test("7431 and the final red stair vestibule have a single glazed light with a solid barrier", () => {
  for (const [x, z, dx, dz] of [
    [71.644, 7.735, 1, 0],
    [71.644, 9.749, 1, 0],
    [31.316, 22.922, 0, 1],
    [34.019, 22.922, 0, 1],
    [36.125, 22.922, 0, 1],
  ]) {
    for (const h of [1.043, 1.656, 2.021]) {
      const a = point(faculty, x - dx * 0.238, h, z - dz * 0.238),
        b = point(faculty, x + dx * 0.238, h, z + dz * 0.238);
      const ray = new Raycaster(a, b.sub(a).normalize(), 0.001, 0.476);
      ray.layers.enableAll();
      assert.deepEqual(
        ray
          .intersectObject(spaces[0], true)
          .map((hit) => hit.object.userData.surface),
        ["Clear interior glazing"],
        [x, z, h].join(","),
      );
    }
    assert.ok(world.walls.blocked(point(faculty, x, 0.009, z), 0.314));
  }
});
test("Both Hall projectors and the boardroom lens have clear throws", () => {
  for (const z of [3.985, 12.128])
    clear(
      point(faculty, 21.431, 2.729, z),
      point(faculty, 14.909, 1.953, z),
      "Hall",
    );
  clear(
    point(faculty, 53.822, 2.577, 8.355),
    point(faculty, 53.822, 2.043, 10.938),
    "7411",
  );
});
