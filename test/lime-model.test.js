import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { limeGrip, limeLayout } from "../src/lime-layout.js";
import { createLime } from "../src/lime-model.js";

const data = readFileSync(
  new URL("../public/art/lime-v1.glb", import.meta.url),
);
const loader = new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .setKTX2Loader({
    load: (_, done) => done(new T.Texture()),
  });
const previous = globalThis.self;
globalThis.self = globalThis;
let model;
try {
  model = await loader.parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    "",
  );
} finally {
  if (previous === undefined) delete globalThis.self;
  else globalThis.self = previous;
}
const bounds = (o) => new T.Box3().setFromObject(o, true);
const close = (v, t, epsilon = 0.0001) =>
  assert.ok(Math.abs(v - t) < epsilon, v + " vs " + t);
test("Lime · compact packed meshes, dimensions, face winding and wheel contacts", () => {
  assert.ok(data.byteLength < 125000);
  for (const scene of model.scenes) {
    const near = scene === model.scene;
    const faces = new Set();
    let draws = 0;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      draws++;
      const {
        index,
        attributes: { position, normal },
      } = o.geometry;
      const tri = new T.Triangle();
      const basis = new T.Matrix3().getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < index.count; i += 3) {
        const sum = new T.Vector3();
        const ids = [tri.a, tri.b, tri.c]
          .map((pt, j) => {
            const k = index.getX(i + j);
            sum.add(
              new T.Vector3()
                .fromBufferAttribute(normal, k)
                .applyNormalMatrix(basis),
            );
            pt.fromBufferAttribute(position, k).applyMatrix4(o.matrixWorld);
            return pt
              .toArray()
              .map((n) => Math.round(n * 1e5))
              .join(",");
          })
          .sort()
          .join("/");
        assert.ok(!faces.has(ids), "overlapping triangle in " + o.name);
        faces.add(ids);
        assert.ok(tri.getArea() > 1e-10, "zero area in " + o.name);
        assert.ok(
          tri.getNormal(new T.Vector3()).dot(sum) > 0,
          "inverted normals in " + o.name,
        );
      }
    });
    assert.ok(faces.size <= (near ? 6600 : 1000));
    assert.ok(draws <= (near ? 8 : 1));
  }
  const size = bounds(model.scene).getSize(new T.Vector3());
  close(size.x, 0.59, 0.006);
  close(size.y, 1.15, 0.006);
  close(size.z, 1.32, 0.01);
  for (const wheel of ["ForkWheel", "MotorWheel"])
    close(bounds(model.scene.getObjectByName(wheel)).min.y, 0);
});
test("Lime · grips follow fork, tyres roll per radius, stand stows and brake lamps are independent", () => {
  const rider = createLime(model);
  const parked = createLime(model, { parked: true });
  const part = (n) => rider.root.getObjectByName(n);
  const other = (n) => parked.root.getObjectByName(n);
  assert.equal(part("Chassis").geometry, other("Chassis").geometry);
  assert.notEqual(part("RearLight").material, other("RearLight").material);
  close(bounds(other("Stand")).min.y, 0);
  for (const steer of [-1, -0.24, 0, 0.24, 1]) {
    rider.update({ steer, travel: -2.72, ride: 1, brake: 1 });
    rider.root.updateMatrixWorld(true);
    close(part("RollFront").rotation.x, -2.72 / 0.1524);
    close(part("RollRear").rotation.x, -2.72 / 0.127);
    close(part("BrakeL").rotation.y, -part("BrakeR").rotation.y);
    assert.ok(
      part("RearLight").material.emissiveIntensity >
        other("RearLight").material.emissiveIntensity,
    );
    assert.ok(bounds(part("Stand")).min.y > 0.04);
    for (const side of [-1, 1]) {
      const hand = limeGrip(side, steer, new T.Vector3());
      const at = part("Steerer")
        .worldToLocal(hand)
        .add(new T.Vector3(...limeLayout.frontAxle));
      close(at.x, limeLayout.grip[0] * side);
      close(at.y, limeLayout.grip[1]);
      close(at.z, limeLayout.grip[2]);
    }
  }
  const [near, far] = parked.root.children;
  parked.detail(12, true);
  assert.ok(!near.visible && far.visible);
  parked.detail(10, true);
  assert.ok(!near.visible && far.visible);
  parked.detail(8, true);
  assert.ok(near.visible && !far.visible);
  parked.detail(60, true);
  assert.ok(!near.visible && !far.visible);
  rider.dispose();
  parked.dispose();
});
