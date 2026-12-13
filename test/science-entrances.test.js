import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { qDoors } from "../src/quantum-floor.js";

const { world, textures } = await offlineWorld({
  withBuildings: ["STC", "B2", "B1", "QNC"],
});
world.group.updateMatrixWorld(true);

test("Room and overpass openings have complete jamb and leaf dimensions", () => {
  for (const root of world.group.children) {
    if (!root.name.startsWith("Doors · ")) continue;
    root.traverse((o) => {
      if (!o.isInstancedMesh) return;
      assert.ok(o.instanceMatrix.array.every(Number.isFinite), root.name);
    });
  }
  const entries = qDoors.filter((d) => d.name === "1861");
  assert.equal(entries.length, 2);
  assert.equal(entries[0].x, entries[1].x);
  assert.ok(entries.every((d) => d.swing === 1));
  const room = qDoors.filter((d) => d.name === "1502");
  assert.deepEqual(
    room.map((d) => d.hinge),
    [1, -1],
  );
  assert.ok(room.every((d) => d.single && d.clear < 1 && d.swing === 1));
});

test("One clear sheet per leaf, with no opaque backing on either side", () => {
  for (const [name, point, axis, reach, n] of [
    ["B1 east", [72.08, 1.765, 37.973], [-1, 0, 0], 3.32, 2],
    ["B2 west", [-26.593, 1.784, 26.902], [1, 0, 0], 5, 2],
    ["STC west", [-19.75, 1.65, 41.793], [1, 0, 0], 8, 2],
    ["STC west south bank", [-19.75, 1.65, 44.109], [1, 0, 0], 8, 2],
    ["STC Porter", [43.392, 1.69, 94.383], [0, 0, -1], 4.5, 2],
    ["QNC 1801", [-28.7, 1.65, -34.438], [1, 0, 0], 8, 2],
    ["STC 1012", [26.254, 6.759, 60.219], [1, 0, 0], 1.76, 1],
    ...qDoors
      .filter((d) => /^(150[267]|250[12])$/.test(d.name))
      .map((d) => [
        "QNC " + d.name + " at " + d.x,
        [d.x - Math.cos(d.angle) * d.hinge * 0.255, d.y + 1.487, d.z - 0.91],
        [0, 0, 1],
        1.82,
        1,
      ]),
  ]) {
    for (const side of [1, -1]) {
      const v = new Vector3(...axis),
        p = new Vector3(...point);
      if (side < 0) p.addScaledVector(v, reach);
      const ray = new Raycaster(p, v.multiplyScalar(side), 0, reach);
      const hits = ray.intersectObject(world.group, true);
      assert.equal(hits.length, n, name);
      assert.ok(
        hits.every((h) => h.object.material === textures.insideGlass),
        name,
      );
    }
  }
});
