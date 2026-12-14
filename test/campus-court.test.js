import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import {
  campusCourtDoors,
  campusCourtWalls,
  till,
} from "../src/campus-court-floor.js";
import { Walls, groundY } from "../src/motion.js";
import { shopAt } from "../src/plaza-floor.js";
import { arrival, byId } from "../src/places.js";
import {
  arcadeDoors,
  arcadeRegisters,
  arcadeLevel,
  diningLevel,
} from "../src/university-arcade-floor.js";
import { universityTile } from "../src/university-city.js";

const { world, doors, textures } = await offlineWorld({
  withBuildings: ["CampusCourt", "UniversityArcade"],
});
world.group.updateMatrixWorld(true);
const walls = new Walls();
campusCourtWalls(walls);

function checkShopDoors(model, entrances) {
  const building = world.group.getObjectByName(model);
  for (const { x, z, y, angle, building: id } of entrances) {
    const n = new Vector3(Math.sin(angle), 0, Math.cos(angle));
    const along = (t) => [x + t * n.x, z + t * n.z, y];
    for (const h of [0.14, 1.4, 2.03]) {
      for (const u of [-0.33, 0, 0.33]) {
        const p = new Vector3(x + u * n.z, y + h, z - u * n.x).addScaledVector(
          n,
          0.39,
        );
        const ray = new Raycaster(p, n.clone().negate(), 0, 0.78);
        ray.layers.enableAll();
        assert.equal(ray.intersectObject(building).length, 0, id + " glazing");
      }
    }
    assert.equal(shopAt(...along(-1.2)), id);
    assert.equal(shopAt(...along(0.45)), undefined);
    assert.equal(groundY(x, z), y);
    walkBothWays(world.walls, [along(1.21), along(-1.2)], y, doors);
  }
}

test("Both clock arcades admit shoppers through the actual packed openings", () => {
  checkShopDoors("CampusCourt", campusCourtDoors);
});

test("All seventeen tenant registers are reachable inside their own storefront", () => {
  assert.equal(Object.keys(till).length, 17);
  for (const [id, [x, z]] of Object.entries(till)) {
    const { walkIn, walkHeight } = byId[id];
    assert.equal(shopAt(...walkIn), id);
    assert.equal(shopAt(x, z), id);
    const queue = [walkIn],
      seen = new Set();
    let reached = false;
    for (let i = 0; i < queue.length; i++) {
      const [a, b] = queue[i];
      if (Math.hypot(a - x, b - z) < 0.2) {
        reached = true;
        break;
      }
      for (const [u, v] of [
        [a + 1 / 6, b],
        [a - 1 / 6, b],
        [a, b + 1 / 6],
        [a, b - 1 / 6],
      ]) {
        const key = 10000 * Math.round(6 * u) + Math.round(6 * v);
        if (seen.has(key)) continue;
        seen.add(key);
        if (
          shopAt(u, v) === id &&
          !walls.blocked({ x: u, y: walkHeight, z: v }, 0.312)
        )
          queue.push([u, v]);
      }
    }
    assert.ok(reached, id + " register");
  }
});

test("Only the market and the three new corner shells are removed from 1_0", () => {
  const old = {
    b: [
      [11, 3562, 983],
      [8, 3481, 1386, 3628, 1388, 3624, 1555],
      [8, 3826, 1392, 3824, 1558, 3624, 1555],
      [8, 4016, 1393, 4015, 1561, 3824, 1558],
      [7, 3993, 1177, 3993, 1288, 3880, 1287],
    ],
    r: [],
    a: [],
  };
  assert.deepEqual(universityTile("1_0", old).b, [
    [7, 3993, 1177, 3993, 1288, 3880, 1287],
  ]);
  assert.equal(old.b.length, 5);
});

