import { test } from "node:test";
import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { MeshStandardMaterial, Vector3 } from "three";
import { readFile } from "node:fs/promises";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import {
  actorId,
  appearance,
  outfitId,
  actors,
  dyes,
  hairColours,
  hairId,
  outerwear,
  randomLook,
  crowdLooks,
  validLook,
  lookCount,
} from "../src/appearance.js";
import { actorLibrary, loadRig } from "../src/actor-library.js";
import { snapshot, validSnapshot } from "../src/session.js";
import { groundY, Player } from "../src/motion.js";
import { studentPose } from "../src/pose.js";
import { pedestrianPaths } from "../src/pedestrian-paths.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
test("Every outfit, dye and hair colour round trips without changing existing profiles", () => {
  const ids = new Set();
  for (const i of actors.keys()) {
    for (const j of outerwear.keys()) {
      for (let dye = 0; dye < dyes; dye++) {
        for (const hair of hairColours.keys()) {
          const look = appearance(i, j, dye, hair);
          assert.ok(validLook(look));
          assert.equal(actorId(look), i);
          assert.equal(outfitId(look), j);
          assert.equal(look % dyes, dye);
          assert.equal(hairId(look), hair);
          if (!hair) {
            assert.equal(look, appearance(i, j, dye));
            assert.equal(look, ((j - i + 4) % 4) * 24 + i * 6 + dye);
          }
          ids.add(look);
        }
      }
    }
  }
  assert.equal(ids.size, 576);
  assert.equal(ids.size, lookCount);
});
test("Shuffle changes actor, travel keeps the look, and the room cannot pick an external asset", () => {
  const p = new Player();
  for (let i = 0; i < lookCount; i++) {
    for (const r of [0, 0.267, 0.79, 0.9999]) {
      const look = randomLook(i, () => r);
      assert.ok(validLook(look));
      assert.notEqual(actorId(look), actorId(i));
    }
    p.appearance = i;
    p.place(305, -135, 0);
    const s = snapshot(p, "world");
    assert.ok(validSnapshot(s));
    assert.equal(s[10], i);
    assert.ok(validSnapshot(s.slice(0, 10)));
    for (const value of [lookCount, -1, 1.5, null, "../hero", []]) {
      const invalid = s.slice();
      invalid[10] = value;
      assert.ok(!validSnapshot(invalid));
    }
  }
});
test("Each group of neighbours has every actor and no one duplicates the local player's outfit", () => {
  const looks = crowdLooks(actors.length * 6, 2, () => 0.52);
  assert.ok(looks.every((n) => n !== 2 && validLook(n)));
  for (let i = 0; i < looks.length; i += actors.length) {
    assert.equal(
      new Set(looks.slice(i, i + actors.length).map(actorId)).size,
      actors.length,
    );
  }
  for (let i = 1; i < looks.length; i++)
    assert.notEqual(actorId(looks[i - 1]), actorId(looks[i]));
});
test("Pedestrian lanes have room to turn and stay on the same walking surface", async () => {
  const { world } = await offlineWorld();
  for (const [x, z, u, v, h = 0] of pedestrianPaths) {
    const steps = Math.ceil(Math.hypot(x - u, z - v) / 0.08);
    let before;
    for (let i = 0; i <= steps; i++) {
      const a = x + ((u - x) * i) / steps,
        b = z + ((v - z) * i) / steps;
      const y = groundY(a, b, h);
      assert.ok(Number.isFinite(y));
      if (before !== undefined)
        assert.ok(Math.abs(y - before) < 0.13, "jump at " + [a, b, y]);
      before = y;
      assert.ok(
        !world.walls.resolve({ x: a, z: b, y }, 0.29),
        "blocked at " + [a, b, y],
      );
    }
  }
});
async function rig(name) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "geometryOnly",
    beforeRoot() {
      parser.loadMaterial = async () => new MeshStandardMaterial();
    },
  }));
  const b = await readFile(
    new URL("../public/" + name + ".glb", import.meta.url),
  );
  return loader.parseAsync(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    "",
  );
}
test("A missing full model borrows the outfit rig without changing the selected head", async () => {
  const look = appearance(0, 2, 3);
  const requests = [];
  const load = async (name) => {
    requests.push(name);
    if (name === "student") throw Error("Offline");
    return rig(name);
  };
  const { model, id } = await loadRig(look, load);
  assert.equal(id, 2);
  assert.deepEqual(requests, ["student", "player-3"]);
  const low = await rig("walker");
  const cast = actorLibrary(model, id, () => low);
  assert.equal(cast.available(look), false);
  await setImmediate();
  assert.equal(cast.available(look), true);
  const body = cast.make(look);
  const mesh = (root) => root.getObjectByProperty("isSkinnedMesh", true);
  assert.equal(mesh(body.scene).material, mesh(low.scene).material);
  assert.equal(body.animations, model.animations);
});

