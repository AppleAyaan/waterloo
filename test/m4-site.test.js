import test from "node:test";
import assert from "node:assert/strict";
import { Box3, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({
  withBuildings: ["M4-Site", "DC", "M3"],
});
const cast = indexRoutes(world.group);
const site = world.group.getObjectByName("M4-Site");
const fence = world.group.getObjectByName("M4 · welded wire");
const coffee = world.group.getObjectByName("DC · Tim Hortons fittings");

function ray(a, b) {
  const start = new Vector3(...a);
  const delta = new Vector3(...b).sub(start);
  const distance = delta.length();
  return cast(
    [site, fence],
    new Raycaster(start, delta.normalize(), 0, distance),
  );
}

test("The tower passes through an open roof bay above Davis", () => {
  const shell = new Box3().setFromObject(site, true);
  assert.ok(shell.max.y > 45);
  assert.ok(!shell.intersectsBox(new Box3().setFromObject(coffee, true)));
  assert.ok(ray([130.1, 24, -162.54], [134.9, 24, -162.54]));
  assert.ok(!ray([135.25, 24, -161.44], [135.25, 19, -161.44]));
  assert.ok(ray([139.82, 24, -161.44], [139.82, 19, -161.44]));
  assert.ok(ray([99.26, 14, -181], [99.26, 6, -181]));
});

test("The project boundary stops feet, wheels and the camera on both sides of the site", () => {
  for (const [x, z] of [
    [117.63, -176.4],
    [83.91, -146.93],
    [97.186, -132.46],
    [169.19, -127.64],
    [157.36, -138.25],
    [144.1, -107.96],
    [130.73, -106.33],
    [196.79, -167.91],
  ]) {
    for (const r of [0.31, 0.44]) {
      assert.ok(
        world.walls.blocked({ x, z, y: groundY(x, z) }, r),
        [x, z].join(","),
      );
    }
    assert.ok(
      world.walls.resolve({ x, z, y: groundY(x, z) + 1.61 }, 0.13, true, true),
    );
  }
});

const arrivals = [
  [
    "M3 walk under the bridge to Davis north and Tim Hortons",
    [
      [94.23, -195.41],
      [95.07, -185.93],
      [110.15, -185.71],
      [149.18, -184.92],
      [198.68, -184.29],
      [198.68, -179.16],
      [198.68, -161.43],
      [198.68, -151.044],
      [198.61, -111.581],
      [208.52, -111.581],
      [208.52, -107.08],
    ],
  ],
  [
    "Food court doors to the public walk along lecture theatre 1351",
    [
      [157.36, -149.91],
      [157.36, -140.82],
      [167.46, -140.82],
      [170.92, -139.34],
      [170.92, -126.37],
      [170.92, -112.49],
      [174.16, -109.06],
      [185.16, -108.64],
      [195.065, -108.64],
      [198.61, -108.64],
      [198.61, -111.581],
      [208.52, -111.581],
      [208.52, -107.08],
    ],
  ],
  [
    "Tutte service lane between the mast and the M3 piers",
    [
      [80.32, -180.58],
      [97.81, -181.35],
      [130.56, -180.78],
      [198.68, -180.22],
    ],
  ],
];
for (const [name, path] of arrivals)
  test(name, () => {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i];
      const length = Math.hypot(u - x, v - z);
      for (const side of [-0.34, 0, 0.34]) {
        const dx = (side * (v - z)) / length,
          dz = (side * (x - u)) / length;
        for (const h of [0.38, 1.62, 2.06]) {
          const a = [x + dx, groundY(x, z) + h, z + dz];
          const b = [u + dx, groundY(u, v) + h, v + dz];
          for (const hit of [ray(a, b), ray(b, a)])
            assert.ok(!hit, hit?.point.toArray().join(","));
        }
      }
    }
    walkBothWays(world.walls, path, 0, doors);
  });