test("The west accessible ramp meets the tilted parking aisle across its full width", () => {
  for (const z of [127.66, 128.5, 129.34]) {
    for (const x of [638.975, 639.72, 640.47]) {
      const ray = new Raycaster(
        new Vector3(x, 7, z),
        new Vector3(0, -1, 0),
        0,
        0.8,
      );
      ray.layers.enableAll();
      const hits = ray.intersectObjects(world.group.children, false);
      const h = hits.find((hit) => hit.object.material === textures.path);
      const road = hits.find((hit) => hit.object.material === textures.road);
      assert.ok(Math.abs(h?.point.y - groundY(x, z)) < 0.0001, [x, z].join());
      assert.ok(h.point.y > road?.point.y + 0.01, [x, z].join());
    }
  }
});

test("The six glazed doors at Lester match the openings in the exported shopfronts", () => {
  assert.equal(arcadeDoors.length, 6);
  checkShopDoors("UniversityArcade", arcadeDoors);
});

test("The two thresholds and sloping concrete apron match the packed floor mesh", () => {
  const shopfronts = world.group.getObjectByName("UniversityArcade");
  for (const [x, z] of [
    [743.86, 143.81],
    [745, 159.5],
    [753.31, 159],
    [766.3, 156.8],
    [769.93, 158.2],
    [780.42, 158.3],
    [794.8, 159],
  ]) {
    const y = groundY(x, z);
    const ray = new Raycaster(
      new Vector3(x, y + 0.18, z),
      new Vector3(0, -1, 0),
      0,
      0.36,
    );
    ray.layers.enableAll();
    const [floor] = ray.intersectObject(shopfronts);
    assert.ok(floor && Math.abs(floor.point.y - y) < 0.002, [
      x,
      z,
      y,
      floor?.point.y,
    ]);
  }
});

test("The parking landing, shops, arcade aisles and terrace can be walked both ways", () => {
  for (const id of ["machi", "uniclaw", "bbq"]) {
    const p = byId[id],
      a = arrival(p);
    assert.equal(shopAt(...p.walkIn), id);
    assert.ok(!world.walls.blocked({ ...a, y: p.walkHeight }, 0.312));
    const way =
      id === "machi"
        ? [[747.64, 153.55], arcadeRegisters.machi.slice(0, 2)]
        : id === "bbq"
          ? [[771.63, 153.18], arcadeRegisters.bbq.slice(0, 2)]
          : [
              [753.31, 143.61],
              [758.38, 143.61],
              [758.38, 153.98],
              [763.77, 153.98],
              [763.77, 143.91],
            ];
    walkBothWays(
      world.walls,
      [[a.x, a.z], p.walkIn, ...way],
      p.walkHeight,
      doors,
    );
    const zones = world.actions.filter((zone) => zone.building === id);
    assert.equal(zones.length, 1);
    for (const zone of zones) {
      assert.equal(zone.store, p.store);
      assert.equal(zone.y, groundY(zone.x, zone.z));
      assert.ok(!world.walls.blocked(zone, 0.312));
      const x = zone.x + Math.sin(zone.face) * 1.32;
      const z = zone.z + Math.cos(zone.face) * 1.32;
      assert.equal(shopAt(x, z), id);
      assert.ok(!world.walls.blocked({ x, z, y: zone.y }, 0.312));
    }
  }
  walkBothWays(
    world.walls,
    [
      [743.85, 143.66],
      [743.85, 153.53, arcadeLevel],
      [743.85, 157.07],
      [753.31, 157.07],
      [753.31, 161.5],
    ],
    6.205,
    doors,
  );
  walkBothWays(
    world.walls,
    [
      [769.93, 162.54],
      [769.93, 157.18, diningLevel],
      [769.93, 154],
    ],
    groundY(769.93, 162.54),
    doors,
  );
  walkBothWays(
    world.walls,
    [
      [776.3, 158.36],
      [780.42, 158.36, diningLevel],
      [780.42, 154.12],
    ],
    groundY(776.3, 158.36),
    doors,
  );
});
