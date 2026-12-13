import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Box3, MeshStandardMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { actors } from "../src/appearance.js";
import { maxSteer, seatLayout, steeringRotation } from "../src/car-layout.js";
import { gestureTiming } from "../src/gesture-timing.js";
import { Player } from "../src/motion.js";
import { studentPose } from "../src/pose.js";
import { buildMoves } from "../src/moves.js";

const moves = buildMoves(
  JSON.parse(
    await readFile(new URL("../public/anim/moves.json", import.meta.url)),
  ),
);

async function actor(name = "student") {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "rigOnly",
    beforeRoot() {
      parser.loadMaterial = async () => new MeshStandardMaterial();
    },
  }));
  const file = await readFile(
    new URL("../public/" + name + ".glb", import.meta.url),
  );
  const rig = await loader.parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    "",
  );
  rig.animations.push(...Object.values(moves));
  const player = new Player();
  const pose = studentPose(rig, player, () => 0);
  pose(0.2);
  const joints = rig.scene.getObjectByProperty("isSkinnedMesh", true).skeleton
    .bones;
  const bones = Object.fromEntries(joints.map((bone) => [bone.name, bone]));
  return {
    player,
    pose,
    scene: rig.scene,
    point: (joint) => bones[joint].getWorldPosition(new Vector3()),
  };
}

test("Both shoulders can lead, with the knuckles at the contact beat and both feet on the ground", async () => {
  for (const side of [1, -1]) {
    const { player, pose, point } = await actor();
    const hand = side > 0 ? "_R" : "_L";
    player.action = "punch";
    player.actionSide = side;
    const start = [point("foot_L"), point("foot_R")];
    for (let j = 0; j <= 27; j++) {
      player.actionTime = (j * gestureTiming.punch.contact) / 27;
      pose(0.01);
    }
    const knuckle = point("middle_01" + hand);
    assert.ok(Math.abs(knuckle.x) < 0.075);
    assert.ok(knuckle.z > 0.79 && knuckle.z < 0.91);
    assert.ok(knuckle.y > 1.3 && knuckle.y < 1.47);
    assert.ok(Math.abs(point("foot_L").y - start[0].y) < 0.07);
    assert.ok(Math.abs(point("foot_R").y - start[1].y) < 0.07);
    // A paused sample must not reapply the previous pelvis displacement.
    const hip = point("hips");
    for (let j = 0; j < 40; j++) pose(0);
    assert.ok(point("hips").distanceTo(hip) < 1e-5);
    assert.ok(point("middle_01" + hand).distanceTo(knuckle) < 1e-5);
  }
});

test("An interrupted action keeps hand travel continuous through the recovery", async () => {
  const { player, pose, point } = await actor("player-2");
  const dt = 1 / 120;
  let previous = point("hand_R");
  let furthest = 0;
  let recoil = 0;
  for (let i = 0; i < 148; ++i) {
    const t = i * dt,
      time = t < 0.29 ? t : t - 0.29;
    player.action =
      t < 0.29 ? "punch" : time < gestureTiming.react.duration ? "react" : null;
    player.actionTime = time;
    pose(dt);
    const hand = point("hand_R");
    assert.ok(previous.distanceTo(hand) < 0.108, "wrist jump at " + t);
    previous = hand;
    furthest = Math.max(furthest, hand.z);
    recoil = Math.min(recoil, point("hips").z);
  }
  assert.ok(furthest > 0.65 && recoil < -0.04 && previous.y < 0.94);
});

test("Both hands follow the steering rim while all four bodies clear the sedan roof", async () => {
  for (const [name] of actors) {
    const { player, pose, point, scene } = await actor(name);
    for (const layout of ["sedan", "suv"]) {
      player.seated = "driver";
      player.carLayout = layout;
      const seat = seatLayout(layout);
      const base = new Vector3(...seat.cushion);
      const centre = new Vector3(...seat.wheel).sub(base);
      const axis = new Vector3(...seat.axis);
      for (const steer of [-1, -0.5, 0, 0.5, 1]) {
        player.steer = steer;
        pose(1 / 60);
        for (const side of [-1, 1]) {
          const rim = new Vector3(side * seat.grip, 0, 0)
            .applyAxisAngle(axis, steeringRotation(maxSteer * steer))
            .add(centre);
          const suffix = side > 0 ? "_L" : "_R";
          const knuckles = point("middle_01" + suffix);
          const palm = point("hand" + suffix).lerp(knuckles, 0.73);
          assert.ok(
            palm.distanceTo(rim) < 0.041,
            name + " loses grip at " + steer,
          );
        }
      }
      scene.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(scene, true);
      if (layout === "sedan") assert.ok(bounds.max.y + base.y < 1.385, name);
      assert.ok(Math.abs(bounds.min.y + base.y - seat.floor) < 0.022, name);
    }
  }
});

