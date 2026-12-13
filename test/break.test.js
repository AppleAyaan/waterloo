import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { Box3, Raycaster, ShaderLib, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { breakDetail, breakSplashes } from "../src/break.js";

const clock = { value: 0 };
const detail = breakDetail(88.47, -2.24, -49.52, clock);
const data = await readFile(
  new URL("../public/art/Break.glb", import.meta.url),
);
const model = await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    "",
  );
const egg = detail.install(model.scene);
egg.updateMatrixWorld(true);
const parts = {};
egg.traverse((o) => {
  if (o.isMesh) parts[o.material.name] = o;
});
const solids = [
  parts["Laminated fibreglass"],
  parts["Exposed fibres"],
  parts["Water-worn concrete"],
];
const spill = parts["Break spillway"];
const front = new Vector3(-0.3496, 0, 0.9369).normalize();
const axis = new Vector3(front.z, 0, -front.x);
function point(x, y, z) {
  return egg.position
    .clone()
    .addScaledVector(front, z)
    .addScaledVector(axis, x)
    .add(new Vector3(0, y, 0));
}

test("Break sits on a partially submerged foot with separate sloping cuts", () => {
  const box = new Box3()
    .setFromObject(egg, true)
    .translate(egg.position.clone().negate());
  assert.ok(box.min.y < 0 && box.min.y > -0.08);
  assert.ok(Math.abs(box.max.y - 1.96) < 0.01);
  const level = (x, z) => {
    const ray = new Raycaster(point(x, 3, z), new Vector3(0, -1, 0));
    return 3 - ray.intersectObjects(solids, false)[0].distance;
  };
  for (const z of [-0.49, -0.19, 0.49]) {
    const drop = level(-0.15, z) - level(-0.31, z);
    assert.ok(drop > 0.16 && drop < 0.25);
  }
  assert.ok(level(0.15, -0.49) - level(0.15, 0.49) > 0.17);
  assert.ok(level(-0.46, -0.49) - level(-0.46, 0.49) > 0.18);
});

test("A real channel runs down the face between two alternating projections", () => {
  const depth = (x, y) => {
    const ray = new Raycaster(point(x, y, 2), front.clone().negate());
    return ray.intersectObjects(solids, false)[0].distance;
  };
  assert.ok(depth(0, 1.2) - depth(0.13, 1.2) > 0.1);
  assert.ok(depth(0, 1.2) - depth(0, 1.265) > 0.065);
  assert.ok(depth(0, 0.82) - depth(0.13, 0.82) > 0.05);
});

test("The airborne stream passes the plinth and reaches the registered splash", () => {
  const [x, z] = breakSplashes[0];
  const origin = egg.position.clone().add(new Vector3(x, 0, z));
  const at = new Raycaster(
    origin.clone().addScaledVector(front, 0.04),
    front.clone().negate(),
    0,
    0.08,
  );
  assert.ok(
    at.intersectObject(spill, false)[0].point.distanceTo(origin) < 0.009,
  );
  assert.equal(at.intersectObjects(solids, false).length, 0);
  const shader = {
    uniforms: {},
    vertexShader: ShaderLib.standard.vertexShader,
    fragmentShader: ShaderLib.standard.fragmentShader,
  };
  spill.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.breakTime, clock);
  const uv = spill.geometry.getAttribute("uv");
  assert.ok(
    Array.from({ length: uv.count }, (_, i) => uv.getX(i)).some(
      (u) => u > 1.25,
    ),
  );
});
