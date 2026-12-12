import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BoxGeometry,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Matrix4,
  Vector3,
  Group,
} from "three";
import { distanceBatches } from "../src/detail.js";

function grove() {
  const source = new InstancedMesh(
    new BoxGeometry(),
    new MeshBasicMaterial({ alphaTest: 0.4 }),
    3,
  );
  for (const [i, x] of [-8, 8, 11].entries()) {
    source.setMatrixAt(i, new Matrix4().makeTranslation(x, 0, 0));
    source.setColorAt(i, new Color(i * 0.25, 0.65, 0.32));
  }
  source.castShadow = true;
  source.userData.tree = true;
  const world = {},
    root = new Group();
  root.add(source);
  distanceBatches(world, root, "tree");
  const refresh = (x) => world.details[0](new Vector3(x, 0, 0), false);
  refresh(0);
  return { source, root, refresh, light: source.children[0] };
}
const west = { intersectsSphere: ({ center }) => center.x < 0 };
const east = { intersectsSphere: ({ center }) => center.x > 0 };
const position = (o, i) => {
  const m = new Matrix4();
  o.getMatrixAt(i, m);
  return m.elements[12];
};
test("A tree behind the camera still casts its own cutout foliage", () => {
  const { source, light } = grove();
  assert.equal(light.material, source.material);
  assert.equal(light.geometry, source.geometry);
  assert.ok(source.intersectsFrustum(east));
  assert.ok(light.intersectsFrustum(west));
  assert.equal(source.count, 2);
  assert.equal(light.count, 1);
  assert.equal(position(source, 0), 8);
  assert.equal(position(light, 0), -8);
  const version = source.instanceMatrix.version;
  assert.ok(source.intersectsFrustum(east));
  assert.equal(source.instanceMatrix.version, version);
  assert.ok(source.intersectsFrustum(west));
  assert.equal(position(source, 0), -8);
  assert.equal(position(light, 0), -8);
  const c = new Color();
  source.getColorAt(0, c);
  assert.equal(c.r, 0);
  assert.equal(source.userData.bakeMatrices[28], 8);
});
test("Frustum changes and range changes keep their choices independent", () => {
  const { source, refresh, light, root } = grove();
  refresh(150);
  assert.equal(light.visible, false);
  assert.equal(source.intersectsFrustum(west), false);
  assert.ok(source.intersectsFrustum(east));
  refresh(200);
  assert.equal(root.visible, false);
  refresh(0);
  assert.equal(root.visible, true);
  assert.equal(light.visible, true);
  assert.ok(source.intersectsFrustum(west));
  assert.equal(position(source, 0), -8);
});
