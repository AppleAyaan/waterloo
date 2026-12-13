import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Raycaster,
  Vector3,
} from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { furnitureDetail } from "../src/detail.js";

const { world } = await offlineWorld();
let lever;
world.group.traverse((o) => {
  if (o.isInstancedMesh && o.geometry.name === "Office lever")
    lever = o.geometry;
});

test("Both lever profiles fit the same instance bounds, with visible roses, grips and returns", () => {
  assert.ok(lever);
  const far = lever.userData.furnitureLod;
  assert.ok(far);
  lever.computeBoundingBox();
  far.computeBoundingBox();
  assert.ok(lever.boundingBox.containsBox(far.boundingBox));
  for (const [g, triangles] of [
    [lever, 98],
    [far, 23],
  ]) {
    const { position, normal } = g.attributes;
    assert.equal(g.index.count / 3, triangles);
    const seen = new Set();
    for (let i = 0; i < g.index.count; i += 3) {
      const a = Array.from(g.index.array.slice(i, i + 3), (k) =>
        new Vector3().fromBufferAttribute(position, k),
      );
      const key = a
        .map((p) => p.toArray().join(","))
        .sort()
        .join("/");
      assert.ok(!seen.has(key), key);
      seen.add(key);
      assert.ok(a[1].sub(a[0]).cross(a[2].sub(a[0])).lengthSq() > 1e-15);
    }
    for (let i = 0; i < position.count; i++) {
      const n = new Vector3().fromBufferAttribute(normal, i);
      assert.ok(Math.abs(n.length() - 1) < 1e-5, "unit normal at " + i);
    }
    const m = new Mesh(g, new MeshStandardMaterial());
    for (const hand of [-1, 1]) {
      m.rotation.z = hand > 0 ? 0 : Math.PI;
      m.updateMatrixWorld();
      for (const [x, y, z, dz] of [
        [0, 0.023, 0.224, -1],
        [0.067, 0.003, 0.224, -1],
        [0.122, 0.002, 0.013, 1],
      ]) {
        const ray = new Raycaster(
          new Vector3(hand * x, hand * y, z),
          new Vector3(0, 0, dz),
        );
        assert.ok(ray.intersectObject(m).length, g.name + " " + x);
      }
    }
  }
});

test("Office latch detail follows mobile and desktop hysteresis without shifting the spindle", () => {
  const group = new Group();
  const mesh = new InstancedMesh(lever, new MeshStandardMaterial(), 1);
  mesh.computeBoundingBox();
  const transforms = mesh.instanceMatrix.array.slice();
  group.add(mesh);
  const scene = { group };
  furnitureDetail(scene);
  const far = lever.userData.furnitureLod;
  for (const [z, mobile, expected] of [
    [18, false, far],
    [14, false, far],
    [12, false, lever],
    [12, true, far],
    [10, true, far],
    [8, true, lever],
  ]) {
    scene.details[0](new Vector3(0, 0, z), mobile);
    assert.equal(mesh.geometry, expected);
    assert.deepEqual(mesh.instanceMatrix.array, transforms);
  }
});
