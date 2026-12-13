import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { mathLabel } from "../src/mc-floor.js";
import {
  first,
  firstClasses,
  firstTeachingDoors,
  roomSeats,
  mcSeatNear,
} from "../src/mc-classrooms.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const cast = indexRoutes(world.group);
const groups = ["MC", "MC 02", "MC 1056", "MC 1085"].map((n) =>
  world.group.getObjectByName(n),
);
const point = (x, z, h) => new Vector3(x, first + h, z);
function unobstructed(a, b, name) {
  const v = b.clone().sub(a),
    far = v.length();
  const hit = cast(groups, new Raycaster(a, v.normalize(), 0.001, far - 0.002));
  assert.ok(!hit, name + " hit " + hit?.point.toArray().join(","));
}
const [a, b] = firstClasses;
const eastWest = [
  [a, 9.71, [-5.738, 0, 5.741]],
  [b, 11.461, [-8.21, -4.395, 4.395, 8.223]],
];

for (const door of firstTeachingDoors) {
  test("MC " + door.name + " crosses its own return in both directions", () => {
    const [r, rear] = eastWest.find(([r]) => r.number === door.classroom);
    const { local, point: at } = r.frame;
    const [u] = local(door.x, door.z);
    const aisle =
      r === a ? (door.x > 50 ? -5.738 : 0) : door.x > 63 ? 4.395 : -4.395;
    const route = [
      [door.x, door.z + Math.cos(door.angle) * 1.34],
      [door.x, door.z],
      at(u, rear),
      at(aisle, rear),
      [...at(aisle, 1.194), first],
    ];
    walkBothWays(world.walls, route, first, doors);
    for (const h of [0.162, 1.061, 1.949])
      for (const dx of [-0.288, 0, 0.288]) {
        const p = point(door.x + dx, route[0][1], h),
          q = point(door.x + dx, route[2][1], h);
        unobstructed(p, q, door.name);
        unobstructed(q, p, door.name);
      }
  });
}

for (const [r, rear, aisles] of eastWest) {
  const at = r.frame.point;
  const name = "MC " + r.number;
  test(
    name + " each aisle has headroom and a continuous route to the board",
    () => {
      for (const aisle of aisles) {
        // The east outer aisle terminates at the shaft return.
        const end = aisle > 7 ? 9.553 : rear;
        const start = at(aisle, end),
          front = at(aisle, 0.874);
        walkBothWays(world.walls, [start, [...front, r.y]], r.y, doors);
        for (const h of [0.28, 0.734, 1.946]) {
          unobstructed(point(...start, h), point(...front, h), name + " aisle");
        }
      }
    },
  );
  test(
    name +
      " chairs face a visible board, with a clear standing place at the aisle ends",
    () => {
      const seats = roomSeats(r);
      assert.equal(seats.length, r === a ? 96 : 158);
      assert.equal(mathLabel(...at(0, 1.183), r.y), name);
      const ends = seats.filter((s) => s.approach);
      assert.equal(ends.length, r === a ? 32 : 46);
      for (const s of seats) {
        const origin = point(s.x, s.z, 1.204);
        const v = point(...at(s.u * 0.392, 0.26), 1.974);
        assert.ok(
          (v.x - s.x) * Math.sin(s.angle) + (v.z - s.z) * Math.cos(s.angle) > 0,
        );
        unobstructed(origin, v, s.id + " view");
        assert.ok(
          cast(
            groups,
            new Raycaster(
              point(s.x, s.z, 0.634),
              new Vector3(0, -1, 0),
              0,
              0.242,
            ),
          ),
          s.id + " pan",
        );
        if (!s.approach) continue;
        const [x, z, y] = s.approach;
        assert.equal(
          world.walls.blocked({ x, z, y }, 0.311),
          false,
          s.id + " landing",
        );
        assert.equal(mcSeatNear(x, z, y)?.id, s.id);
        assert.equal(mcSeatNear(x, z, y + 1.722), undefined);
      }
    },
  );
}

test("Columns and eastern return in MC 1085 stay solid", () => {
  for (const [x, z] of [
    [60.462, -82.64],
    [66.681, -82.144],
    [71.365, -82.737],
  ])
    assert.equal(world.walls.blocked({ x, z, y: first }, 0.311), true);
});