test("Packed close and distant characters can switch mesh without changing the live pose", async () => {
  const loaded = new Map();
  for (const name of actors.flat()) loaded.set(name, await rig(name));
  const requests = [];
  const first = loaded.get(actors[0][0]);
  const cast = actorLibrary(first, 0, (name) => {
    requests.push(name);
    return loaded.get(name);
  });
  cast.preload();
  const person = new Player();
  person.place(224, -110, 0);
  person.stride = 0.36;
  person.speed = 1.5;
  person.change("walk");
  const body = cast.make(0, true);
  const update = studentPose(body, person);
  update(0.2);
  const mesh = () => body.scene.getObjectByProperty("isSkinnedMesh", true);
  const skeleton = mesh().skeleton;
  const foot = skeleton.bones.find((b) => b.name === "foot_L");
  assert.ok(foot);
  const before = foot.getWorldPosition(new Vector3());
  const v = new Vector3();
  for (const [i, [full, light]] of actors.entries()) {
    const style = dyes * i + 1;
    for (const name of [full, light, full]) {
      const distance = name === light ? 33 : 4;
      body.detail(distance, style);
      await setImmediate();
      body.detail(distance, style);
      body.scene.updateMatrixWorld(true);
      assert.equal(mesh().skeleton, skeleton);
      assert.ok(before.distanceTo(foot.getWorldPosition(new Vector3())) < 1e-6);
      const source = loaded
        .get(name)
        .scene.getObjectByProperty("isSkinnedMesh", true);
      assert.equal(mesh().geometry, source.geometry);
      const garment = mesh().geometry.getAttribute("_cloth");
      assert.ok(
        garment &&
          garment.count === mesh().geometry.getAttribute("position").count,
        name,
      );
      let skin = false,
        coat = false;
      for (let i = 0; i < garment.count; i++) {
        if (garment.getX(i) === 0) skin = true;
        if (garment.getX(i) > 0.985) coat = true;
      }
      assert.ok(skin && coat, name);
      for (let j = 0; j < skeleton.bones.length; j++) {
        const alt = source.skeleton;
        assert.equal(alt.bones[j].name, skeleton.bones[j].name);
        for (let e = 0; e < 16; e++)
          assert.ok(
            Math.abs(
              skeleton.boneInverses[j].elements[e] -
                alt.boneInverses[j].elements[e],
            ) < 1e-5,
            "bind pose " + name,
          );
      }
      for (let j = 0; j < garment.count; j += 11) {
        mesh().getVertexPosition(j, v);
        assert.ok(Number.isFinite(v.length()) && v.length() < 2.6);
      }
    }
  }
  assert.equal(requests.length, new Set(requests).size);
});

// Every edge that crosses or follows the new neck seam has a matching
// edge in the opposite direction, even after animation and across UV seams.
function closedNeck(mesh) {
  const {
    index,
    attributes: { position },
  } = mesh.geometry;
  const edges = new Map(),
    ids = new Map(),
    v = new Vector3();
  function point(i) {
    if (!ids.has(i)) {
      mesh.getVertexPosition(i, v);
      ids.set(
        i,
        v
          .toArray()
          .map((n) => Math.round(n * 1e5))
          .join(","),
      );
    }
    return ids.get(i);
  }
  for (let n = 0; n < index.count; n += 3) {
    for (let j = 0; j < 3; j++) {
      const a = index.array[n + j],
        b = index.array[n + ((j + 1) % 3)];
      if (
        Math.abs(position.getY(a) - 0.601) > 0.01201 &&
        Math.abs(position.getY(b) - 0.601) > 0.01201
      )
        continue;
      const x = point(a),
        y = point(b);
      if (x === y) continue;
      if (!edges.delete(y + "/" + x)) edges.set(x + "/" + y, true);
    }
  }
  assert.ok(ids.size > 32);
  assert.equal(edges.size, 0, "Open edge " + edges.keys().next().value);
}

test("Every mixed outfit keeps the wearer's skin, hair and eyes with a closed neck while moving at both detail levels", async () => {
  const files = new Map();
  for (const name of actors.flat()) files.set(name, await rig(name));
  const cast = actorLibrary(files.get("student"), 0, (name) => files.get(name));
  const body = cast.make(0, true);
  const meshes = (root) => {
    const out = [];
    root.traverse((o) => {
      if (o.isSkinnedMesh) out.push(o);
    });
    return out;
  };
  const player = new Player();
  player.place(0, 0, 0);
  const update = studentPose(body, player);
  for (const i of actors.keys())
    for (const j of outerwear.keys()) {
      if (i === j) continue;
      for (const lod of [0, 1]) {
        const style = appearance(i, j, 0);
        const range = lod ? 45 : 0;
        body.detail(range, style);
        await setImmediate();
        body.detail(range, style);
        const [skin, clothes, hair] = meshes(body.scene);
        const [face, trim] = meshes(files.get(actors[i][lod]).scene);
        const [outfit] = meshes(files.get(actors[j][lod]).scene);
        assert.equal(skin.material, face.material);
        assert.equal(clothes.material, outfit.material);
        assert.equal(hair.geometry, trim.geometry);
        assert.equal(skin.skeleton, hair.skeleton);
        assert.equal(skin.skeleton, clothes.skeleton);
        assert.ok(!skin.geometry.hasAttribute("_cloth"));
        assert.ok(clothes.geometry.hasAttribute("_cloth"));
        for (const state of ["walk", "run"]) {
          player.change(state);
          player.speed = state === "walk" ? 1.8 : 4.8;
          player.stride += 0.32;
          update(0.15);
          body.scene.updateMatrixWorld(true);
          closedNeck(skin);
        }
        body.detail(range, style + 1);
        const [reused, dyed] = meshes(body.scene);
        assert.equal(reused, skin);
        assert.equal(reused.material, face.material);
        assert.equal(dyed.geometry, clothes.geometry);
        assert.notEqual(dyed.material, outfit.material);
        const shirt = dyed.material,
          originalHair = hair.material;
        body.detail(range, appearance(i, j, 1, 3));
        const [sameFace, sameShirt, newHair] = meshes(body.scene);
        assert.equal(sameFace.material, face.material);
        assert.equal(sameShirt.material, shirt);
        assert.notEqual(newHair.material, originalHair);
        assert.equal(newHair.geometry, hair.geometry);
        body.detail(range, style);
        assert.equal(hair.material, originalHair);
      }
    }
});
