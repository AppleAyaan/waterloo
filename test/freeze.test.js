import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, Mesh, Object3D, Vector3 } from "three";
import { freeze, isFrozen } from "../src/freeze.js";

function scene() {
  const root = new Group(),
    house = new Group(),
    door = new Mesh();
  house.position.set(10, 0, 5);
  door.position.set(1, 0, 0);
  house.add(door);
  root.add(house);
  root.updateMatrixWorld();
  return { root, house, door };
}
const world = (o) => new Vector3().setFromMatrixPosition(o.matrixWorld);

test("Still objects stop rebuilding their matrices", () => {
  const { root, house, door } = scene();
  assert.equal(freeze(root).count, 3);
  assert.equal(house.matrixAutoUpdate, false);
  house.position.x = 10;
  door.rotation.y = 0;
  assert.ok(isFrozen(house) && isFrozen(door));
  root.updateMatrixWorld();
  assert.deepEqual(world(door).toArray(), [11, 0, 5]);
});

test("Any real move takes effect on the next update", () => {
  const { root, house, door } = scene();
  freeze(root);
  const kept = door.position;
  kept.x = 3;
  root.updateMatrixWorld();
  assert.deepEqual(world(door).toArray(), [13, 0, 5]);
  house.position.set(0, 2, 0);
  root.updateMatrixWorld();
  assert.deepEqual(world(door).toArray(), [3, 2, 0]);
  const gate = new Mesh();
  root.add(gate);
  freeze(root);
  gate.rotation.y = Math.PI / 2;
  gate.scale.set(2, 2, 2);
  root.updateMatrixWorld();
  assert.ok(Math.abs(gate.matrixWorld.elements[8] - 2) < 1e-9);
  assert.equal(isFrozen(gate), false);
});

test("Turning with lookAt or a quaternion is seen", () => {
  const { root, door } = scene();
  freeze(root);
  door.lookAt(0, 0, -100);
  assert.equal(isFrozen(door), false);
  const { root: other, house } = scene();
  freeze(other);
  house.quaternion.set(0, 1, 0, 0);
  assert.equal(isFrozen(house), false);
});

test("Moving a frozen object to a new parent updates it", () => {
  const { root, door } = scene();
  freeze(root);
  const shelf = new Group();
  shelf.position.set(0, 4, 0);
  root.add(shelf);
  shelf.add(door);
  root.updateMatrixWorld();
  assert.deepEqual(world(door).toArray(), [1, 4, 0]);
});

test("A clone of a frozen object can move", () => {
  const { root, door } = scene();
  freeze(root);
  const copy = door.clone();
  assert.equal(copy.matrixAutoUpdate, true);
  copy.position.set(5, 0, 0);
  const holder = new Object3D();
  holder.add(copy);
  holder.updateMatrixWorld();
  assert.deepEqual(world(copy).toArray(), [5, 0, 0]);
});
