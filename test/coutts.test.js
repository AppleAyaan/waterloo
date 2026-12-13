import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import {
  couttsPoint as at,
  couttsFloors,
  couttsDoors,
  couttsLocation,
} from "../src/coutts-floor.js";
import { arrival, byId } from "../src/places.js";
import { Raycaster, Vector3 } from "three";
import { indexRoutes } from "../scripts/route-geometry.js";
import { groundY, Player } from "../src/motion.js";
import { takeSeat, leaveSeat, advanceSeat } from "../src/campus-seat.js";

const { world, doors } = await offlineWorld({ withBuildings: ["RCH"] });
const [low, mid, high] = couttsFloors;
function walk(route, y) {
  walkBothWays(
    world.walls,
    route.map(([u, v, h]) => [...at(u, v), h]),
    y,
    doors,
  );
}
test("RCH map approach continues straight from DWE through both vestibules and down the north steps", () => {
  const { x, z } = arrival(byId.RCH);
  walk(
    [
      [x - 197.39, z - 189.97, high],
      [-3.63, 19.814, high],
      [-3.63, 7.385, high],
      [-3.63, -21.971, high],
      [-3.63, -25.291, 0.17],
    ],
    high,
  );
});
for (const s of [-1, 1]) {
  const side = s < 0 ? "North" : "South";
  test(side + " tower connects the three floors at RCH", () => {
    const path = [];
    for (const [b, t] of [
      [low, mid],
      [mid, high],
    ]) {
      path.push(
        [-16.125, 6.599 * s, b],
        [-21.017, 6.617 * s, b],
        [-21.017, 10.653 * s, (t + b) / 2],
        [-19.099, 10.653 * s, (t + b) / 2],
        [-19.099, 6.628 * s, t],
        [-16.125, 6.625 * s, t],
      );
    }
    walk(path, low);
  });
  test(side + " court door reaches the lower rotunda", () =>
    walk(
      [
        [19.5, s * 19.751, -2.6],
        [18.5, s * 14.08, -2.6],
        [16.825, s * 9.438, mid],
        [16.825, s * 6.452, mid],
        [0.5, s * 6.452, mid],
        [0.1, s * 3.02, mid],
      ],
      mid,
    ),
  );
  test(side + " aisle climbs from RCH 101 to the upper concourse", () => {
    const path = [
      [16, s * 6.535, low],
      [19.603, s * 6.535, low],
      [19.603, s * 3.944, low],
      [21.44, s * 3.926, low],
      [21.69, 0, low],
      [35.248, 0, mid],
    ];
    walk(path, low);
  });
}
for (const d of couttsDoors.filter((d) => d.internal)) {
  test(
    d.name +
      " door at " +
      d.x.toFixed(2) +
      ", " +
      d.z.toFixed(2) +
      " opens from each side",
    () => {
      const p = (t) => [
        d.x + t * Math.sin(d.angle),
        d.z + t * Math.cos(d.angle),
      ];
      const a = p(-0.987),
        b = p(0.987);
      walkBothWays(world.walls, [a, b], d.y, doors);
      const labels = [a, b].map(([x, z]) =>
        couttsLocation(x, z, groundY(x, z, d.y)),
      );
      assert.ok(labels.includes(d.name), labels);
    },
  );
}

for (const s of [-1, 1])
  test(
    (s > 0 ? "South" : "North") +
      " gallery connects the court landing to the back row of RCH 101",
    () => {
      const path = [
        [16.83, 6.427 * s, mid],
        [19.133, 6.457 * s, mid],
        [21.014, 6.765 * s, mid],
        [23.241, 8.753 * s, mid],
        [26.059, 11.364 * s, mid],
        [28.372, 13.216 * s, mid],
        [29.304, 14.024 * s, mid],
      ];
      for (let j = 45; j >= 0; j -= 5) {
        const angle = (j * Math.PI) / 180;
        path.push([
          16.02 + 19.411 * Math.cos(angle),
          s * 19.411 * Math.sin(angle),
          mid,
        ]);
      }
      walk(path, mid);
    },
  );
