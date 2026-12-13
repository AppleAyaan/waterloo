import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { davisLocation, davisSurface } from "../src/davis-floor.js";
import { davisSeats, davisSeatNear } from "../src/davis-seats.js";
import { walkBothWays } from "./walk.js";
import {
  fans,
  carpet,
  fanPoint as at,
  bottom,
  rotundaDoors,
  frontPoint,
  lounge,
  clubs,
  rotundaLamps,
  tierEdge,
} from "../src/davis-rotunda-floor.js";
import { groundY } from "../src/motion.js";

const { world, doors } = await offlineWorld({ withBuildings: ["DC"] });
const cast = indexRoutes(world.group);
const group = (name) => world.group.getObjectByName("DC " + name);
const rotunda = [
  world.group.getObjectByName("DC"),
  group("01"),
  group("1301–1304"),
  group("1301 · lounge"),
  group("1302 · seating"),
  group("1304 · seating"),
];
const allSeats = [
  ...rotunda.slice(3),
  group("1350 · seating"),
  group("1351 · seating"),
];
const ray = (x, y, z, dx, dy, dz, len) =>
  new Raycaster(new Vector3(x, y, z), new Vector3(dx, dy, dz), 0.001, len);
function clear(a, b, context) {
  const v = b.clone().sub(a),
    len = v.length();
  const hit = cast(
    rotunda,
    new Raycaster(a, v.normalize(), 0.003, len - 0.003),
  );
  assert.ok(!hit, context + " hit " + hit?.point.toArray().join(","));
}
function entry(i, v, u = 0) {
  const d = rotundaDoors[i],
    c = Math.cos(d.angle),
    s = Math.sin(d.angle);
  return [d.x + u * c + v * s, d.z - u * s + v * c];
}
const cross = (i) => [
  entry(i, i === 3 || i === 4 ? 1.205 : 1.421),
  entry(i, -0.532),
];
const right = [
  at(12.562, 4.16),
  at(11.45, 3.77),
  at(9.3, 4.13),
  at(7.4, 5.45),
  at(6.18, 19),
  at(6.08, 33.06),
];
const runs = [
  [
    at(13.075, -115.73),
    at(13.075, -110.75),
    at(11.35, -109.67),
    at(8.45, -108.5),
    at(5.3, -105),
    at(3.77, -98),
    at(3.245, -77),
    at(3.328, -56.52),
    at(4.9, -56.52),
  ],
  [
    at(12.757, -67.76),
    at(11.718, -67.76),
    at(10.868, -67.76),
    at(10.656, -57),
    at(5.15, -56.52),
  ],
  [
    at(12.757, -46.84),
    at(11.718, -46.84),
    at(10.868, -46.84),
    at(10.656, -56.52),
    at(5.15, -56.52),
  ],
  [
    at(12.89, -4.05),
    at(11.25, -4.05),
    at(8, -5),
    at(5.31, -7.88),
    at(4.88, -31.24),
    at(4.9, -56.52),
  ],
  right,
  [at(12.827, 27), at(12.827, 17), at(12.827, 9), ...right],
  [
    at(13.136, 68),
    at(13.136, 63.15),
    at(11.81, 63.15),
    at(9.5, 62.68),
    at(7.4, 61.75),
    at(6.16, 48.5),
    at(6.08, 33.06),
  ],
];
for (const [i, d] of rotundaDoors.entries()) {
  test(
    d.name +
      " · doorway " +
      (i + 1) +
      " has clear head, shoulder and threshold",
    () => {
      assert.ok(d.single && d.internal && d.swing === 1);
      assert.ok(d.clear > 0.899 && d.clear < 1.055);
      for (const h of [0.113, 1.22, 2.017])
        for (const u of [-0.276, 0, 0.276]) {
          const p = (v) => {
            const [x, z] = entry(i, v, u);
            return new Vector3(x, carpet + h, z);
          };
          clear(p(0.523), p(-0.523), d.name);
          clear(p(-0.523), p(0.523), d.name);
        }
      assert.match(
        davisLocation(...entry(i, -0.487), carpet),
        new RegExp(d.rotunda),
      );
    },
  );
  if (i < 7)
    test(
      d.name +
        " · walk from entry " +
        (i + 1) +
        " to the presentation wall and back",
      () => {
        const f = fans[i < 4 ? 0 : 1],
          route = [...cross(i), ...runs[i]];
        route.at(-1).push(bottom(f));
        walkBothWays(world.walls, route, carpet, doors);
        const [x, z, y] = route.at(-1);
        assert.equal(davisSurface(x, z, 4.23), 4.23);
        assert.equal(davisSurface(x, z, 8.39), 8.39);
        assert.match(davisLocation(x, z, y), new RegExp(f.room));
        const hit = cast(rotunda, ray(x, y + 0.162, z, 0, -1, 0, 0.184));
        assert.ok(hit && Math.abs(hit.point.y - y) < 0.003);
      },
    );
}
test("The two Fishbowl doors connect along the inside face of the buffet", () => {
  walkBothWays(
    world.walls,
    [
      ...cross(7),
      lounge(-8.8, 3.48),
      lounge(-5.154, 3.04),
      lounge(-1.7, 2.525),
      lounge(4, 2.908),
      lounge(8.741, 3.331),
      ...cross(8).reverse(),
    ],
    carpet,
    doors,
  );
});
test("All fixed seats in both fans face a visible screen, including the short rear rows", () => {
  assert.equal(clubs.length, 29);
  assert.deepEqual(
    fans.map((f) => f.banks.reduce((n, b) => n + b[3], 0)),
    [98, 51],
  );
  for (const f of fans) {
    const [u, v] = frontPoint(f, 0, 0.328);
    for (const [r, a, b, count] of f.banks) {
      for (let i = 0; i < count; i++) {
        const [x, z] = at(r + 0.692, a + ((b - a) * (i + 0.5)) / count),
          y = davisSurface(x, z);
        clear(
          new Vector3(x, y + 1.214, z),
          new Vector3(u, bottom(f) + 2.104, v),
          f.room + " bank " + r + " seat " + i,
        );
      }
    }
  }
});
test("The 1304 rear table leaves the three indicated spaces at entry grade", () => {
  for (const a of [14.24, 18.84, 23.38]) {
    const [x, z] = at(12.642, a);
    assert.equal(davisSurface(x, z), carpet);
    assert.ok(!world.walls.blocked({ x, z, y: carpet }, 0.485));
    assert.ok(!cast(rotunda, ray(x, carpet + 0.11, z, 0, 1, 0, 2.04)));
  }
});
test("Each Davis interaction has a separate cushion and a clear, same-level stand-up position", () => {
  const ids = new Set();
  for (const s of davisSeats) {
    const [x, z, y] = s.approach;
    ids.add(s.id);
    assert.equal(
      world.walls.blocked({ x, z, y }, 0.311),
      false,
      s.id + " landing",
    );
    assert.equal(davisSeatNear(x, z, y)?.id, s.id);
    assert.equal(davisSeatNear(x, z, y + 1.2), undefined);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.005, s.id + " aisle height");
    const hit = cast(allSeats, ray(s.x, s.y + 0.093, s.z, 0, -1, 0, 0.167));
    assert.ok(hit && Math.abs(hit.point.y - s.y) < 0.042, s.id + " cushion");
  }
  assert.equal(ids.size, 142);
});
test("Every source used by the Davis light bake sits under an actual fixture", () => {
  assert.equal(rotundaLamps.length, 30);
  for (const [x, y, z] of rotundaLamps) {
    const hit = cast(rotunda, ray(x, y - 0.123, z, 0, 1, 0, 0.179));
    assert.ok(hit, "unmatched light " + [x, y, z].join(","));
  }
});

test("The gallery carpet and each stepped floor meet along the two measured side returns", () => {
  for (const f of fans) {
    const [west, east] = [...f.corners].sort((p, q) => p[0] - q[0]);
    const left = f.room === "1302";
    const [x, z] = left ? west : east;
    const [outerX, outerZ] = left
      ? tierEdge(f, 13.392)[0]
      : tierEdge(f, 13.392).at(-1);
    for (const radius of f.steps) {
      const p = left ? tierEdge(f, radius)[0] : tierEdge(f, radius).at(-1);
      const cross = (outerX - x) * (p[1] - z) - (outerZ - z) * (p[0] - x);
      assert.ok(
        Math.abs(cross) < 0.00001,
        "edge separated in " + f.room + " at " + radius,
      );
    }
  }
});
