import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { createCar } from "../src/car-model.js";
import { maxSteer, steeringRotation } from "../src/car-layout.js";

// Decode every packed vertex and index. Texture transcodes are device-specific,
// but the layout and material bindings are independent of the graphics context.
async function readModel(name) {
  const bytes = readFileSync(
    new URL("../public/art/" + name + "-v1.glb", import.meta.url),
  );
  const loader = new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .setKTX2Loader({
      load: (_, done) => done(new T.Texture()),
    });
  const previous = globalThis.self;
  globalThis.self = globalThis;
  try {
    return await loader.parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      "",
    );
  } finally {
    if (previous === undefined) delete globalThis.self;
    else globalThis.self = previous;
  }
}

function inspect(scene) {
  const seen = new Set();
  const materials = new Set();
  const vertices = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  const edge = new T.Vector3(),
    average = new T.Vector3(),
    normal = new T.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const {
      index,
      attributes: { position, normal: source },
    } = o.geometry;
    materials.add(o.material.name);
    const basis = new T.Matrix3().getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < index.count; i += 3) {
      average.set(0, 0, 0);
      for (let j = 0; j < 3; j++) {
        const k = index.getX(i + j);
        vertices[j]
          .fromBufferAttribute(position, k)
          .applyMatrix4(o.matrixWorld);
        average.add(
          normal.fromBufferAttribute(source, k).applyNormalMatrix(basis),
        );
      }
      const [a, b, c] = vertices;
      const face = vertices
        .map((v) =>
          [v.x, v.y, v.z].map((x) => Math.round(x * 100000)).join(","),
        )
        .sort()
        .join("/");
      assert.ok(!seen.has(face), "overlaid triangle on " + o.name);
      seen.add(face);
      edge.subVectors(b, a).cross(normal.subVectors(c, a));
      assert.ok(edge.lengthSq() > 1e-18, "zero area on " + o.name);
      assert.ok(
        edge.dot(average) >= -1e-11,
        "winding against normals on " + o.name,
      );
    }
  });
  return { faces: seen.size, materials };
}

for (const [name, length, nearLimit, farLimit] of [
  ["family-sedan", 4.46292, 19000, 4200],
  ["suv", 4.59816, 10300, 3000],
]) {
  const model = await readModel(name);
  test(
    name +
      " · both fitted shells have clean packed geometry and matching finishes",
    () => {
      const full = inspect(model.scene);
      const distance = inspect(model.scenes[1]);
      assert.equal(model.scenes[1].name, "distance");
      assert.deepEqual(full.materials, distance.materials);
      assert.ok(full.materials.size <= 10);
      assert.ok(full.faces <= nearLimit && distance.faces <= farLimit);
    },
  );
  test(name + " · turn, roll, incline, lamp state and LOD use one pose", () => {
    const car = createCar(model, { length, paint: 0x752f21 });
    const other = createCar(model, { length, paint: 0xffddff });
    const [near, far] = car.root.children;
    const axle = (code, source = near) =>
      source.getObjectByName("axle_" + code).rotation;
    const piece = (source, mat) => {
      let match;
      source.traverse((o) => {
        if (o.material?.name === mat) match = o;
      });
      return match;
    };
    const position = { x: 13, y: 1, z: -31, angle: 0.27 };
    car.update({ ...position, travel: car.radius });
    for (const code of ["FL", "FR", "RL", "RR"])
      assert.ok(Math.abs(axle(code).x - 1) < 1e-7);
    car.update({ ...position, travel: 0 });
    assert.ok(Math.abs(axle("FL").x) < 1e-7);
    const slope = new T.Matrix4().makeRotationZ(0.07);
    car.update({
      ...position,
      travel: car.radius,
      slope,
      steer: maxSteer,
      brake: true,
      reverse: true,
    });
    assert.ok(axle("FL").y > maxSteer && axle("FR").y < maxSteer);
    assert.ok(axle("RL").x < axle("RR").x);
    assert.equal(axle("RL").y, 0);
    assert.equal(car.steering, steeringRotation(maxSteer));
    assert.ok(
      new T.Vector3(0, 1, 0)
        .applyQuaternion(car.root.quaternion)
        .distanceTo(new T.Vector3(0, 1, 0).applyMatrix4(slope)) < 1e-7,
    );
    assert.ok(piece(near, "light_rear").material.emissiveIntensity > 1);
    assert.ok(piece(near, "reverse").material.emissiveIntensity > 1);
    assert.equal(piece(other.root, "reverse").material.emissiveIntensity, 0);
    assert.equal(
      piece(other.root.children[0], "paint_body").geometry,
      piece(near, "paint_body").geometry,
    );
    assert.notEqual(
      piece(other.root.children[0], "paint_body").material,
      piece(near, "paint_body").material,
    );
    car.detail(35);
    assert.ok(!near.visible && far.visible);
    assert.equal(axle("FL", far).x, axle("FL").x);
    assert.equal(axle("FL", far).y, axle("FL").y);
    assert.equal(
      piece(far, "light_rear").material.emissiveIntensity,
      piece(near, "light_rear").material.emissiveIntensity,
    );
    car.detail(5, true);
    assert.ok(near.visible && !far.visible);
    car.dispose();
    other.dispose();
  });
}
