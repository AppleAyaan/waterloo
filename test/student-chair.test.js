import assert from "node:assert/strict";
import test from "node:test";
import { Group, InstancedMesh, Vector3, MeshStandardMaterial } from "three";
import { furnitureDetail } from "../src/detail.js";
import { chairShell, chairSled } from "../src/student-chair.js";

const parts = [chairShell, chairSled];

test("SLC and Porter study chairs retain seat, back and sled dimensions at both distances", () => {
  for (const distant of [false, true]) {
    const [pan, frame] = parts.map((g) =>
      distant ? g.userData.furnitureLod : g,
    );
    for (const g of [pan, frame]) g.computeBoundingBox();
    assert.ok(Math.abs(pan.boundingBox.max.x - 0.248) < 0.001);
    assert.ok(Math.abs(pan.boundingBox.max.y - 0.838) < 0.005);
    assert.ok(Math.abs(frame.boundingBox.min.y - 0.015) < 0.004);
    assert.ok(
      (pan.index.count + frame.index.count) / 3 <= (distant ? 68 : 286),
    );
  }
});

test("Both study chair levels keep consistent facing around bends and rolled edges", () => {
  for (const g of parts.flatMap((part) => [part, part.userData.furnitureLod])) {
    const { position, normal } = g.attributes;
    const p = (i) => new Vector3().fromBufferAttribute(position, i);
    for (let i = 0; i < g.index.count; i += 3) {
      const [a, b, c] = g.index.array.subarray(i, i + 3);
      const n = p(b)
        .sub(p(a))
        .cross(p(c).sub(p(a)));
      assert.ok(n.lengthSq() > 1e-10);
      n.normalize();
      for (const j of [a, b, c])
        assert.ok(n.dot(new Vector3().fromBufferAttribute(normal, j)) > 0);
    }
  }
});

test("Small study rooms also switch to the reduced chair model and back", () => {
  const world = { group: new Group() };
  for (const g of parts) {
    const m = new InstancedMesh(g, new MeshStandardMaterial(), 4);
    m.computeBoundingBox();
    world.group.add(m);
  }
  furnitureDetail(world);
  for (const [z, mobile, distant] of [
    [13, true, true],
    [11, true, true],
    [8, true, false],
    [13, false, false],
    [16, false, true],
    [10, false, false],
  ]) {
    world.details[0](new Vector3(0, 0, z), mobile);
    for (const [index, m] of world.group.children.entries())
      assert.equal(
        m.geometry,
        distant ? parts[index].userData.furnitureLod : parts[index],
      );
  }
});

test("Chair shell cut faces close each seam on its outside", () => {
  for (const g of [chairShell, chairShell.userData.furnitureLod]) {
    const pos = g.attributes.position,
      idx = g.index.array;
    const edgeCount = new Map();
    const key = (i) =>
      new Vector3().fromBufferAttribute(pos, i).toArray().join(",");
    for (let i = 0; i < idx.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = key(idx[i + j]),
          b = key(idx[i + ((j + 1) % 3)]);
        const edge = [a, b].sort().join("/");
        edgeCount.set(edge, (edgeCount.get(edge) ?? 0) + (a < b ? 1 : -1));
      }
    }
    for (const [edge, count] of edgeCount) assert.equal(count, 0, edge);
  }
});
