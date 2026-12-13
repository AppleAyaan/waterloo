import test from "node:test";
import assert from "node:assert/strict";
import { Mesh, MeshBasicMaterial, DoubleSide, Vector3, Raycaster } from "three";
import { paperStack } from "../src/paper-cups.js";

test("Cup nests show only one paper wall at every height, including between the old rims", () => {
  for (const count of [8, 15, 21]) {
    const g = paperStack(count);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    assert.equal(min.y, 0);
    assert.ok(max.x - min.x < 0.098 && max.z - min.z < 0.098);
    const mesh = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide }));
    const cast = new Raycaster(),
      hit = [],
      normal = new Vector3();
    for (let i = 0; i < 137; i++) {
      const h = (max.y * (i + 0.378)) / 137;
      if (h > max.y - 0.005) continue;
      const a = 0.231 + i * 1.139;
      cast.set(new Vector3(0, h, 0), new Vector3(Math.sin(a), 0, Math.cos(a)));
      hit.length = 0;
      cast.intersectObject(mesh, false, hit);
      assert.equal(hit.length, 1);
      assert.ok(hit[0].face.normal.dot(cast.ray.direction) > 0.41);
    }
    const top = new Raycaster(
      new Vector3(0.008, 0.5, 0.009),
      new Vector3(0, -1, 0),
    ).intersectObject(mesh);
    assert.equal(top.length, 1);
    assert.ok(top[0].face.normal.y > 0.99);
    for (let j = 0; j < g.attributes.normal.count; j++)
      assert.ok(
        Math.abs(
          normal.fromBufferAttribute(g.attributes.normal, j).length() - 1,
        ) < 0.001,
      );
    assert.ok(g.index.count / 3 <= 330);
  }
});
