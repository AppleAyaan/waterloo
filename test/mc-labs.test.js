import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { mathLabel } from "../src/mc-floor.js";
import {
  roomSeats,
  mcSeatNear,
  secondLabDoors,
  thirdLabDoors,
} from "../src/mc-classrooms.js";
import { mcGrid, third } from "../src/mc-grid.js";
import { upperLabel } from "../src/math-link.js";
import {
  secondLabs,
  centralLabs,
  westLabs,
  labs,
} from "../src/mc-lab-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const cast = indexRoutes(world.group);
const groups = [
  "MC",
  "MC 02",
  "MC 03",
  ...labs.map((r) => "MC " + r.number),
].map((n) => world.group.getObjectByName(n));

function aperture(d) {
  const c = Math.cos(d.angle),
    s = Math.sin(d.angle);
  const at = (u, v) => [d.x + c * u + s * v, d.z - s * u + c * v];
  for (const h of [0.201, 1.894])
    for (const u of [-0.291, 0.291]) {
      for (const v of [-1, 1]) {
        const [x, z] = at(u, -v * 0.5);
        const hit = cast(
          groups,
          new Raycaster(
            new Vector3(x, d.y + h, z),
            new Vector3(v * s, 0, v * c),
            0.001,
            1,
          ),
        );
        assert.ok(!hit, d.name + " hit " + hit?.point.toArray());
      }
    }
  return at;
}
for (const d of secondLabDoors) {
  test("MC " + d.name + " works from both sides", () => {
    const at = aperture(d);
    const route = d.angle
      ? [at(0, -1.237), at(0, 1.226)]
      : [[d.x, -77.185], at(0, 0.379), at(0, -0.407), at(0, -1.109)];
    walkBothWays(world.walls, route, 2.52, doors);
  });
}
function countSeats(r, n) {
  const seats = roomSeats(r);
  assert.equal(seats.length, n);
  const group = world.group.getObjectByName("MC " + r.number);
  let ends = 0;
  for (const seat of seats) {
    const { x, z, y } = seat;
    assert.equal(mathLabel(x, z, r.y), "MC " + r.number);
    const pan = cast(
      [group],
      new Raycaster(
        new Vector3(x, y + 0.167, z),
        new Vector3(0, -1, 0),
        0,
        0.213,
      ),
    );
    assert.ok(pan, seat.id + " missing pan");
    const monitors =
      r.computer === "finance" && seat.desk > 7
        ? [-0.28, 0.28]
        : ["tutorial", "dock"].includes(r.computer)
          ? []
          : [0];
    for (const offset of monitors) {
      const [xx, zz] = r.frame.point(seat.u + offset, seat.v);
      const screen = cast(
        [group],
        new Raycaster(
          new Vector3(xx, y + 0.582, zz),
          new Vector3(Math.sin(seat.angle), 0, Math.cos(seat.angle)),
          0,
          0.809,
        ),
      );
      assert.ok(screen, seat.id + " no screen");
    }
    if (!seat.approach) continue;
    ends++;
    const [a, b, c] = seat.approach;
    assert.equal(
      world.walls.blocked({ x: a, z: b, y: c }, 0.311),
      false,
      seat.id + " landing",
    );
    assert.equal(mcSeatNear(a, b, c)?.id, seat.id);
    assert.equal(mcSeatNear(a, b, c + 1.722), undefined);
  }
  assert.ok(ends);
}
for (const lab of secondLabs)
  test("MC " + lab.number + " stations and standing positions", () =>
    countSeats(lab, lab.number === "2061" ? 31 : 30),
  );

