import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Raycaster, Vector3 } from "three";
import { campusPlan } from "../src/footprints.js";
import {
  iconDoors,
  iconLevel,
  iconFrame as f,
  iconAt,
  iconSite,
  iconFront,
  iconRegisters,
  units,
  portal,
} from "../src/icon-floor.js";
import {
  iconFloor,
  iconStations,
  iconGrade,
  rampNorth,
  rampWest,
  rampEast,
} from "../src/icon-grade.js";
import { wcriGrade } from "../src/wcri-grade.js";
import { phillipX, phillipGrade } from "../src/phillip-grade.js";
import { walkBothWays } from "./walk.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
const labels = ["ICON-North", "ICON-South", "ICON-Podium"];
const {
  world: { walls, group },
  doors,
  textures,
} = await offlineWorld({ withBuildings: labels });
const models = new Map(
  group.children.filter((o) => labels.includes(o.name)).map((o) => [o.name, o]),
);
const close = (x, y, e = 0.002) =>
  assert.ok(Math.abs(x - y) < e, x + " != " + y);
test("ICON uses one window atlas and replaces only the existing Icon footprint", () => {
  const campus = campusPlan(
    JSON.parse(readFileSync(new URL("../public/campus.json", import.meta.url))),
  );
  assert.equal(
    campus.buildings.filter(([, n, , , p]) => iconSite(n, p)).length,
    1,
  );
  assert.equal(models.size, 3);
  for (const [code, m] of models) {
    let found = false;
    m.traverse((o) => {
      if (o.userData.surface === "ICON suites") {
        assert.equal(o.material, textures.iconWindows);
        assert.equal(o.material.map.image.width, 256);
        found = true;
      }
    });
    assert.ok(found, code);
  }
});
test("Frontage, parking ramp and WCRI boundary meet their measured levels", () => {
  for (const { z, points } of iconStations) {
    close(points[0][0], phillipX(z));
    close(points[0][1], phillipGrade(z));
    let previous = -Infinity;
    for (const [x, y] of points) {
      assert.ok(x > previous);
      previous = x;
      close(y, iconGrade(x, z));
      if (z === -251.67) close(y, wcriGrade(x, z));
    }
  }
  const x = (rampWest(rampNorth) + rampEast(rampNorth)) / 2;
  close(iconGrade(x, rampNorth), 1.78);
  assert.ok(walls.blocked({ x, z: rampNorth, y: 1.78 }, 0.217));
});
test("Shopfronts have real openings and glass sidelights in the correct bay", () => {
  for (const [id, l, r, d, , entry] of units) {
    const hits = (u, y) => {
      const [x, z] = f.point(u, d + 1);
      const ray = new Raycaster(
        new Vector3(x, iconFloor + y, z),
        new Vector3(-Math.sin(f.angle), 0, -Math.cos(f.angle)),
        0.1,
        1.21,
      );
      ray.layers.enableAll();
      return ray.intersectObject(models.get("ICON-Podium"), true);
    };
    assert.equal(hits(entry, 1.333).length, 0, id);
    assert.equal(hits(entry + 0.621, 2.258).length, 0, id);
    assert.ok(hits(entry, 2.79).length, id);
    assert.ok(
      hits((entry - 1.015 + l) / 2, 1.273).some(
        (q) => q.object.userData.surface === "ICON vision",
      ),
      id,
    );
  }
});
for (const [id, , , d, , u] of units)
  test("A complete trip to the register at " + id, () => {
    const start = f.point(u, d + 2.041);
    const walkIn = iconFront(id).walkIn;
    const [a, c] = iconRegisters[id];
    const register = f.point(a, c);
    assert.ok(iconDoors.some((o) => o.building === id));
    assert.equal(iconAt(...walkIn), id);
    assert.equal(iconAt(...register), id);
    assert.equal(iconLevel(...walkIn), iconFloor);
    const route = [start, walkIn];
    if (id === "icon-hotpot") route.push(f.point(-22.176, d - 1.521));
    route.push(register);
    walkBothWays(walls, route, iconGrade(...start), doors);
  });
test("The centre arch and both side passages are open between the sidewalk and parking court", () => {
  for (const u of [portal, -5.862, 4.724]) {
    const a = f.point(u, 29.843),
      b = f.point(u, 3.354);
    walkBothWays(walls, [a, b], iconGrade(...a));
  }
});
