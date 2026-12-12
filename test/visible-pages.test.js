import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BufferGeometry,
  Mesh,
  Uint32BufferAttribute,
  Float32BufferAttribute,
  Vector3,
  Frustum,
  Matrix4,
  PerspectiveCamera,
} from "three";
import { fixedBounds } from "../src/static-bounds.js";
import { visiblePages } from "../src/visible-pages.js";

function scene(layer = 2, wide = false) {
  const g = new BufferGeometry(),
    p = [],
    ids = [];
  // Deliberately place the last (short) run on the left after several
  // off-camera runs to check both face order and non-multiple lengths.
  for (let t = 0; t < 515; t++) {
    const x = t < 128 || t >= 512 ? -12 : 12;
    const start = p.length / 3;
    p.push(x, 0, 0, x + 0.2, 0, 0, x, 0.2, 0);
    ids.push(start, start + 1, start + 2);
  }
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  if (wide) g.setIndex(new Uint32BufferAttribute(ids, 1));
  else g.setIndex(ids);
  const mesh = new Mesh(g);
  mesh.position.set(114, 6, -110);
  mesh.rotation.y = 0.37;
  mesh.scale.setScalar(1.7);
  mesh.layers.set(layer);
  mesh.updateMatrixWorld(true);
  fixedBounds(mesh);
  visiblePages(mesh);
  const camera = new PerspectiveCamera(43, 1, 0.12, 420);
  function view(x, d = 5) {
    const point = new Vector3(x, 0, 0).applyMatrix4(mesh.matrixWorld);
    camera.position.copy(point).add(new Vector3(0, 0, d));
    camera.updateMatrixWorld(true);
    return new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
  }
  function draw(x, d) {
    if (!mesh.intersectsFrustum(view(x, d))) return [];
    if (layer === 1) mesh.onBeforeShadow();
    else mesh.onBeforeRender();
    const out = Array.from(g.index.array.subarray(0, g.drawRange.count));
    if (layer === 1) mesh.onAfterShadow();
    else mesh.onAfterRender();
    assert.equal(g.drawRange.count, Infinity);
    return out;
  }
  return { g, mesh, draw, ids };
}
for (const layer of [1, 2])
  test(
    (layer === 1 ? "Light" : "Camera") +
      " culls off-screen runs and preserves the canonical mesh across turns",
    () => {
      const { g, mesh, draw, ids } = scene(layer, layer === 1);
      const original = g.index.array;
      const left = ids.slice(0, 128 * 3).concat(ids.slice(512 * 3));
      assert.deepEqual(draw(-12), left);
      const version = g.index.version;
      assert.deepEqual(draw(-12), left);
      assert.equal(g.index.version, version);
      assert.equal(g.index.array, original);
      assert.deepEqual(draw(0), []);
      assert.deepEqual(draw(12), ids.slice(128 * 3, 512 * 3));
      assert.ok(g.index.version > version);
      assert.deepEqual(draw(0, 100), ids);
      assert.deepEqual(draw(-12), left);
      assert.deepEqual(Array.from(g.index.array), ids);
      assert.equal(g.index.array, original);
      mesh.frustumCulled = false;
      assert.deepEqual(draw(-12), ids);
      mesh.frustumCulled = true;
      assert.deepEqual(draw(-12), left);
    },
  );
test("Shared shadow and colour passes keep their original topology", () => {
  const { draw, ids } = scene(0);
  assert.deepEqual(draw(12), ids);
});

test("Guarded index updates keep every on-screen face through an orbit, aperture change and reversal", () => {
  // Mimic the GPU updates over a sequence of overlapping but unequal
  // views. Compare to all the original positions at each independent view.
  const vertices = [],
    ids = [];
  for (let page = 0; page < 125; page++) {
    const angle = (page * Math.PI) / 62.5;
    for (let i = 0; i < (page === 124 ? 9 : 32); i++) {
      const p = vertices.length / 3;
      const x = 9 * Math.sin(angle),
        z = 12 * Math.cos(angle),
        y = i * 0.02 - 0.31;
      vertices.push(x, y, z, x + 0.01, y, z, x, y + 0.01, z);
      ids.push(p, p + 1, p + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  g.setIndex(ids);
  const o = new Mesh(g);
  o.position.set(110, 2, -125);
  o.layers.set(2);
  o.updateMatrixWorld();
  fixedBounds(o);
  visiblePages(o);
  const cam = new PerspectiveCamera(54, 1.8, 0.16, 420);
  const frustum = new Frustum();
  const point = new Vector3();
  const gpu = g.index.array.slice();
  let partial = false;
  const seen = new Uint8Array(g.attributes.position.count);
  for (let i = 0; i < 170; i++) {
    const a = i < 110 ? (i * Math.PI) / 55 : (110 - i) * 0.041;
    cam.fov = 45 + 10 * Math.cos(i / 4);
    cam.aspect = i < 130 ? 1.75 : 0.7;
    cam.position
      .copy(o.position)
      .add(new Vector3(Math.cos(i / 9), 0, Math.sin(i / 7)));
    cam.rotation.y = a;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        cam.projectionMatrix,
        cam.matrixWorldInverse,
      ),
    );
    assert.ok(o.intersectsFrustum(frustum));
    o.onBeforeRender();
    for (const { start, count } of g.index.updateRanges) {
      if (start > 0) partial = true;
      gpu.set(g.index.array.subarray(start, start + count), start);
    }
    g.index.clearUpdateRanges();
    assert.deepEqual(
      gpu.subarray(0, g.drawRange.count),
      g.index.array.subarray(0, g.drawRange.count),
    );
    seen.fill(0);
    for (const index of gpu.subarray(0, g.drawRange.count)) seen[index] = 1;
    for (let j = 0; j < seen.length; j++) {
      if (
        !seen[j] &&
        frustum.containsPoint(
          point
            .fromBufferAttribute(g.attributes.position, j)
            .applyMatrix4(o.matrixWorld),
        )
      )
        assert.fail("Omitted vertex " + j + " on pass " + i);
    }
    o.onAfterRender();
  }
  assert.ok(partial, "Exercise the suffix upload path");
});
