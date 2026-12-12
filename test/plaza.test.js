import { test } from "node:test";
import assert from "node:assert/strict";
import { Walls, groundY } from "../src/motion.js";
import {
  alleyGrade,
  alleyWalls,
  fenceZ,
  sections,
  plazaStair,
  alleyCut,
  engineeringDatum,
  plazaDatum,
} from "../src/plaza-grade.js";
import { eastGrade } from "../src/east-grade.js";
import { walkBothWays } from "./walk.js";
import { plazaApproach } from "../scripts/engineering-routes.js";
const walls = new Walls();
alleyWalls(walls);
test("The E6 landing makes two turns into the University Plaza lot", () => {
  walkBothWays(walls, plazaApproach, engineeringDatum);
  for (const z of [0.412, 0.776, 1.051]) {
    let y = plazaStair.low;
    for (let x = 475.66; x < 480.47; x += 0.02) {
      const h = groundY(x, fenceZ(x) + z, y);
      assert.ok(h - y >= -1e-7 && h - y <= 0.013);
      y = h;
    }
    assert.equal(y, plazaDatum);
  }
});
test("The retaining wall blocks both sides of the cut, with an opening at each landing", () => {
  for (const [x, blocked] of [
    [433, true],
    [474.61, true],
    [475.985, false],
    [478.68, true],
    [480.12, true],
    [493.6, true],
    [416, false],
  ]) {
    for (const dz of [-0.167, 0.16]) {
      const z = fenceZ(x) + dz;
      assert.equal(
        walls.resolve({ x, z, y: groundY(x, z) }, 0.312),
        blocked,
        x + " at " + z,
      );
    }
  }
  for (const [x, blocked] of [
    [475.931, true],
    [478.633, true],
    [480.131, false],
  ]) {
    const z = fenceZ(x) + plazaStair.depth - 0.183;
    assert.equal(walls.resolve({ x, z, y: groundY(x, z) }, 0.312), blocked);
  }
});
test("The graded lane ties into the mesh around its edges", () => {
  const [[l, n], , [r, s]] = alleyCut;
  for (let x = l; x < r; x += 0.35) {
    assert.ok(Math.abs(alleyGrade(x, n) - eastGrade(x, n - 0.0001)) < 1e-4);
    assert.ok(Math.abs(alleyGrade(x, s) - eastGrade(x, s + 0.0001)) < 1e-4);
  }
  for (let z = n; z < s; z += 0.05) {
    for (const [x, d] of [
      [l, -0.0001],
      [r, 0.0001],
    ])
      assert.ok(Math.abs(alleyGrade(x, z) - eastGrade(x + d, z)) < 1e-4);
  }
  for (let i = 1; i < sections.length; i++) {
    for (const k of [0, 1, 4]) {
      const l = sections[i - 1],
        r = sections[i];
      const p = l[k].map((v, j) => (v + r[k + 1][j]) / 2);
      assert.ok(Math.abs(groundY(p[0], p[2]) - p[1]) < 1e-6);
    }
  }
});

import { shopRoutes } from "../scripts/plaza-routes.js";
import {
  north,
  shopDoors,
  northWalls,
  shopAt,
  registers,
} from "../src/plaza-floor.js";
import { byId, entries } from "../src/places.js";
const northWall = new Walls();
northWalls(northWall);
phoWalls(northWall);
for (const [name, path] of shopRoutes) {
  test(name + " is walkable in both directions", () =>
    walkBothWays(northWall, path, path[0][2] ?? plazaDatum),
  );
}
test("Every north counter and target remains in its own tenancy, with no separate scene", () => {
  for (const id of Object.keys(registers)) {
    const place = byId[id];
    assert.equal(shopAt(...place.walkIn), id);
    assert.equal(place.walkHeight, plazaDatum);
    assert.equal(entries.includes(place), false);
    assert.equal(shopAt(...north.point(...registers[id])), id);
  }
});
test("Store entrances are open but adjacent display windows block the player", () => {
  for (const d of shopDoors) {
    const { x, z, y, width, angle } = d;
    assert.equal(northWall.resolve({ x, y, z }, 0.31), false);
    const dx = Math.cos(angle) * (width * 0.5 + 0.12),
      dz = -Math.sin(angle) * (width * 0.5 + 0.12);
    assert.equal(northWall.resolve({ x: x + dx, y, z: z + dz }, 0.31), true);
  }
});
import {
  pho,
  phoAt,
  phoDoors,
  phoWalls,
  phoRegisters,
  phoSurface,
  diningLevel,
  ramp,
  rampY,
} from "../src/pho-floor.js";
test("The pavilion ramp meets the sloping lane along its full width", () => {
  for (let u = ramp.left; u < ramp.right; u += 0.01) {
    assert.equal(rampY(u, ramp.landing), diningLevel);
    assert.ok(
      Math.abs(eastGrade(...pho.point(u, ramp.toe)) - rampY(u, ramp.toe)) <
        0.025,
    );
    let h = diningLevel;
    for (let v = ramp.landing; v < ramp.toe; v += 0.02) {
      if (u === ramp.left) continue;
      const y = groundY(...pho.point(u, v));
      assert.ok(y <= h + 1e-6 && h - y < 0.005);
      h = y;
    }
  }
});
test("Tap targets share a canopy but the sandwich case, the booths and the windows remain separate", () => {
  for (const { building, x, z, y } of phoDoors) {
    assert.equal(northWall.resolve({ x, z, y }, 0.31), false);
    const point = pho.point(...phoRegisters[building]);
    assert.equal(shopAt(...point), building);
    assert.equal(phoAt(...byId[building].walkIn), building);
    assert.equal(phoSurface(...point), diningLevel);
    assert.ok(!entries.includes(byId[building]));
  }
  for (const u of [9.65, 15.49, 18.93, 20.681, 22.313]) {
    const [x, z] = pho.point(u, -0.584);
    assert.ok(northWall.resolve({ x, y: diningLevel, z }, 0.31));
  }
  assert.equal(shopAt(...pho.point(14, 1.259)), undefined);
});
