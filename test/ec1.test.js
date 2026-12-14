import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { ec1Point, ec1Frame } from "../src/ec1-frame.js";
import { ec1Doors, ec1Location, ec1SeatNear } from "../src/ec1-floor.js";
import { seats, levels } from "../src/ec1-plan.js";
import { groundY, Player } from "../src/motion.js";

const { world, doors, ec1Lift } = await offlineWorld({
  withBuildings: ["EC1"],
});
const clear = modelClearance(world, ["EC1"]);
const [A, B] = levels;
const indoors = (x, z, y) => !!ec1Location(x, z, y);

test("EC1 · Door furniture and threshold clearance", () => {
  for (const d of ec1Doors) {
    const path = [-0.769, 0.769].map((t) => [
      d.x + Math.sin(d.angle) * t,
      d.z + Math.cos(d.angle) * t,
      d.y,
    ]);
    clear(path, indoors);
    for (const [x, z, y] of path) {
      assert.ok(!world.walls.blocked({ x, z, y }, 0.3), d.name + " blocked");
      assert.ok(Math.abs(groundY(x, z, y) - y) < 0.06, d.name + " height");
    }
  }
});

test("EC1 · Every aisle chair can be selected from the same room", () => {
  const ids = new Set();
  for (const [u, v, h, t, right, key] of seats) {
    const [a, b] = ec1Point(u, v),
      angle = ec1Frame.angle + t,
      d = right ? 0.712 : -0.712;
    const x = a + Math.cos(angle) * d,
      z = b - Math.sin(angle) * d,
      y = h - 0.453;
    const id = ec1SeatNear(x, z, y)?.id;
    assert.ok(id, key + " missing seat");
    assert.ok(!world.walls.blocked({ x, z, y }, 0.31), id + " blocked");
    assert.ok(ec1Location(x, z, y).startsWith("EC1 " + key));
    ids.add(id);
  }
  assert.equal(ids.size, seats.length);
});
const point = ([u, v, y = A]) => [...ec1Point(u, v), y];
const east = (a, b, y = A) => [1145 + a - b, 211 + a + b, y];
const west = (a, b, y = A) => [405 - a + b, 211 + a + b, y];
function route(name, stations) {
  test("EC1 · " + name, () => {
    const points = stations.map(point);
    walkBothWays(world.walls, points, points[0][2], doors);
    clear(points, indoors);
  });
}
route("Columbia west vestibule to OHD 1004", [
  [734, 260],
  [734, 368],
  [711, 387],
  [672, 387],
  [672, 408],
  [675, 414],
  [636, 414],
  [636, 464],
]);
route("Reception corridor to HR 1023", [
  [703, 388],
  [617, 388],
  [617, 362],
  [633, 360],
  [633, 332],
  [596, 332],
  [596, 307],
  [596, 267],
]);
route("East vestibule to Games Institute presentation room", [
  [816, 266],
  [816, 386],
  [1106, 386],
  east(71, 114),
  east(77, 128),
  east(163, 128),
  east(163, 101),
  east(156, 96),
  east(156, 28),
  east(143, 28),
  east(143, 51),
]);
route("Research workstations to collaboration area", [
  east(206, 37),
  east(206, 101),
  east(245, 101),
  east(245, 119),
  east(247, 134),
  east(247, 151),
  east(247, 199),
]);
route("Atrium switchback and upper gallery to Alumni Relations", [
  [764, 383],
  [764, 445, (A + B) / 2],
  [786, 445, (A + B) / 2],
  [786, 383, B],
  [850, 383, B],
  [869, 366, B],
  [1117, 366, B],
  east(89, 81, B),
  east(89, 61, B),
]);
route("Upper west wing to the centre for WIL", [
  [762, 374, B],
  [692, 391, B],
  [628, 391, B],
  [628, 437, B],
  [503, 437, B],
  [503, 543, B],
  [518, 546, B],
  [518, 566, B],
  west(180, 213, B),
  west(199, 216, B),
]);
for (const wing of [west, east])
  route((wing === west ? "North" : "South") + " end stairs", [
    wing(317.08, 149),
    wing(317.08, 115.5, (A + B) / 2),
    wing(330.54, 115.5, (A + B) / 2),
    wing(330.54, 149, B),
  ]);

test("EC1 · Parking walk to the EC5 approach via the atrium", () => {
  const path = [
    [545.61, -400.71],
    ...[
      [777, 143],
      [775, 192],
      [734, 247],
      [734, 360],
      [740, 401],
      [740, 542],
      [775, 578],
      [775, 634],
    ].map((p) => ec1Point(...p)),
    [509.55, -365.31],
  ];
  walkBothWays(world.walls, path, groundY(...path[0]), doors);
});
test("EC1 · Both lift landings open toward the atrium", () => {
  const p = new Player();
  p.place(...ec1Point(775, 354), 0, A);
  for (const h of [B, A]) {
    assert.ok(ec1Lift.at(p));
    const noop = () => {};
    ec1Lift.call(
      p,
      noop,
      (name, take) => {
        if (name !== "Cancel") take();
      },
      noop,
      noop,
    );
    assert.ok(ec1Lift.moving);
    for (let i = 0; i < 1300 && ec1Lift.moving; i++) ec1Lift.advance(p, 1 / 90);
    assert.ok(!ec1Lift.moving);
    assert.equal(groundY(p.x, p.z, p.y), h);
    assert.ok(!world.walls.blocked(p, 0.31));
  }
});

test("EC1 · Both end towers and secondary doors meet outdoor grade", () => {
  for (const d of ec1Doors) {
    if (
      d.internal ||
      d.name.startsWith("EC1 Columbia") ||
      d.name === "EC1 East Campus court"
    )
      continue;
    const path = [-0.72, 1.12, 4.72].map((t) => [
      d.x + Math.sin(d.angle) * t,
      d.z + Math.cos(d.angle) * t,
    ]);
    walkBothWays(world.walls, path, A, doors);
  }
});