test("RCH exterior steps reach the court from both directions", () => {
  for (const z of [212.188, 215.063])
    walkBothWays(
      world.walls,
      [
        [194.6, z, 1.34],
        [195.46, z],
        [204.23, z, -2.6],
        [206.17, z],
      ],
      1.34,
      doors,
    );
  for (const z of [165.82, 168.73])
    walkBothWays(
      world.walls,
      [
        [203.7, z, 0.17],
        [205.18, z],
        [210.29, z, -2.6],
        [215, z],
      ],
      0.17,
      doors,
    );
});

const model = world.group.getObjectByName("RCH");
const cast = indexRoutes(world.group);
function clearance(u, v, h) {
  const [x, z] = at(u, v);
  const y = groundY(x, z, h);
  const floor = cast(
    [model],
    new Raycaster(new Vector3(x, y + 0.24, z), new Vector3(0, -1, 0), 0, 0.477),
  );
  assert.ok(floor, "no tread under " + [u, v, y]);
  const head = cast(
    [model],
    new Raycaster(new Vector3(x, y + 0.24, z), new Vector3(0, 1, 0), 0, 1.632),
  );
  assert.ok(
    !head,
    "headroom at " + [u, v, y] + " clipped by " + head?.object.material.name,
  );
}
test("Packed slabs stop at the lantern and both stair openings", () => {
  assert.ok(
    !cast(
      [model],
      new Raycaster(
        new Vector3(197.421, 4.11, 189.982),
        new Vector3(0, -1, 0),
        0,
        6.12,
      ),
    ),
  );
  for (const s of [-1, 1]) {
    for (const [base, upper] of [
      [low, mid],
      [mid, high],
    ]) {
      for (let j = 0; j <= 12; j++) {
        const v = s * (7.273 + (2.669 * j) / 12);
        clearance(-21.017, v, base + ((upper - base) * j) / 24);
        clearance(-19.099, v, upper - ((upper - base) * j) / 24);
      }
      clearance(-20.055, s * 10.519, (base + upper) / 2);
    }
  }
});
test("No intervening slab in 101, and a solid floor under every row and classroom doorway", () => {
  for (let i = 0; i <= 56; i++) clearance(21.751 + i * 0.242, 0, low);
  for (const d of couttsDoors) clearance(d.x - 197.39, d.z - 189.97, d.y);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 22; i++)
      clearance(18.997 + i * 0.408, s * (6.355 + i * 0.334), mid);
    for (let i = 0; i < 14; i++) clearance(5.894 - i * 0.818, s * 6.454, mid);
  }
});

test("Aisle seats in all three lecture theatres return to the same tread", () => {
  const p = new Player(),
    seats = new Set();
  for (const base of [low, high]) {
    const lower = base === low;
    for (const lane of lower ? [-1, 0, 1] : [-1, 1]) {
      for (let row = 0; row < (lower ? 14 : 8); row++) {
        for (const side of [-1, 1]) {
          const r = lower ? 7.333 + 0.866 * row : 10.81 + 1.025 * row;
          const a =
            (lane * (lower ? 22.5 : 22.25) * Math.PI) / 180 +
            (side * 0.119) / r;
          const [x, z] = at(16.02 + r * Math.cos(a), r * Math.sin(a));
          p.place(x, z, 0, base);
          assert.ok(takeSeat(p), [base, lane, row, side]);
          const target = p.seated.target;
          seats.add(target.id);
          for (let i = 0; i < 90; i++) advanceSeat(p, 1 / 90, { x: 0, y: 0 });
          assert.ok(Math.abs(p.y - target.y) < 0.001);
          leaveSeat(p);
          for (let i = 0; i < 75 && p.seated; i++)
            advanceSeat(p, 1 / 90, { x: 0, y: 0 });
          assert.equal(p.seated, null);
          assert.ok(!world.walls.blocked(p, 0.31), target.id);
          assert.ok(Math.abs(p.y - groundY(p.x, p.z, p.y)) < 0.005, target.id);
        }
      }
    }
  }
  assert.equal(seats.size, 116);
});
