import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Player, Walls } from "../src/motion.js";
import { limeGrip, limeLayout } from "../src/lime-layout.js";
import { studentPose } from "../src/pose.js";

// Run the same compressed geometry, rig and clip data as the game. No canvas,
// texture transcode, renderer or browser is needed to check a deformed sole.
async function loadRig(name) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "noTextureUpload",
    beforeRoot() {
      parser.loadMaterial = async () => new MeshStandardMaterial();
    },
  }));
  const data = await readFile(
    new URL("../public/" + name + ".glb", import.meta.url),
  );
  return loader.parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
    "",
  );
}

test("every gait covers the entire skeleton through the loop seam", async () => {
  for (const name of ["student", "walker"]) {
    const { scene, animations } = await loadRig(name);
    const mesh = scene.getObjectByProperty("isSkinnedMesh", true);
    const required = [
      "hips.position",
      ...mesh.skeleton.bones.map((b) => b.name + ".quaternion"),
    ].sort();
    assert.deepEqual(
      animations.map((a) => a.name).sort(),
      name === "walker"
        ? ["stroll", "walk"]
        : ["idle", "jog", "look_around", "sprint", "stroll", "walk", "wave"],
    );
    for (const clip of animations) {
      assert.deepEqual(clip.tracks.map((t) => t.name).sort(), required);
      for (const { name, values } of clip.tracks) {
        const first =
          name === "hips.position" ? new Vector3() : new Quaternion();
        const last = first.clone();
        first.fromArray(values);
        last.fromArray(values, values.length - (first.isQuaternion ? 4 : 3));
        const error = first.isQuaternion
          ? first.normalize().angleTo(last.normalize())
          : first.distanceTo(last);
        assert.ok(error < 0.001, clip.name + " " + name + " " + error);
      }
    }
  }
});

test("a reversal brakes and pivots before accelerating, without residual glide", () => {
  const p = new Player(),
    walls = new Walls(),
    dt = 1 / 90;
  function step(y) {
    p.step(dt, { x: 0, y, run: true }, Math.PI, walls, false);
  }
  for (let i = 0; i < 120; i++) step(1);
  assert.ok(p.speed > 5);
  const before = p.z;
  step(-1);
  assert.ok(p.z > before && p.speed > 4);
  let slowest = p.speed;
  for (let i = 0; i < 135; i++) {
    const angle = p.angle;
    step(-1);
    assert.ok(Math.abs(p.angle - angle) <= 11 * dt);
    slowest = Math.min(slowest, p.speed);
  }
  assert.ok(slowest < 0.4 && p.vz < -5);
  const stop = p.z;
  for (let i = 0; i < 90; i++) step(0);
  assert.ok(stop - p.z > 0.25 && stop - p.z < 0.8);
  assert.equal(p.state, "idle");
  assert.equal(p.vz, 0);
});

test("skinned student stays posed through starts, turns, waves, rests and scooter contacts", async () => {
  const gltf = await loadRig("student"),
    p = new Player(),
    walls = new Walls(),
    { scene } = gltf,
    mesh = scene.getObjectByProperty("isSkinnedMesh", true),
    left = scene.getObjectByName("hand_L"),
    right = scene.getObjectByName("hand_R"),
    point = new Vector3(),
    other = new Vector3();
  scene.updateMatrixWorld();
  const soles = [];
  for (let i = 0; i < mesh.geometry.attributes.position.count; i++)
    if (mesh.getVertexPosition(i, point).y < 0.018) soles.push(i);
  assert.ok(soles.length > 8);
  const update = studentPose(gltf, p, (_x, _z, height) => height);
  let count = 0;
  function play(seconds, y = 0, run = false, brake = false) {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      const dt = 1 / 60;
      p.step(dt, { x: 0, y, run, brake }, Math.PI, walls, false);
      const ride = update(dt);
      scene.updateMatrixWorld();
      const span =
        left.getWorldPosition(point).x - right.getWorldPosition(other).x;
      assert.ok(
        span < 1.02 && span > 0.22,
        "wrist span " + span + " at " + count,
      );
      let height = Infinity;
      for (const index of soles) {
        mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld);
        height = Math.min(height, point.y);
      }
      if (p.ride === 1) {
        assert.ok(
          Math.abs(height - limeLayout.deckHeight) < 0.006,
          "deck contact " + height,
        );
        for (const [hand, side] of [
          [left, 1],
          [right, -1],
        ]) {
          const grip = limeGrip(side, ride.steer, other);
          const held = hand.localToWorld(point.set(side * 0.042, 0.072, 0));
          assert.ok(held.distanceTo(grip) < 0.003);
        }
      } else if (!p.board) {
        assert.ok(
          height > -0.018 && height < 0.11,
          "sole " + height + " at " + count,
        );
      }
      count++;
    }
  }
  play(10);
  p.waving = 2;
  play(2.2);
  play(1.5, 0.63);
  play(3, 1);
  play(3, 1, true);
  play(1.4, -1, true);
  play(1);
  p.mount({ x: p.x, z: p.z, angle: p.angle });
  play(0.6);
  play(1, 1);
  play(1, 0, false, true);
  p.park();
  play(0.6);
  play(1);
});

test("players in an invite room can use all student actions on the crowd skin", async () => {
  const [student, walker] = await Promise.all([
    loadRig("student"),
    loadRig("walker"),
  ]);
  const { clone } = await import("three/addons/utils/SkeletonUtils.js");
  const scene = clone(walker.scene);
  const original = walker.scene.getObjectByName("upperarm_R");
  const arm = scene.getObjectByName("upperarm_R");
  const rest = original.quaternion.clone();
  const p = new Player();
  const update = studentPose(
    { scene, animations: student.animations },
    p,
    () => 0,
  );
  for (const [state, speed] of [
    ["idle", 0],
    ["walk", 1.88],
    ["run", 5.1],
    ["ride", 7],
    ["idle", 0],
  ]) {
    p.state = state;
    p.speed = speed;
    p.board = state === "ride" ? {} : null;
    p.ride = Number(!!p.board);
    p.waving = state === "idle" ? 2 : 0;
    for (let frame = 0; frame < 75; frame++) {
      p.stride += speed / 60 / Player.strideLength(speed);
      update(1 / 60);
      assert.ok(Math.abs(arm.quaternion.length() - 1) < 0.003);
    }
    assert.ok(rest.angleTo(arm.quaternion) > 0.05);
    assert.ok(original.quaternion.equals(rest));
  }
});

test("short sprint taps do not skip the jog and releasing run eases back to walk", () => {
  const p = new Player(),
    walls = new Walls();
  const step = (ticks, run) => {
    for (let i = 0; i < ticks; i++)
      p.step(1 / 90, { x: 0, y: 1, run }, Math.PI, walls, false);
    return p.speed;
  };
  assert.ok(Math.abs(step(24, false) - 1.88) < 0.001);
  assert.ok(step(12, true) < 2.4);
  assert.ok(Math.abs(step(12, false) - 1.88) < 0.001);
  assert.ok(step(27, true) > 2.7 && p.speed < 3);
  assert.ok(step(27, true) > 3.7 && p.speed < 4.3);
  assert.ok(Math.abs(step(27, true) - 5.1) < 0.001);
  assert.ok(step(18, false) > 3.1 && p.speed < 3.7);
  assert.ok(Math.abs(step(18, false) - 1.88) < 0.001);
});
