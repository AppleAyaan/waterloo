import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { mathLabel } from "../src/mc-floor.js";
import { roomSeats, mcSeatNear, secondLabDoors } from "../src/mc-classrooms.js";
import { secondLabs } from "../src/mc-lab-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const cast = indexRoutes(world.group);
const groups = ["MC", "MC 02", ...secondLabs.map((r) => "MC " + r.number)].map(
  (n) => world.group.getObjectByName(n),
);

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
    const screen = cast(
      [group],
      new Raycaster(
        new Vector3(x, y + 0.582, z),
        new Vector3(Math.sin(seat.angle), 0, Math.cos(seat.angle)),
        0,
        0.809,
      ),
    );
    assert.ok(screen, seat.id + " no screen");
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
