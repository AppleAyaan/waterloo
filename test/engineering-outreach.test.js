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
  outreach,
  outreachDoors,
  outreachSeats,
  carrels,
} from "../src/engineering-outreach-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const spaces = ["PSE", "E7 1327", "E7 1331", "E7 1302", "E7 1414"].map((n) =>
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
  "1826 · from the east walk to the donor wall, through the outer doors",
  outreach,
  [
    [-1.13, -9.31],
    [-1.107, -5.357],
    [-1.125, 6.739],
    [-1.133, 24.61],
    [4.256, 24.624],
  ],
);
walk(
  "1302 · both doorways from the east lobby, with room to pass the study desks",
  outreach,
  [
    [28.315, 4.487],
    [25.142, 4.487],
    [19.075, 4.547],
    [13.62, 4.469],
    [13.588, 6.715],
    [13.586, 10.192],
    [12.605, 18.373],
    [12.559, 23.991],
  ],
);
walk("1302 · through the study rows, then along the windows", outreach, [
  [13.576, 6.735],
  [13.599, 0.214],
  [11.243, -0.313],
  [11.255, -6.04],
  [2.141, -6.008],
  [2.145, -0.058],
]);
walk("1327 · from the north corridor to the RoboHub gallery", outreach, [
  [-1.129, 14.133],
  [2.095, 14.167],
  [5.283, 14.211],
  [5.285, 9.436],
  [8.416, 9.378],
  [11.14, 9.384],
]);
walk(
  "1331 · through the rear gallery door then past the glazed front to 1826",
  outreach,
  [
    [10.786, 21.877],
    [8.586, 21.87],
    [5.391, 21.862],
    [5.323, 16.336],
    [2.091, 16.314],
    [-1.064, 16.333],
  ],
);
walk(
  "1327 / 1331 · join the teaching areas as at the STEMpowered event",
  outreach,
  [
    [5.351, 9.659],
    [5.344, 14.869],
    [5.349, 20.522],
    [5.473, 21.827],
  ],
);
walk(
  "1414 · from the atrium, between the benches and the cafe tables",
  outreach,
  [
    [31.61, 24.627],
    [38.271, 24.628],
    [37.236, 32.355],
    [37.164, 34.596],
  ],
);
for (const d of outreachDoors) {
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

test("11 computer workstations and a clear return desk in 1302", () => {
  assert.equal(carrels.length, 12);
  assert.equal(carrels.filter((c) => c.screen).length, 11);
});
test("Outreach, study and C&D seats match their pans and room boundaries", () => {
  const counts = {},
    errors = [];
  for (const seat of outreachSeats) {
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
    if (!e7Location(seat.x, seat.z, outreach.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    1327: 26,
    1331: 26,
    1302: 60,
    1414: 12,
  });
  assert.deepEqual(errors, []);
});
test("Sit and return at all Outreach, café and study aisle seats", () => {
  const errors = [];
  assert.equal(outreachSeats.filter((c) => c.approach).length, 64);
  for (const seat of outreachSeats) {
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

test("Both projection screens are visible from all 52 Outreach chairs", () => {
  for (const seat of outreachSeats) {
    if (seat.id.startsWith("E7/13") && !seat.id.startsWith("E7/1302")) {
      const target = point(
        outreach,
        0.534,
        2.022,
        seat.id.startsWith("E7/1327") ? 11.515 : 19.038,
      );
      clear(
        new Vector3(seat.x, outreach.level + 1.265, seat.z),
        target,
        seat.id,
      );
    }
  }
});
test("A single pane at eye height beside each public gallery and across the front windows", () => {
  for (const [x, z, dx, dz, h] of [
    [1.971, 22.676, 0, 1, 1.452],
    [6.822, 22.676, 0, 1, 2.534],
    [10.467, 8.522, 0, 1, 1.37],
    [10.726, 5.32, 0, 1, 1.451],
    [20.328, 5.32, 0, 1, 1.457],
    [5.771, -7.555, 0, 1, 1.648],
    [5.771, -7.555, 0, 1, 2.779],
    [21.751, -7.555, 0, 1, 1.648],
    [21.751, -7.555, 0, 1, 2.779],
  ]) {
    const a = point(outreach, x - dx * 0.344, h, z - dz * 0.344);
    const end = point(outreach, x + dx * 0.344, h, z + dz * 0.344);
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

test("1339 · three glazed fronts, one continuous double-height void and no way through the display glass", () => {
  const shell = spaces[0];
  for (const [x, z, dx, dz] of [
    [25.164, 22.676, 0, 1],
    [15.786, 20.376, 1, 0],
    [26.914, 19.127, 1, 0],
  ]) {
    for (const h of [1.246, 1.607]) {
      const a = point(outreach, x - dx * 0.255, h, z - dz * 0.255);
      const b = point(outreach, x + dx * 0.255, h, z + dz * 0.255);
      const ray = new Raycaster(a, b.sub(a).normalize(), 0.001, 0.51);
      ray.layers.enableAll();
      const hits = ray.intersectObject(shell, true);
      assert.deepEqual(
        hits.map((hit) => hit.object.userData.surface),
        ["Clear interior glazing"],
      );
      const p = point(outreach, x, 0.01, z);
      assert.ok(world.walls.blocked(p, 0.314));
    }
  }
  const base = point(outreach, 20.17, 1.88, 18.038),
    top = point(outreach, 20.17, 7.469, 18.038);
  clear(base, top, "RoboHub opening");
  clear(top, base, "RoboHub opening");
});
test("1339 · UW fleet dimensions hold from the floor and from the mobile demonstration deck", () => {
  const g = world.group.getObjectByName("E7 1339");
  assert.ok(g.userData.eyeMax > outreach.level + 6.25);
  for (const [x, z, base, h] of [
    [25.134, 21.445, 0, 1.75],
    [21.687, 14.322, 0.184, 0.58],
  ]) {
    const p = point(outreach, x, base + h + 0.016, z + 0.012);
    const ray = new Raycaster(p, new Vector3(0, -1, 0), 0.001, 0.037);
    ray.layers.enableAll();
    const hit = ray.intersectObject(g, true)[0];
    assert.ok(hit && Math.abs(hit.point.y - outreach.level - base - h) < 0.006);
  }
});
test("The four existing pedestrian lines stay clear between the atrium, clinic and both east corridors", () => {
  for (const [a, b, c, d] of [
    [401.87, -60.89, 402.46, -35.39],
    [402.46, -35, 428.96, -35.6],
    [406.46, -32.16, 407, -8.47],
    [424.36, -32.57, 423.62, -65.06],
  ]) {
    const course = [
      [a, b],
      [c, d],
    ];
    walkBothWays(world.walls, course, outreach.level);
    for (const y of [0.187, 1.36, 1.772]) {
      const start = new Vector3(a, outreach.level + y, b),
        end = new Vector3(c, outreach.level + y, d);
      clear(start, end, "pedestrian");
      clear(end, start, "pedestrian");
    }
  }
});
