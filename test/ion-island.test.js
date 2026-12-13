import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  point,
  location,
  boardingCentre,
  boardingBands,
  heightAt,
} from "../src/island.js";
import {
  readerAt,
  tapCard,
  advanceTap,
  readers,
  tapPhase,
  contactTime,
} from "../src/ion-fare.js";
import { Player, groundY } from "../src/motion.js";
import { arrival, byId } from "../src/places.js";
import { railLine } from "../src/rail.js";
import { Vector3, Raycaster } from "three";

const data = JSON.parse(
  readFileSync(new URL("../public/campus.json", import.meta.url)),
);
const { world } = await offlineWorld({ withBuildings: ["ION"] });

test("Both ION stopping points and all eight black panels use the measured island datum", () => {
  for (const side of [-1, 1]) {
    const line = railLine(data.rail, side < 0 ? -6.5 : 0);
    for (const [index, delta] of [-12.5, -5.125, 5.125, 12.5].entries()) {
      const pt = line.sample(line.station + delta);
      const [s, r] = location(pt.x, pt.z);
      assert.ok(Math.abs(s - boardingCentre - delta) < 0.002);
      assert.ok(Math.abs(r - side * 3.81) < 0.002);
      const [min, max] = boardingBands[index];
      const half = index === 0 || index === 3 ? 0.47 : 0.735;
      assert.ok(s - half >= min && s + half <= max);
    }
  }
});

test("A WatCard reaches both inclined readers and both upright displays before the beep", () => {
  for (const r of readers) {
    const p = new Player();
    p.place(r.x + r.nx * 1.22, r.z + r.nz * 1.22, 2.75);
    assert.equal(readerAt(p), r);
    assert.ok(tapCard(p, r));
    assert.ok(!tapCard(p, r));
    let calls = 0;
    for (let j = 0; j < 300 && p.tap; j++) {
      advanceTap(p, 1 / 120, groundY, (device) => {
        assert.equal(device, r);
        assert.ok(
          tapPhase(p.tap) >= contactTime &&
            tapPhase(p.tap) < contactTime + 1 / 120,
        );
        assert.ok(Math.abs(Math.cos(p.angle) + r.nz) < 1e-7);
        assert.ok(Math.abs(Math.sin(p.angle) + r.nx) < 1e-7);
        world.track.validate(r);
        calls++;
      });
      assert.ok(!world.walls.blocked(p, 0.31));
      assert.equal(p.y, groundY(p.x, p.z));
    }
    assert.equal(calls, 1);
    assert.equal(p.tap, null);
    assert.equal(p.state, "idle");
    assert.equal(p.speed, 0);
    p.place(r.x - r.nx * 0.85, r.z - r.nz * 0.85, 0);
    assert.equal(readerAt(p), undefined);
  }
});

test("Map arrival is on the north reader approach and fast travel cancels an unfinished tap", () => {
  const p = new Player(),
    a = arrival(byId.ION);
  p.place(a.x, a.z, a.yaw + Math.PI);
  assert.equal(readerAt(p), readers[0]);
  tapCard(p, readers[0]);
  advanceTap(p, 0.05, groundY, () => assert.fail("early validation"));
  p.place(20, 80, 0);
  advanceTap(p, 0.9, groundY, () => assert.fail("remote validation"));
  assert.equal(p.tap, null);
  assert.equal(p.x, 20);
  for (const state of [
    { board: {} },
    { action: "punch" },
    { car: {} },
    { seated: "ion" },
    { speed: 6 },
  ]) {
    p.place(a.x, a.z, 0);
    assert.ok(!readerAt({ ...p, ...state }));
  }
});

test("Rubber and concrete on the finished Blender island follow both slopes without floating", () => {
  const ion = world.group.getObjectByName("ION");
  ion.updateWorldMatrix(true, true);
  const down = new Vector3(0, -1, 0);
  for (const s of [
    0.01, 2.515, 5.456, 10.53, 14.872, 18.037, 28.1, 35.35, 42, 70.594, 73.33,
    76.912, 78.412,
  ]) {
    for (const side of [-1, 1]) {
      for (const lateral of [1.373, 1.954]) {
        const [x, z] = point(s, lateral * side);
        const y = heightAt(s);
        const ray = new Raycaster(new Vector3(x, y + 0.12, z), down, 0, 0.23);
        ray.layers.enableAll();
        const hits = ray.intersectObject(ion);
        assert.ok(hits.length > 0, [s, side, lateral].join());
        const top = hits[0];
        const d = top.point.y - y;
        assert.ok(d > -0.002 && d < 0.047, [s, d].join());
        assert.ok(top.face.normal.y > 0.987);
        if (lateral > 1.9) {
          const marked = boardingBands.some(([a, b]) => s >= a && s <= b);
          assert.equal(
            top.object.material.name,
            marked ? "Tactile black" : "Tactile yellow",
          );
        }
      }
    }
  }
});
