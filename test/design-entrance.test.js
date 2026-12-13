import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import {
  e5Doors,
  jointGates,
  westGates,
  insideGates,
} from "../src/design-floor.js";
import { station, levels } from "../src/engineering-axes.js";
import { byId, arrival } from "../src/places.js";
import { groundY } from "../src/motion.js";
import { bank, atFlight, flights, stairCount } from "../src/engineering.js";

const { world, doors } = await offlineWorld({ withBuildings: ["E5", "PSE"] });
const cast = indexRoutes(world.group);
const staticWalls = ["E5", "PSE", "E5 2108", "E5 2103"].map((n) =>
  world.group.getObjectByName(n),
);
const frames = world.group.getObjectByName("Doors · E5 / 2");
const lobby = levels[1];

test("E5 2809 and 2811 · ten framed double doors, distinct stiles, clear sweeps", () => {
  const entries = e5Doors.filter((d) => d.concourse);
  assert.equal(entries.length, 10);
  for (const d of entries) {
    const dx = Math.cos(d.angle),
      dz = -Math.sin(d.angle);
    const p = (u, y, v) =>
      new Vector3(d.x + dx * u - dz * v, d.y + y, d.z + dz * u + dx * v);
    function ray(u, y, side = 1) {
      const source = p(u, y, -side * 0.38);
      return new Raycaster(
        source,
        p(u, y, side * 0.38)
          .sub(source)
          .normalize(),
        0.003,
        0.757,
      );
    }
    for (const u of [-d.clear / 2 + 0.045, 0, d.clear / 2 - 0.045]) {
      for (const y of [0.092, 1.118, 2.271]) {
        for (const side of [-1, 1]) {
          const hit = cast(staticWalls, ray(u, y, side));
          assert.ok(
            !hit,
            d.name +
              " clipped " +
              hit?.object.material.name +
              " at " +
              hit?.point.toArray().join(","),
          );
        }
      }
    }
    assert.ok(
      !cast([frames], ray(0, 1.79)),
      d.name + " has doubled meeting stiles",
    );
    for (const s of [-1, 1])
      assert.ok(
        cast([frames], ray(0.041 * s, 1.79)),
        d.name + " missing stile",
      );
  }
});
const onPlan = (u, v) => [...station(u, v), lobby];
for (const [i, v] of westGates.entries()) {
  test("E5 west pair " + (i + 1) + " · open both rows through 2809", () =>
    walkBothWays(
      world.walls,
      [onPlan(36, v), onPlan(83, v), onPlan(124, insideGates[i])],
      lobby,
      doors,
    ),
  );
}
for (const [i, v] of jointGates.entries()) {
  test("E5 event hall pair " + (i + 1) + " · between the pilasters to E7", () =>
    walkBothWays(
      world.walls,
      [onPlan(373, v), onPlan(418, v), onPlan(452, v)],
      lobby,
      doors,
    ),
  );
}
test("E5 map pin takes the middle stairs to the centre lobby pair", () => {
  const { x, z } = arrival(byId.E5);
  const [a, b] = station(67.38, 619.76);
  assert.ok(Math.hypot(a - byId.E5.x, b - byId.E5.z) < 0.01);
  walkBothWays(
    world.walls,
    [
      [x, z],
      [...byId.E5.walkIn, lobby],
    ],
    groundY(x, z),
    doors,
  );
});
test("E5 foot of steps · through the long return to 2809 between the rails", () => {
  const lower = bank
    .slice(0, 11)
    .map(([z, l, y, , , , edge]) => [(l + edge) * 0.5, z, y + lobby - 4.24]);
  const upper = bank
    .slice(0, 12)
    .map(([z, , , r, y, e]) => [(r + e) * 0.5, z, y + lobby - 4.24])
    .reverse();
  walkBothWays(
    world.walls,
    [
      [349.836, -31.42],
      ...lower,
      [359.545, 14.819],
      [362.376, 14.982],
      ...upper,
      onPlan(44, 667.13),
      onPlan(126, 667.13),
    ],
    levels[0],
    doors,
  );
});
test("E5 stair · full two-flight riser count matches approach heights across the skew", () => {
  const ray = new Raycaster();
  for (const z of [-34.203, -31.989, -28.965]) {
    let previous = lobby - 4.24;
    for (const [a, b] of flights) {
      for (let i = 1; i <= stairCount; i++) {
        const x = atFlight(a + ((i - 0.12) * (b - a)) / stairCount, z);
        const y = groundY(x, z, lobby);
        ray.set(new Vector3(x, y + 0.127, z), new Vector3(0, -1, 0));
        ray.near = 0;
        ray.far = 0.26;
        const hit = cast([world.group], ray);
        assert.ok(hit, "missing tread at " + [x, z]);
        const top = hit.point.y;
        assert.ok(
          Math.abs(top - y) < 0.03,
          "walk and stair differ at " + [x, z, y, top],
        );
        assert.ok(
          Math.abs(top - previous - 0.14133) < 0.006,
          "unexpected step at " + [x, z, top, previous],
        );
        previous = top;
      }
    }
  }
});