test("ION sit and rise stay planted while the pelvis lowers to the cushion", async () => {
  const { player, pose, point, scene } = await actor("player-3");
  player.seated = "ion";
  const base = 0.445;
  let previous = point("hips");
  for (let i = 0; i <= 120; i++) {
    player.seatBlend = Math.sin((i * Math.PI) / 120) ** 2;
    pose(1 / 60);
    const hip = point("hips");
    assert.ok(previous.distanceTo(hip) < 0.03);
    for (const foot of ["foot_L", "foot_R"]) {
      const h = point(foot).y + player.seatBlend * base;
      assert.ok(h > 0.067 && h < 0.099);
    }
    if (i === 60) {
      assert.ok(hip.y > 0.08 && hip.y < 0.14);
      scene.updateMatrixWorld(true);
      const box = new Box3().setFromObject(scene, true);
      assert.ok(Math.abs(box.min.y + base) < 0.015);
      assert.ok(point("hand_L").distanceTo(point("calf_L")) < 0.25);
    }
    previous = hip;
  }
});

import {
  readers,
  tapCard,
  advanceTap,
  tapPhase,
  contactTime,
} from "../src/ion-fare.js";
import { groundY } from "../src/motion.js";
test("All four right hands place a horizontal and a vertical WatCard against the reader", async () => {
  for (const [name] of actors) {
    const { player: p, pose, scene } = await actor(name);
    for (const r of readers) {
      p.place(r.x + r.nx * 0.91, r.z + r.nz * 0.91, 0.88);
      assert.ok(tapCard(p, r));
      while (tapPhase(p.tap) < contactTime) {
        advanceTap(p, 1 / 120, groundY, () => {});
        pose(1 / 120);
      }
      const centre = scene
        .getObjectByName("hand_R")
        .localToWorld(new Vector3(-0.038, 0.146, 0));
      centre
        .applyAxisAngle(new Vector3(0, 1, 0), p.angle)
        .add(new Vector3(p.x, p.y, p.z));
      const gap = centre.distanceTo(new Vector3(r.x, r.y, r.z));
      assert.ok(gap < 0.025, name + " gap " + gap);
    }
  }
});

import { coffeeTill, holdOrder, register } from "../src/coffee-order.js";
import { outlets } from "../src/directory.js";

test("All four DC customers tap the pad, grasp the order and bring the lid or straw to the face", async () => {
  const store = outlets.DC[0];
  for (const [name] of actors) {
    const { player: p, scene, pose, point } = await actor(name);
    const hand = scene.getObjectByName("hand_R");
    const till = coffeeTill(store);
    function advance(phase) {
      while (p.tap && tapPhase(p.tap) < phase) {
        advanceTap(p, 1 / 96, groundY, (pad) => till.contact(p, pad, 25));
        pose(1 / 96);
      }
    }
    for (const item of store.menu.slice(0, 2)) {
      p.place(207.233, -108.4, Math.PI * 2, 0.046);
      assert.ok(till.buy(p, item, 25));
      advance(contactTime);
      const card = hand.localToWorld(new Vector3(-0.038, 0.146, 0));
      const pad = new Vector3(
        register.x - p.x,
        register.y - p.y,
        register.z - p.z,
      );
      assert.ok(card.distanceTo(pad) < 0.018, name + " misses reader");
      advance(3);
      till.step(5);
      assert.ok(till.collect(p));
      for (const phase of [contactTime, 0.812, 1.32, 1.618]) {
        advance(phase);
        const held = holdOrder(tapPhase(p.tap), p.tap.reader);
        const grip = hand
          .localToWorld(new Vector3(0, 0.087, 0))
          .add(new Vector3(0.044, -0.006, 0));
        const centre = new Vector3(held.x, held.y, held.z);
        assert.ok(
          grip.distanceTo(centre) < 0.009,
          name + " loses " + item.title + " at " + phase,
        );
        if (phase !== 1.32) continue;
        const tip = (
          item.pack === "hot"
            ? new Vector3(0, 0.077, -0.034)
            : new Vector3(0, 0.155, -0.017)
        )
          .applyAxisAngle(new Vector3(1, 0, 0), held.pitch)
          .add(centre);
        const lips = point("jaw").add(new Vector3(0, -0.064, 0.097));
        assert.ok(lips.distanceTo(tip) < 0.016, name + " misses lips");
      }
      advance(3);
    }
  }
});

test("A guard held after a punch leaves the legs on the jogging stride", async () => {
  const dt = 1 / 60;
  const run = async (punched) => {
    const { player, pose, scene } = await actor();
    if (punched) {
      player.action = "punch";
      player.actionSide = 1;
      for (let t = 0; t < gestureTiming.punch.duration; t += dt) {
        player.actionTime = t;
        pose(dt);
      }
      player.action = null;
    }
    player.change("run");
    player.speed = 3;
    for (let i = 0; i < 60; i++) {
      player.stride = (i * dt * 3) / Player.strideLength(3);
      pose(dt);
    }
    const bone = (n) => scene.getObjectByName(n).quaternion.clone();
    return {
      legs: ["thigh_L", "calf_L", "thigh_R", "calf_R"].map(bone),
      arm: bone("upperarm_R"),
    };
  };
  const plain = await run(false),
    guarded = await run(true);
  plain.legs.forEach((q, i) => assert.ok(q.angleTo(guarded.legs[i]) < 0.03));
  assert.ok(plain.arm.angleTo(guarded.arm) > 0.2);
});
