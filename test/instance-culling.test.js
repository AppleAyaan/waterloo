import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BoxGeometry,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Matrix4,
  Vector3,
  PerspectiveCamera,
  Frustum,
} from "three";
import { cullInstances } from "../src/instance-culling.js";

function layout(casts = true) {
  const source = new InstancedMesh(
    new BoxGeometry(),
    new MeshBasicMaterial(),
    4,
  );
  for (const [i, x] of [-14, 14, -15, 15].entries()) {
    source.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, 0));
    source.setColorAt(i, new Color(i / 4, 0.2, 0.7));
  }
  source.castShadow = casts;
  const [eye, sun] = cullInstances(source);
  source.position.set(120, 0, 20);
  source.rotation.y = 0.2;
  source.updateMatrixWorld(true);
  function view(x) {
    const camera = new PerspectiveCamera(56, 1, 0.15, 150);
    const p = new Vector3(x, 0, 0).applyMatrix4(source.matrixWorld);
    camera.position.copy(p).add(new Vector3(0, 0, 6));
    camera.updateMatrixWorld(true);
    return new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
  }
  return { source, eye, sun, view };
}
function xs(mesh) {
  const m = new Matrix4();
  return Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, m);
    return m.elements[12];
  });
}
test("Furnishings remain available to the light behind the player without changing the source layout", () => {
  const { source, eye, sun, view } = layout();
  assert.equal(sun.instanceMatrix.count, 0);
  assert.equal(eye.instanceMatrix.count, 0);
  assert.ok(eye.intersectsFrustum(view(-14)));
  assert.ok(sun.intersectsFrustum(view(14)));
  assert.deepEqual(xs(eye), [-14, -15]);
  assert.deepEqual(xs(sun), [14, 15]);
  assert.deepEqual(xs(source), [-14, 14, -15, 15]);
  const c = new Color();
  eye.getColorAt(1, c);
  assert.equal(c.r, 0.5);
  assert.equal(sun.instanceColor, null);
  const version = eye.instanceMatrix.version;
  assert.ok(eye.intersectsFrustum(view(-14)));
  assert.equal(eye.instanceMatrix.version, version);
  assert.equal(eye.intersectsFrustum(view(0)), false);
  assert.ok(eye.intersectsFrustum(view(14)));
  assert.deepEqual(xs(eye), [14, 15]);
  eye.getColorAt(0, c);
  assert.equal(c.r, 0.25);
});
test("Batch bounds follow moved parents, including geometry switches", () => {
  const { source, eye, sun, view } = layout(false);
  const old = view(14);
  assert.equal(sun, null);
  assert.ok(eye.intersectsFrustum(old));
  source.position.z += 100;
  source.updateMatrixWorld(true);
  source.geometry = new BoxGeometry(0.75, 0.75, 0.75);
  assert.equal(eye.intersectsFrustum(old), false);
  assert.ok(eye.intersectsFrustum(view(-14)));
  assert.equal(eye.geometry, source.geometry);
  assert.deepEqual(xs(eye), [-14, -15]);
});
