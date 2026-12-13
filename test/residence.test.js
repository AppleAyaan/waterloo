import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { campusPlan } from "../src/footprints.js";
import { walkBothWays } from "./walk.js";
import {
  blair,
  blairLevel,
  fergus,
  hespeler,
  residenceAt,
  residenceFront,
  residenceWalks,
  residenceLots,
  residenceSite,
  residenceDoors,
  residenceRegisters,
  residenceFlights,
  residenceLevel,
} from "../src/residence-floor.js";
import { wcriStations } from "../src/wcri-grade.js";
import {
  residenceGrade,
  residenceStations,
  residenceCourtStations,
} from "../src/residence-grade.js";

const codes = ["Blair", "Fergus", "Hespeler"];
const {
  world: { walls, group },
  doors,
} = await offlineWorld({ withBuildings: codes });
const models = codes.map((code) => group.children.find((o) => o.name === code));
const close = (a, b, e = 0.002) =>
  assert.ok(Math.abs(a - b) < e, a + " != " + b);

test("Phillip Square replaces three residential blocks without taking the WCRI drive", () => {
  const p = campusPlan(
    JSON.parse(readFileSync(new URL("../public/campus.json", import.meta.url))),
  );
  assert.equal(
    p.buildings.filter(([, n, , , q]) => residenceSite(n, q)).length,
    3,
  );
  assert.equal(p.paths.filter(([t, q]) => residenceWalks(t, q)).length, 37);
  assert.equal(p.lots.filter((q) => residenceLots(q)).length, 8);
  for (const i of [1029, 1457])
    assert.equal(residenceWalks(...p.paths[i]), false);
});
test("Both sides join the phillip survey at identical vertices", () => {
  assert.deepEqual(residenceStations[0], wcriStations.at(-1));
  assert.deepEqual(
    residenceStations.at(-1).points.slice(6),
    residenceCourtStations[0].points,
  );
  for (const rows of [residenceStations, residenceCourtStations]) {
    for (const { z, points } of rows) {
      let end = -Infinity;
      for (const [x, y] of points) {
        assert.ok(x > end);
        end = x;
        close(residenceGrade(x, z), y);
      }
    }
  }
  for (const u of [-30.31, -27.12, -17.773, -7.788, 3.181, 5.228]) {
    for (const v of [-9.992, -8, -4, 0, 1.12]) {
      assert.ok(
        residenceGrade(...blair.point(u, v)) < blairLevel - 0.01,
        "bank inside Blair at " + u + "," + v,
      );
    }
  }
});
function rayAt(model, x, y, z, dx, dy, dz, len) {
  const ray = new Raycaster(
    new Vector3(x, y, z),
    new Vector3(dx, dy, dz),
    0.017,
    len,
  );
  ray.layers.enableAll();
  return ray.intersectObject(model, true);
}
test("Curtain wall openings pierce the Blair glass and leave the transoms intact", () => {
  for (const { u } of residenceDoors) {
    const front = (k, h) => {
      const [x, z] = blair.point(k, 1.63),
        [a, d] = blair.point(k, 0.63);
      return rayAt(models[0], x, blairLevel + h, z, a - x, 0, d - z, 0.88);
    };
    for (const offset of [-0.746, 0, 0.746])
      assert.equal(front(u + offset, 2.011).length, 0);
    assert.ok(
      front(u, 2.662).some((q) => q.object.userData.surface === "Elora vision"),
    );
  }
});
for (const { building: id, u } of residenceDoors) {
  test(
    "The Phillip approach reaches the register in both directions at " + id,
    () => {
      const p = blair.point(u, 3.148),
        inside = residenceFront(id).walkIn;
      const counter = blair.point(...residenceRegisters[id]);
      assert.equal(residenceAt(...p), undefined);
      assert.equal(residenceAt(...counter), id);
      close(residenceLevel(...inside), blairLevel);
      walkBothWays(walls, [p, inside, counter], residenceGrade(...p), doors);
    },
  );
}
test("The two central flights join the west basketball gate, and the service stair clears Blair", () => {
  const at = (x) => [x, 16.97 - 0.028 * (x - 628.84) - 0.665];
  const first = at(620.461);
  walkBothWays(
    walls,
    [
      first,
      at(634),
      at(651.143),
      [660.98, 16.11],
      [667.43, 16.022],
      [673.828, 15.761],
    ],
    residenceGrade(...first),
  );
  const [x, r, z] = residenceFlights[2];
  const p = [x - 1, z + 0.028];
  walkBothWays(walls, [p, [r + 0.813, z - 0.248]], residenceGrade(...p));
});
test("Each mechanical bulkhead is separate from its lower crown", () => {
  for (const [i, f, u, v, g] of [
    [0, blair, -15, -11, 67.01],
    [1, fergus, 0, -13, 72.68],
    [2, hespeler, 0, -13, 72.48],
  ]) {
    const [x, z] = f.point(u, v);
    close(rayAt(models[i], x, 85, z, 0, -1, 0, 27)[0]?.point.y, g, 0.18);
    let atlas = false;
    models[i].traverse((o) => {
      if (o.userData.surface === "Phillip windows" && o.material.map)
        atlas = true;
    });
    assert.ok(atlas);
  }
});
test("No panel crosses the public gap between Blair and Elora", () => {
  for (const z of [13.88, 16.43, 18.17]) {
    for (const y of [10.234, 12.147, 12.57, 13.33]) {
      assert.equal(rayAt(models[0], 614, y, z, 1, 0, 0, 48).length, 0);
    }
  }
});
