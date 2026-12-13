import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Matrix4, Mesh, Raycaster, Texture, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { boardingBands, boardingCentre, deck } from "../src/island.js";
import { stationDatum } from "../src/east-grade.js";
import {
  ionModel,
  ionLengths,
  ionSeats,
  ionCenters,
  ionFloor,
  ionDoors,
  clampIon,
} from "../src/ion-model.js";

async function vehicle() {
  const data = await readFile(
    new URL("../public/art/ION-504.glb", import.meta.url),
  );
  const prior = Object.getOwnPropertyDescriptor(globalThis, "self");
  try {
    globalThis.self = globalThis;
    const loader = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader({ load: (_, complete) => complete(new Texture()) });
    const { scene } = await loader.parseAsync(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
      "",
    );
    return ionModel(scene);
  } finally {
    if (prior) Object.defineProperty(globalThis, "self", prior);
    else delete globalThis.self;
  }
}
const { group, cars, update } = await vehicle();
const part = (name) => group.getObjectByName("ION · " + name);
const straight = [15.4, 7.75, 2.5, -2.5, -7.75, -15.4].map(
  (z) => new Vector3(0, 0, z),
);
function pose(...args) {
  update(...args);
  group.updateMatrixWorld(true);
  const meshes = [];
  group.traverseVisible((o) => {
    if (o.isSkinnedMesh) {
      // Sample the actual transformed gangway once per pose. This keeps
      // subsequent sightline checks independent of bone update order.
      o.skeleton.update();
      const g = o.geometry.clone();
      const p = g.attributes.position,
        v = new Vector3();
      for (let i = 0; i < p.count; i++) {
        o.getVertexPosition(i, v);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeBoundingSphere();
      const lining = new Mesh(g, o.material);
      lining.name = o.name;
      meshes.push(lining);
    } else if (o.isMesh) meshes.push(o);
  });
  return (x, y, z, dx = 0, dy = -1, dz = 0, d = 2.4) =>
    new Raycaster(
      new Vector3(x, y, z),
      new Vector3(dx, dy, dz),
      0,
      d,
    ).intersectObjects(meshes, false)[0];
}
function close(v, target, tol = 0.0005) {
  assert.ok(
    Math.abs(v - target) < tol,
    "expected " + target + " ± " + tol + ", got " + v,
  );
}
test("ION door axes coincide with the four bands of the Waterloo station", () => {
  close(
    ionLengths.reduce((s, n) => s + n, 0),
    30.8,
  );
  close(deck - stationDatum, ionFloor);
  const ray = pose(straight);
  for (const [i, door] of ionDoors.entries()) {
    const [a, b] = boardingBands[3 - i];
    close(door.center + boardingCentre, (a + b) / 2, 0.05);
    close(ionCenters[door.car] + door.z, door.center);
    close(door.width, i === 0 || i === 3 ? 0.94 : 1.47);
    for (const side of [1, -1])
      close(ray(side * 1.412, 1.2, door.center)?.point.y, ionFloor);
  }
  for (const z of [-10.172, 0, 10.172]) {
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        close(ray(s * 0.717, 0, z + t * 0.911, 0, 1, 0)?.point.y, 0.154);
  }
  close(ray(0, 6, 1.107)?.point.y, 5.699);
});
test("Both sides have sliding leaves and glazing with a clear crossing only on the requested side", () => {
  const sealed = pose(straight);
  for (const { center, width } of ionDoors)
    for (const side of [1, -1]) {
      for (const y of [0.56, 0.976, 1.221, 1.683, 2.165]) {
        const q = sealed(0, y, center + 0.133, side, 0, 0);
        assert.ok(q?.object.name.match(/(Single|Leaf|DoorButton)/));
        close(q.distance, 1.287, 0.06);
      }
      close(
        clampIon(1.9 * side, center)[0],
        side * (width === 0.94 ? 0.94 : 0.947),
      );
    }
  for (const side of [1, -1]) {
    const plus = Number(side > 0),
      minus = 1 - plus;
    const open = pose(straight, plus, minus);
    for (const { center, width } of ionDoors) {
      for (const u of [-0.499, 0, 0.499])
        for (const y of [0.53, 1.29, 2.165]) {
          const q = open(0, y, center + u * width, side, 0, 0);
          assert.equal(
            q?.object.name,
            undefined,
            "blocked at " + [center, u, y],
          );
        }
      assert.ok(open(0, 1.862, center + 0.133, -side, 0, 0));
      close(clampIon(1.9 * side, center, plus, minus)[0], side * 1.71);
      assert.ok(Math.abs(clampIon(-1.9 * side, center, plus, minus)[0]) < 1);
    }
  }
});
test("All 56 fixed seats have a cushion, clear standing return and unobstructed aisle", () => {
  const ray = pose(straight);
  assert.equal(ionSeats.length, 56);
  assert.deepEqual(
    cars.map((_, i) => ionSeats.filter((s) => s.car === i).length),
    [14, 6, 16, 6, 14],
  );
  for (const {
    x,
    y,
    z,
    car,
    approach: [u, v],
  } of ionSeats) {
    const center = ionCenters[car];
    const seat = ray(x, y + 0.09, z + center);
    assert.match(seat.object.name, /Twin|Solo|Triple/);
    close(seat.point.y, y);
    close(ray(u, 2.24, v + center)?.point.y, ionFloor, 0.007);
    assert.deepEqual(clampIon(u, v + center), [u, v + center]);
  }
  for (let i = -77; i <= 77; i++)
    for (const x of [-0.118, 0.118])
      close(ray(x, 2.24, i * 0.167)?.point.y, ionFloor, 0.007);
  for (const z of [0.73, 6.334, 9.68, -0.73, -6.334, -9.68])
    for (const side of [-1, 1]) {
      const view = ray(side * 0.798, 1.902, z, side, 0, 0);
      assert.ok(view?.object.material.transparent);
      close(view.point.x, side * 1.31);
      assert.equal(
        ray(side * 1.312, 1.902, z, side, 0, 0)?.object.name,
        undefined,
      );
    }
});
test("The gangway lining, floors and end lights follow a rising curve", () => {
  const joints = [new Vector3(24, 1.3, -54)];
  for (const [i, length] of ionLengths.entries()) {
    const yaw = 0.27 + (i - 2) * 0.173;
    const pitch = 0.014 * (i - 1);
    const dir = new Vector3(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    );
    joints.push(joints[i].clone().addScaledVector(dir, -length));
  }
  for (const direction of [1, -1]) {
    const ray = pose(joints, 0, 0, direction);
    assert.equal(part("Fairway").visible, direction === 1);
    assert.equal(part("Conestoga").visible, direction === -1);
    for (const [name, i] of [
      ["Head", direction > 0 ? 0 : 5],
      ["Tail", direction > 0 ? 5 : 0],
    ]) {
      const m = new Matrix4();
      part(name).getMatrixAt(0, m);
      const c = new Vector3()
        .fromBufferAttribute(part(name).geometry.attributes.position, 0)
        .applyMatrix4(m);
      assert.ok(c.distanceTo(joints[i]) < 4);
    }
    for (let i = 1; i <= 4; i++) {
      const forward = joints[i - 1]
        .clone()
        .sub(joints[i + 1])
        .normalize();
      const right = new Vector3(forward.z, 0, -forward.x).normalize();
      for (const x of [-0.14, 0.14])
        for (let k = -9; k <= 9; k++) {
          const p = joints[i]
            .clone()
            .addScaledVector(forward, k * 0.05)
            .addScaledVector(right, x);
          close(ray(p.x, p.y + 2.21, p.z)?.point.y, p.y + ionFloor, 0.024);
          const wall = ray(p.x, p.y + 1.791, p.z, right.x, 0, right.z);
          assert.ok(wall?.distance > 0.478 && wall.distance < 1.09);
        }
    }
  }
});
