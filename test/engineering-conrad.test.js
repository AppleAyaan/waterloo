import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { e7Location, station, levels } from "../src/engineering-floor.js";
import { engineeringSeatNear } from "../src/engineering-seats.js";
import {
  seatNear,
  takeSeat,
  leaveSeat,
  advanceSeat,
} from "../src/campus-seat.js";
import { groundY, Player } from "../src/motion.js";

import {
  conrad,
  pitch,
  conradDoors,
  conradSeats,
  teamRooms,
} from "../src/engineering-conrad-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const spaces = [
  "PSE",
  "E7 2317 / 2357",
  "E7 2324 / 2328",
  "E7 2343 / Team rooms",
  "E7 2334",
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

for (const [room, entry, z] of [
  ["2324", -1.4055, 3.715],
  ["2328", 16.9555, 11.463],
]) {
  walk(
    room + " · recessed doorway to the aisle between the boardroom tables",
    conrad,
    [
      [-1.112, entry],
      [-4.103, entry],
      [-4.238, z],
      [-8.615, z],
      [-9.314, room === "2324" ? 3.162 : 12.295],
      [-11.731, room === "2324" ? 3.162 : 12.295],
    ],
  );
}
walk("2317 · east passage to the door shared by the Hub", conrad, [
  [10.579, -1.15],
  [10.579, 0.801],
  [10.593, 1.215],
  [12.821, 1.211],
  [12.621, 5.372],
  [1.206, 5.372],
  [12.504, 5.372],
  [12.422, 9.044],
  [14.447, 9.044],
]);
walk(
  "2357 · from the lecture room to the glazing facing the blue well",
  conrad,
  [
    [14.429, 9.044],
    [16.432, 9.044],
    [16.432, 4.87],
    [26.255, 4.87],
  ],
);
walk("2357 · the other door leads to the east passage", conrad, [
  [16.487, -1.15],
  [16.487, 1.026],
  [16.456, 4.873],
]);
walk("2824 · across the locker bay to the light well", conrad, [
  [14.52, 16.312],
  [14.52, 10.592],
  [25.165, 10.718],
  [27.473, 10.877],
]);
walk("2343 · seminar table from the south corridor", conrad, [
  [6.437, 16.562],
  [6.437, 14.74],
  [6.319, 10.346],
  [1.074, 10.355],
]);
for (const { id, mid, lo, hi } of teamRooms)
  walk(id + " · from 2829 to the aisle", conrad, [
    [(lo + hi) * 0.5, 16.654],
    [(lo + hi) * 0.5, 18.852],
    [mid, 19.133],
  ]);
walk(
  "Conrad School · end to end through 2826 without a change in grade",
  conrad,
  [
    [-1.11, 23.363],
    [-1.11, -1.13],
    [21.924, -1.13],
    [22.55, -0.707],
    [24.129, -0.684],
    [27.487, -1.13],
  ],
);
walk("2334 · from the Ping-Pong table past the overlook", pitch, [
  [4.334, 5.322],
  [3.341, 3.097],
  [9.144, 3.097],
]);
for (const d of conradDoors) {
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
test("Conrad · one room label per chair, every chair has a physical seat", () => {
  assert.equal(conradDoors.length, 15);
  const counts = {};
  const errors = [];
  for (const seat of conradSeats) {
    const id = seat.id.split("/")[1];
    counts[id] = (counts[id] ?? 0) + 1;
    const p = new Vector3(seat.x, seat.y + 0.092, seat.z);
    const hit = cast(
      spaces.slice(1),
      new Raycaster(p, new Vector3(0, -1, 0), 0.002, 0.148),
    );
    if (!hit || Math.abs(hit.point.y - seat.y) > 0.024)
      errors.push(seat.id + " seat");
    if (!e7Location(seat.x, seat.z, conrad.level).includes(id))
      errors.push(seat.id + " label");
  }
  assert.deepEqual(counts, {
    2317: 65,
    2324: 32,
    2328: 32,
    2334: 6,
    2342: 6,
    2343: 10,
    2344: 6,
    2346: 6,
    2348: 6,
    2352: 6,
    2357: 32,
  });
  assert.deepEqual(errors, []);
});
test("Conrad · use every aisle seat and return to the same place", () => {
  const errors = [];
  for (const seat of conradSeats) {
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

test("Conrad · sightlines to the screens, clear passage past the ping-pong table and locker access", () => {
  for (const seat of conradSeats) {
    const target = {
      2317: [0.56, 4.767],
      2324: [-2.666, 3.562],
      2328: [-2.666, 12.173],
      2357: [20.823, 9.262],
      2343: [0.563, 12.517],
    }[seat.id.split("/")[1]];
    if (target)
      clear(
        new Vector3(seat.x, conrad.level + 1.22, seat.z),
        point(conrad, target[0], 1.895, target[1]),
        seat.id,
      );
  }
  for (const h of [0.141, 1.295, 2.088]) {
    clear(
      point(pitch, 4.584, h, 3.052),
      point(pitch, 9.243, h, 3.052),
      "pitch",
    );
    clear(
      point(conrad, 14.367, h, 10.714),
      point(conrad, 25.681, h, 10.714),
      "lockers",
    );
  }
});
test("Conrad · structural glazing around the team rooms, light well and the Hub", () => {
  const axis = new Vector3(-Math.cos(0.0228), 0, Math.sin(0.0228));
  const glassSamples = [
    ...teamRooms.flatMap(({ a, b, mid, lo, hi }, i) => [
      [i === 4 ? (hi + b) / 2 : (a + lo) / 2, 17.796],
      [(mid + a) / 2, 22.796],
    ]),
    [19.032, 0.009],
    [25.692, 22.676],
    [2.802, 15.488],
  ];
  for (const [x, z] of glassSamples) {
    const p = point(conrad, x, 1.641, z - 0.32);
    const hit = cast(spaces, new Raycaster(p, axis, 0.002, 0.687));
    assert.ok(
      hit?.object.material.transparent ||
        /glass|glazing|clear/i.test(hit?.object.material.name),
      x + "," + z + " got " + hit?.object.material.name,
    );
  }
});

test("1339 · no floating rail or second row of glass across the double-height bay", () => {
  for (const h of [0.163, 0.787, 1.642, 2.166]) {
    const source = point(conrad, 25.692, h, 17.464);
    const dir = point(conrad, 25.692, h, 22.391).sub(source);
    assert.equal(
      !!cast(
        spaces,
        new Raycaster(source, dir.clone().normalize(), 0.003, dir.length()),
      ),
      false,
    );
  }
});

test("2357 · three clear lights facing the blue well stay closed to pedestrians", () => {
  for (const z of [3.445, 4.859, 6.139]) {
    const a = point(conrad, 26.28, 1.67, z);
    const end = point(conrad, 27.72, 1.67, z);
    const hit = cast(
      spaces,
      new Raycaster(a, end.sub(a).normalize(), 0.003, 1.44),
    );
    assert.ok(
      hit?.object.material.transparent ||
        /glass|glazing|clear/i.test(hit?.object.material.name),
      hit?.object.material.name,
    );
    const [x, v] = conrad.at(26.94, z);
    assert.ok(world.walls.blocked({ x, z: v, y: conrad.level }, 0.314));
  }
});
