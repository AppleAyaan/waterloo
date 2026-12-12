import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { distanceBatches } from "../src/detail.js";

const all = { intersectsSphere: () => true };

function parkingLot() {
  const batch = new T.Group(),
    world = {};
  batch.userData.range = 135;
  const materials = ["body", "brakes"];
  for (const [i, name] of materials.entries()) {
    const geometry =
      i === 0
        ? new T.BoxGeometry(1.9, 1.5, 4.7)
        : new T.BoxGeometry(0.4, 0.08, 0.04).translate(0.6, 0.8, -2.32);
    const material = new T.MeshBasicMaterial();
    const mesh = new T.InstancedMesh(geometry, material, 3);
    mesh.userData.parkedLOD = geometry.clone();
    mesh.name = name;
    mesh.castShadow = true;
    for (const [j, z] of [0, -2, -27].entries()) {
      mesh.setMatrixAt(j, new T.Matrix4().makeTranslation(j * 3, 0, z));
      mesh.setColorAt(j, new T.Color(j / 4, 0, 0));
    }
    batch.add(mesh);
  }
  distanceBatches(world, batch, "car");
  return {
    batch,
    view: (z, mobile = false) =>
      world.details[0](new T.Vector3(0, 0.7, z), mobile),
  };
}

function cars(mesh) {
  if (!mesh.visible || !mesh.intersectsFrustum(all)) return [];
  const m = new T.Matrix4(),
    color = new T.Color();
  return Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, m);
    const id = m.elements[12] / 3;
    if (mesh.instanceColor) {
      mesh.getColorAt(i, color);
      assert.equal(color.r, id / 4);
    }
    return id;
  });
}

test("the glazing, lamps and shell change LOD at the same distance with hysteresis", async () => {
  const { batch, view } = parkingLot();
  const [body, lamps, farBody, farLamps] = batch.children;
  for (const [z, near] of [
    [19, [0, 1]],
    [20.5, [0]],
    [23, []],
    [20.5, []],
    [18, [0]],
  ]) {
    view(z);
    assert.deepEqual(cars(body), near);
    assert.deepEqual(cars(lamps), near);
    const far = [0, 1, 2].filter((i) => !near.includes(i));
    assert.deepEqual(cars(farBody), far);
    assert.deepEqual(cars(farLamps), far);
  }
});

test("an occupied bay disappears from the camera and late shadow batch and can be restored", async () => {
  const { batch, view } = parkingLot();
  const park = batch.userData.setParked;
  park(0, false);
  view(4);
  const [body, lamps, farBody, farLamps] = batch.children;
  assert.deepEqual(cars(body), [1]);
  assert.deepEqual(cars(lamps), [1]);
  await new Promise(setImmediate);
  const shadow = batch.children.find((o) => o.layers.mask === 2);
  assert.ok(shadow);
  view(4);
  assert.deepEqual(cars(shadow), [1, 2]);
  park(2, false);
  assert.deepEqual(cars(farBody), []);
  assert.deepEqual(cars(farLamps), []);
  assert.deepEqual(cars(shadow), [1]);
  view(-24, true);
  assert.deepEqual(cars(farBody), [1]);
  assert.deepEqual(cars(body), []);
  park(0, true);
  park(2, true);
  view(4);
  assert.deepEqual(cars(body), [0, 1]);
  assert.deepEqual(cars(farLamps), [2]);
  assert.deepEqual(cars(shadow), [0, 1, 2]);
});

test("Parking across campus updates an unchanged instance slot and its late shadow", async () => {
  const { batch, view } = parkingLot();
  const [body, lamps] = batch.children;
  const park = batch.userData.setParked;
  const placement = new T.Matrix4().makeTranslation(111, 0, 400);
  const actual = new T.Matrix4();
  view(0);
  assert.deepEqual(cars(body), [0, 1]);
  park(0, false);
  park(0, true, placement);
  await new Promise(setImmediate);
  // Check a frame in which this car is the only one at its new position.
  for (const mesh of batch.children) {
    if (mesh.layers.mask !== 2 && mesh !== body && mesh !== lamps) continue;
    view(400);
    // Move within the same active slot to invalidate its old transform.
    const target = new T.Matrix4().makeTranslation(1, 0, 404);
    park(0, true, target);
    view(404);
    assert.equal(batch.visible, true);
    assert.equal(mesh.visible, true);
    assert.equal(mesh.intersectsFrustum(all), true);
    assert.equal(mesh.count, 1);
    mesh.getMatrixAt(0, actual);
    assert.deepEqual(actual.elements, target.elements);
    park(0, true, placement);
  }
});