for (const r of secondLabs) {
  test(
    "MC " + r.number + " outer aisles connect behind the first island",
    () => {
      const [west, east] = secondLabDoors.filter(
        (d) => d.classroom === r.number,
      );
      const left =
        r.number === "2063" ? 48.811 : r.number === "2062" ? 56.634 : 64.151;
      const right =
        r.number === "2063" ? 55.108 : r.number === "2062" ? 62.81 : 70.591;
      const swing =
        r.number === "2061"
          ? [
              [east.x, -82.889],
              [east.x, -81.259],
            ]
          : [[east.x, -81.394]];
      walkBothWays(
        world.walls,
        [
          [west.x, -77.15],
          [west.x, -81.247],
          [left, -82.979],
          [left, -92.241],
          [right, -92.241],
          [right, -83.285],
          ...swing,
          [east.x, -77.15],
        ],
        2.52,
        doors,
      );
    },
  );
}

for (const d of thirdLabDoors) {
  test("MC " + d.name + " overhead clearance and both ways", () => {
    const at = aperture(d);
    walkBothWays(
      world.walls,
      [
        at(
          0,
          d.name === "3005 3027" || d.name === "3004 3084B" ? 1.072 : 1.799,
        ),
        at(0, 0.273),
        at(0, -0.612),
        at(0, -1.183),
      ],
      third,
      doors,
    );
  });
}
for (const r of centralLabs) {
  test("MC " + r.number + " desk count and usable aisle seats", () => {
    const n = { 3003: 65, 3005: 32, 3027: 32, 3022: 30 }[r.number];
    countSeats(r, n);
    const at = (x, z) => r.frame.point(x, z);
    assert.equal(upperLabel(...at(0, 1), r.y), "MC " + r.number);
    const route = [
      at(-4.937, 1.15),
      at(-4.937, r.depth - 0.613),
      at(4.892, r.depth - 0.613),
      at(4.892, 0.647),
      at(-4.937, 0.647),
    ];
    walkBothWays(world.walls, route, third, doors);
  });
}
test("Three separate windows between MC 3005 and 3027 retain their sill, glass and wall", () => {
  for (const u of [-0.731, 2.191, 5.143]) {
    const [x, z] = mcGrid.point(u, 3.38);
    for (const h of [0.375, 1.552, 2.548]) {
      const hit = cast(
        groups,
        new Raycaster(
          new Vector3(x - 0.361, h + third, z),
          new Vector3(1, 0, 0),
          0,
          0.649,
        ),
      );
      assert.ok(hit);
      assert.equal(hit.object.material.transparent, h === 1.552);
    }
    assert.ok(world.walls.blocked({ x, z, y: third }, 0.311));
  }
});

for (const r of westLabs) {
  test("MC " + r.number + " from 3085 or 3086 into the public area", () => {
    const at = (u, v) => r.frame.point(u, v);
    const n = { 3004: 26, 3006: 24, 3008: 32, 3010: 15, 3011: 12 }[r.number];
    if (n) countSeats(r, n);
    const [a, b] = r.number === "3017" ? [-1.848, 2.854] : [0, 1.061];
    assert.equal(upperLabel(...at(a, b), r.y), "MC " + r.number);
    const route = {
      3004: [
        [-5.031, 0.771],
        [-5.031, 5.356],
        [5.033, 5.356],
        [5.033, 0.76],
      ],
      3006: [
        [-5.173, 1.069],
        [-5.173, 6.993],
        [4.945, 6.993],
        [4.945, 1.063],
      ],
      3008: [
        [-5.021, 1.069],
        [-5.021, 6.993],
        [4.91, 6.993],
        [4.91, 1.063],
      ],
      3010: [
        [2.241, 0.831],
        [2.353, 6.936],
        [-2.338, 6.936],
        [-2.338, 0.831],
      ],
      3011: [
        [-2.18, 0.812],
        [-2.18, 6.993],
        [2.176, 6.993],
        [2.172, 0.817],
      ],
      3017: [
        [-1.89, 3.067],
        [1.998, 3.067],
      ],
    }[r.number];
    walkBothWays(
      world.walls,
      route.map((p) => at(...p)),
      third,
      doors,
    );
  });
}
