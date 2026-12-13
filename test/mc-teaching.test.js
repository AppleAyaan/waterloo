import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { mathLabel } from "../src/mc-floor.js";
import {
  first,
  secondClasses,
  secondTeachingDoors,
  firstClasses,
  firstTeachingDoors,
  roomSeats,
  mcSeatNear,
} from "../src/mc-classrooms.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const cast = indexRoutes(world.group);
const groups = [
  "MC",
  "MC 02",
  "MC 1056",
  "MC 1085",
  ...secondClasses.map((r) => "MC " + r.number),
].map((n) => world.group.getObjectByName(n));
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

const north = [
  [secondClasses[0], 11.563, [-4.891, 0.325, 5.574], 96],
  [secondClasses[1], 11.302, [-5.606, -0.332, 4.924], 96],
  [secondClasses[2], 11.466, [-5.583, -0.317, 4.916], 96],
];
const centre = [
  [secondClasses[3], 10.137, [-6.922, -2.53, 2.53, 6.922], 104],
  [secondClasses[4], 10.16, [-7.108, -2.66, 2.66, 7.108], 104],
];
for (const d of secondTeachingDoors) {
  test("MC " + d.name + " opens into its own corridor recess", () => {
    const [r, rear, aisles] = [...north, ...centre].find(
      ([r]) => r.number === d.classroom,
    );
    const { point: at, local } = r.frame;
    const [u, v] = local(d.x, d.z);
    const corridor = [d.x, d.z + Math.cos(d.angle) * 1.746];
    const route = [corridor, [d.x, d.z]];
    if (d.angle === 0) {
      const aisle = u > 0 ? aisles.at(-1) : aisles[0];
      route.push(at(aisle, v), [...at(aisle, rear), 2.52]);
    } else {
      const aisle = u > 0 ? aisles[2] : aisles[1];
      route.push(at(u, rear), at(aisle, rear), [...at(aisle, 1.46), 2.52]);
    }
    walkBothWays(world.walls, route, 2.52, doors);
    for (const h of [0.185, 0.897, 1.979])
      for (const dx of [-0.283, 0, 0.283]) {
        const p = new Vector3(d.x + dx, d.y + h, corridor[1]),
          q = new Vector3(d.x + dx, d.y + h, route[2][1]);
        unobstructed(p, q, d.name);
        unobstructed(q, p, d.name);
      }
  });
}
for (const [r, rear, aisles, count] of [...eastWest, ...north, ...centre]) {
  const point = (x, z, h) => new Vector3(x, r.y + h, z);
  const at = r.frame.point;
  const name = "MC " + r.number;
  test(
    name + " each aisle has headroom and a continuous route to the board",
    () => {
      for (const aisle of aisles) {
        // The east outer aisle terminates at the shaft return.
        const end = r === b && aisle > 7 ? 9.553 : rear;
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
      assert.equal(seats.length, count ?? (r === a ? 96 : 158));
      assert.equal(mathLabel(...at(0, 1.183), r.y), name);
      const ends = seats.filter((s) => s.approach);
      assert.equal(ends.length, r === b ? 46 : r.banks.length * 16);
      for (const s of seats) {
        const origin = point(s.x, s.z, 1.204);
        // In the two central rooms the board and screen sit between
        // the bearing piers. Aim each seat at the worked example.
        const focus =
          r.number === "2017"
            ? -1.627
            : r.number === "2054"
              ? 1.602
              : s.u * 0.392;
        const v = point(...at(focus, 0.26), 1.974);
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
