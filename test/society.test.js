import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { campusPlan } from "../src/footprints.js";
import { walkBothWays } from "./walk.js";
import { iconEast, iconStations } from "../src/icon-grade.js";
import { wcriGrade } from "../src/wcri-grade.js";
import {
  societyAt,
  societyFront,
  societyPoint as at,
  societyFrame,
  societyWalks,
  societySite,
  starbucks,
  coffeeRegister,
  cafePortal,
} from "../src/society-floor.js";
import {
  societyFloor,
  societyGrade,
  societyStations,
} from "../src/society-grade.js";
const {
  world: { walls, group },
  doors,
  textures,
} = await offlineWorld({ withBuildings: ["Society145"] });
const model = group.children.find((o) => o.name === "Society145");
const close = (a, b, e = 0.002) =>
  assert.ok(Math.abs(a - b) < e, a + " != " + b);
test("Society replaces its old parcel and service road", () => {
  const p = campusPlan(
    JSON.parse(readFileSync(new URL("../public/campus.json", import.meta.url))),
  );
  assert.equal(
    p.buildings.filter(([, n, , , q]) => societySite(n, q)).length,
    1,
  );
  assert.equal(p.paths.filter(([t, q]) => societyWalks(t, q)).length, 1);
});
test("Along the ICON ramp and WCRI, Society keeps the adjoining vertices", () => {
  for (const { z, points } of societyStations) {
    let last = -Infinity;
    for (const [x, y] of points) {
      assert.ok(x > last);
      last = x;
      close(societyGrade(x, z), y);
      if (z === -251.67) close(y, wcriGrade(x, z));
    }
    close(points[0][0], iconEast(z));
    close(societyGrade(832, z), 0);
  }
  for (const { z, points } of iconStations)
    close(societyGrade(iconEast(z), z), points.at(-1)[1]);
});
test("The cafe sits behind its own glazing and the right bank stays closed", () => {
  const front = (u, h) => {
    const [x, z] = at(u, -1);
    const r = new Raycaster(
      new Vector3(x, h + societyFloor, z),
      new Vector3(
        -Math.sin(societyFrame.angle),
        0,
        -Math.cos(societyFrame.angle),
      ),
      0.07,
      1.29,
    );
    r.layers.enableAll();
    return r.intersectObject(model, true);
  };
  for (const u of [-0.617, 0, 0.617])
    assert.equal(front(cafePortal + u, 2.33).length, 0);
  assert.ok(
    front(cafePortal, 3).some(
      (q) => q.object.userData.surface === "ICON vision",
    ),
  );
  assert.ok(
    front(-6.85, 1.42).some((q) => q.object.userData.surface === "ICON vision"),
  );
  const [x, z] = at(3.741, 0);
  assert.ok(walls.blocked({ x, z, y: societyFloor }, 0.19));
});
test("The Starbucks register is accessible from the Columbia walk in both directions", () => {
  const start = at(cafePortal, -5.211);
  const walkIn = societyFront(starbucks).walkIn;
  const register = societyFrame.point(...coffeeRegister);
  assert.equal(societyAt(...start), undefined);
  assert.equal(societyAt(...register), starbucks);
  walkBothWays(walls, [start, walkIn, register], societyGrade(...start), doors);
});
test("The shared atlas covers each wing and the tower heights remain distinct", () => {
  let count = 0;
  model.traverse((o) => {
    if (o.userData.surface === "ICON suites") {
      assert.equal(o.material, textures.iconWindows);
      count++;
    }
  });
  assert.ok(count);
  for (const [u, d, h] of [
    [-7.328, 18.558, 66.635],
    [-7.328, 58.972, 25.363],
    [-7.328, 54.698, 25.481],
    [-8.692, 116.217, 75.578],
  ]) {
    const [x, z] = at(u, d),
      r = new Raycaster(new Vector3(x, 88, z), new Vector3(0, -1, 0), 0.1, 82);
    r.layers.enableAll();
    close(r.intersectObject(model, true)[0]?.point.y, h, 0.11);
  }
});
test("The two exterior walks beside the colonnades are clear", () => {
  for (const [u, d, end] of [
    [-12.391, 6.771, 126.732],
    [5.989, 42.441, 99.805],
  ]) {
    const a = at(u, d);
    walkBothWays(walls, [a, at(u, end)], societyGrade(...a));
  }
});
