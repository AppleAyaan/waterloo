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
  fans,
  fanPoint,
  degree,
  theatreSeats,
  theatreDoors,
  third,
  risers,
  landing,
  carpet,
  tread,
  edges,
  width,
} from "../src/engineering-theatres-floor.js";
const { world, doors } = await offlineWorld({ withBuildings: ["PSE"] });
const cast = indexRoutes(world.group);
const { at, level } = third;
const spaces = ["PSE", "E7 3343", "E7 3353", "E7 3343 / 3353 landing"].map(
  (n) => world.group.getObjectByName(n),
);
function point(x, y, z) {
  const [u, v] = at(x, z);
  return new Vector3(u, level + y, v);
}
function clear(a, b, why) {
  const dir = b.clone().sub(a),
    len = dir.length();
  const hit = cast(
    spaces,
    new Raycaster(a, dir.normalize(), 0.002, len - 0.002),
  );
  assert.ok(
    !hit,
    why +
      " obstructed by " +
      hit?.object.material.name +
      " at " +
      hit?.point.toArray().join(","),
  );
}
function checkFloor(x, z, y) {
  const a = point(x, y + 0.189, z);
  const hit = cast(
    spaces.slice(1),
    new Raycaster(a, new Vector3(0, -1, 0), 0, 0.237),
  );
  assert.ok(
    hit && Math.abs(hit.point.y - level - y) < 0.007,
    "missing tread " + [x, z, y, hit?.point.y].join(","),
  );
  assert.ok(
    Math.abs(groundY(a.x, a.z, level) - level - y) < 0.032,
    "surface near " + [x, z, y].join(","),
  );
}
function walk(label, route, start = level) {
  test(label, () => walkBothWays(world.walls, route, start, doors));
}
function route(coords) {
  return coords.map(([x, z, y]) => [
    ...at(x, z),
    y === undefined ? undefined : y + level,
  ]);
}
const west = [
  [13.125, 17],
  [13.125, 13.637],
  [15.255, 12.58, landing],
  [15.255, 9.651, landing],
];
const east = [
  [18.29, 17],
  [18.29, 13.321],
  [17.662, 12.411, landing],
  [17.662, 9.817, landing],
];
const redStair = [station(485, 634), station(658, 634), station(658, 373)];
walk("PSE · landing of the red stair to 3343 through the narrower stair", [
  ...redStair,
  ...route([
    [13.125, 18.87],
    ...west,
    fanPoint(fans[0], 13.664, 43),
    [...fanPoint(fans[0], 3.28, 43), carpet],
  ]),
]);
walk("PSE · bridge from E5 to 3353 through the broad stair", [
  station(448, 168),
  station(659, 168),
  ...route([
    [18.29, 18.808],
    ...east,
    fanPoint(fans[1], 13.664, 43),
    [...fanPoint(fans[1], 3.28, 43), carpet],
  ]),
]);
walk("PSE · north corridor to the step-free 3343 door by the board", [
  station(687, 86),
  station(815.772, 86),
  ...route([
    [-1.216, 6.967],
    [0.89, 6.967],
    [1.339, 5.482],
    [3.791, 4.254, carpet],
  ]),
]);
walk("PSE · outer passage to the step-free 3353 door by the board", [
  station(923, 617),
  ...route([
    [26.145, -1.143],
    [26.145, 0.754],
    [27.818, 1.011],
    [28.124, 3.821, carpet],
  ]),
]);
for (const fan of fans) {
  const x = (u) => (fan.side === 1 ? u : width - u);
  const entry = fan.side === 1 ? west : east;
  walk(
    fan.id + " · aisle along the office wall",
    route([...entry, [x(15.254), 1.088], [x(5.456), 1.088, carpet]]),
  );
  walk(
    fan.id + " · aisle past the raised back row",
    route([
      ...entry,
      fanPoint(fan, 13.664, 43),
      fanPoint(fan, 13.664, 57),
      [x(6.45), 13.948],
      [x(0.739), 14.497],
      [x(0.739), 4.737, carpet],
    ]),
  );
  test(
    fan.id + " · five risers meet the centre aisle and both return aisles",
    () => {
      for (const [i, r] of edges.entries()) {
        for (const offset of [-0.404, 0.404]) {
          const radius = r + offset;
          const top = fanPoint(fan, radius, 0);
          const side = fanPoint(fan, radius, 90);
          const xGap = fan.side > 0 ? fan.x - 0.739 : width - fan.x - 0.739;
          const zGap = fan.z - 1.088;
          const alongTop = -Math.asin(zGap / (side[1] - fan.z)) / degree;
          const alongSide =
            90 + Math.asin(xGap / Math.abs(top[0] - fan.x)) / degree;
          const y = carpet + (i + (offset > 0 ? 1 : 0)) * tread;
          for (const angle of [43, alongTop, alongSide])
            checkFloor(...fanPoint(fan, radius, angle), y);
        }
      }
      for (const [i, z] of risers.entries())
        checkFloor(x(13.125), z - 0.154, carpet + (i + 1) * tread);
    },
  );
  test(
    fan.id +
      " · projection clears the teaching station and the top of each desk",
    () => {
      const screen = point(x(2.239), 2.01, 2.256);
      clear(point(x(7.143), 3.166, 7.384), screen, "projector");
      for (const bank of fan.banks) {
        for (const c of bank.seats)
          clear(
            point(c.px, bank.y + 1.212, c.pz),
            screen,
            fan.id + " " + c.theta,
          );
      }
    },
  );
}
for (const [i, d] of theatreDoors.entries()) {
  test(
    d.name +
      " · retained shell clears the " +
      (d.single ? "front" : "landing") +
      " opening",
    () => {
      const dx = Math.cos(d.angle),
        dz = -Math.sin(d.angle);
      const v = (s, h, l) =>
        new Vector3(d.x + s * dx - l * dz, d.y + h, d.z + s * dz + l * dx);
      for (const u of [-0.35, 0, 0.35])
        for (const height of [0.101, 1.565, 2.066]) {
          clear(v(u, height, -0.461), v(u, height, 0.461), d.name);
          clear(v(u, height, 0.461), v(u, height, -0.461), d.name);
        }
      const inside = v(0, 0, -0.519);
      assert.match(
        e7Location(inside.x, inside.z, inside.y),
        new RegExp(i % 2 ? "3353" : "3343"),
      );
      assert.equal(groundY(inside.x, inside.z, levels[1]), levels[1]);
      // The fourth floor now has independent risers across these XYs.
      const offset = [0.133, 0, 0.532, 0.515][i];
      assert.ok(
        Math.abs(groundY(inside.x, inside.z, levels[3]) - levels[3] - offset) <
          0.002,
      );
    },
  );
}
test("Both MME auditoriums have all 123 chairs and distinct accessible front tables", () => {
  for (const fan of fans) {
    const rows = fan.banks
      .filter((_, i) => !(i % 2))
      .map((b, i) => b.seats.length + fan.banks[2 * i + 1].seats.length);
    assert.deepEqual(rows, [3, 15, 17, 20, 23, 25, 20]);
    assert.equal(
      rows.reduce((a, b) => a + b),
      123,
    );
  }
  assert.ok(fans[0].banks[0].seats[0].theta < 5);
  assert.ok(fans[1].banks[0].seats[0].theta > 30);
  assert.equal(theatreSeats.length, 246);
  for (const s of theatreSeats) {
    const p = new Vector3(s.x, s.y + 0.127, s.z);
    const hit = cast(
      spaces.slice(1),
      new Raycaster(p, new Vector3(0, -1, 0), 0.01, 0.151),
    );
    assert.ok(
      hit && Math.abs(hit.point.y - s.y) < 0.022,
      s.id + " pan " + hit?.point.y + " expected " + s.y,
    );
  }
});
test("54 seats are reachable from their aisle and return there without sliding down a step", () => {
  const chairs = theatreSeats.filter((c) => c.approach);
  assert.equal(chairs.length, 54);
  for (const c of chairs) {
    const [x, z, y] = c.approach;
    assert.ok(!world.walls.blocked({ x, z, y }, 0.314), c.id + " aisle");
    assert.equal(groundY(x, z, y), y);
    assert.equal(engineeringSeatNear(x, z, y)?.id, c.id);
    assert.equal(engineeringSeatNear(x, z, y + 1.7), undefined);
    assert.notEqual(engineeringSeatNear(x, z, levels[1])?.id, c.id);
    assert.notEqual(engineeringSeatNear(x, z, levels[3])?.id, c.id);
    const p = new Player();
    p.place(x, z, c.angle, y);
    assert.equal(seatNear(p)?.id, c.id);
    assert.equal(takeSeat(p), true);
    for (let j = 0; j < 96; j++) advanceSeat(p, 1 / 90, { x: 0, y: 0 });
    assert.equal(p.seated.t, 1);
    assert.ok(Math.abs(p.y - c.y) < 0.001);
    leaveSeat(p);
    for (let j = 0; j < 96 && p.seated; j++)
      advanceSeat(p, 1 / 90, { x: 0, y: 0 });
    assert.equal(p.seated, null);
    assert.ok(Math.hypot(p.x - x, p.z - z, p.y - y) < 0.002);
  }
});
