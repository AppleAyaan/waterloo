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
  upperHalls,
  upperDoors,
  upperSeats,
  rearZ,
  rowZ,
  rise,
  workshop,
  workshops,
  partition,
  turnSteps,
  rearRise,
  topLevel,
} from "../src/engineering-upper-floor.js";

const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const groups = () =>
  ["PSE", ...upperHalls.map((h) => "E7 " + h.id), "E7 4433 / 4437"]
    .map((name) => world.group.getObjectByName(name))
    .filter(Boolean);
const spaces = groups();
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
for (const hall of upperHalls) {
  const {
    front: [l, r],
    frame,
    w,
    cx,
    id,
    back,
  } = hall;
  const fx = (l + r) / 2;
  walk(id + " · from the level entrance to the centre aisle", frame, [
    [fx, -1.063],
    [fx, 2.811],
    [cx, 3.453],
    [cx, 13.394, topLevel],
  ]);
  for (const [i, [door, l, r]] of back.entries()) {
    for (const dir of [-1, 1]) {
      const x = dir === -1 ? l : r;
      const side = (i === 0) === (dir === -1);
      const aisle = side ? (i === 0 ? 0.552 : w - 0.557) : cx;
      const z = (a) => rearZ(hall, a) + 0.633;
      walk(
        id +
          " · " +
          (i === 0 ? "left" : "right") +
          " vestibule to " +
          (side ? "wall" : "central") +
          " aisle",
        frame,
        [
          [door, 16.82],
          [door, z(door), 0],
          [(x + door) / 2, z((x + door) / 2)],
          [x, z(x)],
          [aisle, z(aisle), topLevel],
          [aisle, 2.017, 0],
        ],
      );
    }
  }
}
for (const room of workshops) {
  const { frontZ, rearZ: z, start, id } = room;
  const towards = (x) => (start === 0 ? x : 15.487 - x);
  walk(id + " · corner to corner between the recessed doors", workshop, [
    [0.7275, towards(-1.201)],
    [0.7275, z],
    [0.7275, towards(2.331)],
    [0.65, towards(3.871)],
    [10.316, towards(3.871)],
    [10.316, frontZ],
    [12.242, frontZ],
    [12.912, frontZ],
  ]);
}
test("E7 4851 · glazed corridor beyond both recessed south doors", () => {
  walkBothWays(
    world.walls,
    [
      station(687, 1147),
      station(687, 1235),
      station(925, 1235),
      station(925, 1132),
    ],
    levels[3],
    doors,
  );
});
test("E7 · stairs to the fourth-floor south lecture bank", () => {
  walkBothWays(
    world.walls,
    [
      station(511, 648),
      station(686, 648),
      station(686, 866),
      ...route(upperHalls[2].frame, [
        [2.871, 16.743],
        [2.871, 14.621],
      ]),
    ],
    levels[3],
    doors,
  );
});
for (const d of upperDoors) {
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
      const label = "E7 · " + d.name.slice(3);
      assert.equal(e7Location(inside.x, inside.z, d.y), label);
      assert.notEqual(e7Location(outside.x, outside.z, d.y), label);
    },
  );
}
test("Upper teaching rooms · counts and separation by storey", () => {
  for (const [id, count] of Object.entries({
    4043: 139,
    4053: 139,
    4417: 129,
    5343: 139,
    5353: 139,
    4433: 56,
    4437: 56,
  })) {
    const seats = upperSeats[Number(id[0]) - 4].filter((s) =>
      s.id.startsWith("E7/" + id + "/"),
    );
    assert.equal(seats.length, count, id);
    assert.equal(seats.filter((s) => s.approach).length, 28, id);
  }
});
test("Upper teaching rooms · the aisle ends can be used from either side of every row", () => {
  const errors = [];
  for (const seat of upperSeats.flat()) {
    if (!seat.approach) continue;
    const [x, z, y] = seat.approach;
    if (world.walls.blocked({ x, z, y }, 0.314))
      errors.push(seat.id + " blocked");
    if (Math.abs(groundY(x, z, y) - y) > 0.001)
      errors.push(seat.id + " height");
    if (engineeringSeatNear(x, z, y)?.id !== seat.id)
      errors.push(seat.id + " wrong seat");
    if (engineeringSeatNear(x, z, y - 4.37)?.id === seat.id)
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
function rayDown(p, range) {
  return cast(
    spaces.slice(1),
    new Raycaster(p, new Vector3(0, -1, 0), 0.002, range),
  )?.point;
}
for (const hall of upperHalls) {
  test(
    hall.id + " · every aisle and return tread has a matching walking height",
    () => {
      const { frame, cx, w, back } = hall;
      function tread(x, z, y) {
        const p = point(frame, x, y + 0.102, z);
        const hit = rayDown(p, 0.14);
        assert.ok(
          hit && Math.abs(hit.y - frame.level - y - 0.009) < 0.002,
          "tread at " + [x, z, y] + " found " + hit?.y,
        );
        assert.ok(
          Math.abs(groundY(p.x, p.z, frame.level) - frame.level - y) < 0.039,
          "grade at " + [x, z, y],
        );
      }
      for (let row = 2; row < 7; row++) {
        for (const x of [0.565, cx, w - 0.578]) {
          for (const dir of [-1, 1])
            tread(
              x,
              rowZ(hall, row, x) + dir * 0.381,
              rise * (row - 2 + (dir > 0 ? 1 : 0)),
            );
        }
      }
      for (const [, l, r] of back) {
        for (const [side, d] of [
          [l, 1],
          [r, -1],
        ])
          for (const [i, start] of turnSteps.entries()) {
            const x = side + d * (start + 0.138);
            tread(x, rearZ(hall, x) + 0.579, topLevel - rearRise * (i + 1));
          }
      }
    },
  );
  test(
    hall.id +
      " · the two projection beams and audience sightlines clear the desks",
    () => {
      const { frame, board } = hall;
      const x = (board[0] + board[1]) / 2;
      for (const d of [-3.75, 3.75]) {
        const screen = point(frame, x + d, 2.016, 1.583);
        clear(
          point(frame, x + d, 3.202, 8.195),
          screen,
          hall.id + " projector",
        );
        for (const bank of hall.banks) {
          for (const { px, pz } of bank.seats) {
            clear(
              point(frame, px, bank.y + 1.212, pz),
              screen,
              hall.id + " row " + bank.row + "/" + px,
            );
          }
        }
      }
    },
  );
}
test("Every upper floor seat has a real chair pan, and sitting never changes storeys", () => {
  const errors = [];
  for (const s of upperSeats.flat()) {
    const hit = rayDown(new Vector3(s.x, s.y + 0.111, s.z), 0.15);
    if (!hit || Math.abs(hit.y - s.y) > 0.024)
      errors.push(s.id + " seat at " + hit?.y);
    if (!e7Location(s.x, s.z, s.y - 0.456).includes(s.id.split("/")[1]))
      errors.push(s.id + " room");
  }
  assert.deepEqual(errors, []);
});
test("Furniture groups clear the slabs above and below and stay within the visibility range", () => {
  assert.equal(spaces.length, 7);
  for (const g of spaces.slice(1)) {
    const { eyeMin, eyeMax, range, center } = g.userData;
    const floor = levels[Number(g.name[3]) - 1];
    assert.ok(
      eyeMin < floor + 1 && eyeMax > floor + 2.1 && eyeMax < floor + 4.4,
    );
    assert.ok(range <= 28);
    assert.ok(Math.abs(center.y - floor - 1.4) < 0.001);
  }
});
