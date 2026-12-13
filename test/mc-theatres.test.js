import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { mathLabel, mathHeight } from "../src/mc-floor.js";
import { roomSeats, mcSeatNear } from "../src/mc-classrooms.js";
import {
  theatres,
  aisleWidth,
  rowBreaks,
  treadHeight,
  finishHeight,
} from "../src/mc-raked-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const cast = indexRoutes(world.group);
const groups = ["MC", "MC 02", "MC 2065", "MC 2066"].map((n) =>
  world.group.getObjectByName(n),
);
function clear(a, b, title) {
  const v = b.clone().sub(a);
  const hit = cast(
    groups,
    new Raycaster(a, v.clone().normalize(), 0.0003, v.length() - 0.001),
  );
  assert.ok(!hit, title + " hit " + hit?.point.toArray().join(","));
}

for (const h of theatres) {
  const name = "MC " + h.number,
    [west, east, lower] = h.portals;
  for (const [d, aisle] of [
    [west, h.left + aisleWidth / 2],
    [east, h.right - aisleWidth / 2],
  ]) {
    test(
      "MC " + d.name + " from 2084 down the flight and out through 2085",
      () => {
        const near =
          h.link < 0 ? h.left + aisleWidth / 2 : h.right - aisleWidth / 2;
        const route = [
          [d.x, -75.674],
          [d.x, -73.162],
          [aisle, -71.62],
          [aisle, -70.178],
          [aisle, -61.76, 0],
          ...(aisle === near ? [] : [[near, -61.76, 0]]),
          [near, lower.z],
          [lower.x, lower.z],
          [63.451, lower.z, 0],
        ];
        walkBothWays(world.walls, route, 2.52, doors);
        for (const height of [0.215, 1.881]) {
          for (const u of [-0.677, 0, 0.677]) {
            const a = new Vector3(d.x + u, 2.52 + height, -75.47),
              b = new Vector3(d.x + u, 2.52 + height, -73.075);
            clear(a, b, d.name);
            clear(b, a, d.name);
          }
          for (const u of [-0.584, 0, 0.584]) {
            const a = new Vector3(63.45, height, lower.z + u),
              b = new Vector3(lower.x - h.link * 1.061, height, lower.z + u);
            clear(a, b, lower.name);
            clear(b, a, lower.name);
          }
        }
      },
    );
    test(
      "MC " +
        d.name +
        " all intermediate treads have floor, clearance and a matched walking grade",
      () => {
        const cuts = rowBreaks.flat();
        for (const [i, z] of cuts.entries()) {
          const mid = (z + (cuts[i + 1] ?? -62.531)) / 2,
            y = treadHeight(i + 1);
          for (const dx of [-0.283, 0, 0.283]) {
            const x = aisle + dx;
            const p = new Vector3(x, y + 0.105, mid);
            const hit = cast(
              groups,
              new Raycaster(p, new Vector3(0, -1, 0), 0, 0.156),
            );
            assert.ok(
              hit && Math.abs(hit.point.y - finishHeight(i + 1)) < 0.003,
              d.name + " tread " + i + " hit " + hit?.point.toArray(),
            );
            clear(p, new Vector3(x, y + 2.119, mid), d.name + " headroom " + i);
            assert.ok(Math.abs(y - mathHeight(x, mid, y)) < 0.01);
            assert.equal(mathLabel(x, mid, y), name);
          }
        }
      },
    );
  }
  test(
    name +
      " the angled chairs and centre places all face the board and stand-ups clear the aisle",
    () => {
      const seats = roomSeats(h);
      assert.equal(seats.length, 160);
      assert.equal(seats.filter((s) => s.approach).length, 32);
      for (const s of seats) {
        const p = new Vector3(s.x, s.y + 0.758, s.z);
        const q = new Vector3(h.centre, 2.324, -59.457);
        assert.ok(
          (q.x - p.x) * Math.sin(s.angle) + (q.z - p.z) * Math.cos(s.angle) > 0,
        );
        clear(p, q, s.id);
        const hit = cast(
          groups,
          new Raycaster(
            new Vector3(s.x, s.y + 0.081, s.z),
            new Vector3(0, -1, 0),
            0,
            0.15,
          ),
        );
        assert.ok(
          hit && Math.abs(s.y - hit.point.y) < 0.032,
          s.id + " pan " + hit?.point.toArray(),
        );
        if (!s.approach) continue;
        const [x, z, y] = s.approach;
        assert.equal(
          world.walls.blocked({ x, y, z }, 0.311),
          false,
          s.id + " stand",
        );
        assert.equal(mcSeatNear(x, z, y)?.id, s.id);
        assert.equal(mcSeatNear(x, z, y + 1.7), undefined, s.id + " above");
      }
    },
  );
}

test("Between the two low doors, the 2085 mat stays level", () => {
  walkBothWays(
    world.walls,
    [
      [59.219, -61.051],
      [61.453, -61.051],
      [65.45, -61.051],
      [67.825, -61.051, 0],
    ],
    0,
    doors,
  );
});
