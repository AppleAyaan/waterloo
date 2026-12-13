import { createHash } from "node:crypto";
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
  presetCount,
  customLook,
  traitsOf,
} from "../src/appearance.js";
import { choices, initial, shuffle, swatches } from "../src/traits.js";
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
          const upgraded = traitsOf(look);
          assert.equal(upgraded.sex, Number(i === 1));
          assert.equal(upgraded.outfit, j);
          assert.equal(upgraded.fabric, dye);
          if (hair)
            assert.equal(choices.shade[upgraded.shade], hairColours[hair][0]);
          assert.deepEqual(traitsOf(customLook(upgraded)), upgraded);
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
  assert.equal(ids.size, presetCount);
});
test("Editable features round trip independently in a safe room integer", () => {
  assert.ok(Number.isSafeInteger(lookCount));
  const max = Object.fromEntries(
    Object.entries(choices).map(([key, a]) => [key, a.length - 1]),
  );
  assert.equal(customLook(max), lookCount - 1);
  for (const base of [initial, max]) {
    for (const [key, values] of Object.entries(choices)) {
      for (const i of values.keys()) {
        const t = { ...base, [key]: i },
          look = customLook(t);
        assert.ok(validLook(look));
        assert.deepEqual(traitsOf(look), t);
        assert.equal(outfitId(look), t.outfit);
        assert.equal(actorId(look), t.sex);
        assert.ok(
          validSnapshot(
            snapshot({ ...new Player(), appearance: look }, "world"),
          ),
        );
      }
    }
    assert.equal(shuffle(base).sex, base.sex);
  }
});
test("Shuffle changes actor, travel keeps the look, and the room cannot pick an external asset", () => {
  const p = new Player();
  for (let i = 0; i < presetCount; i++) {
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

function skinned(root) {
  const result = [];
  root.traverse((o) => {
    if (o.isSkinnedMesh) result.push(o);
  });
  return result;
}

test("All six sculpted heads fit every outfit at both resolutions while animating", async () => {
  const files = new Map();
  for (const name of [...actors.flat(), "portrait"])
    files.set(name, await rig(name));
  const cast = actorLibrary(
    files.get("student"),
    0,
    (name) => files.get(name),
    false,
    files.get("portrait").scene,
  );
  cast.preload();
  const person = new Player();
  person.place(0, 0, 0);
  const actor = cast.make(customLook(initial), true);
  const pose = studentPose(actor, person);
  const skeleton = skinned(actor.scene)[0].skeleton;
  const foot = skeleton.bones.find((b) => b.name === "foot_L");
  const before = foot.getWorldPosition(new Vector3());
  const v = new Vector3();
  let index = 0;
  for (const sex of [0, 1]) {
    for (const face of choices.face.keys()) {
      for (const outfit of outerwear.keys()) {
        const t = { ...initial, sex, face, outfit };
        for (const key of [
          "build",
          "shape",
          "jaw",
          "eyes",
          "nose",
          "lips",
          "hair",
          "brow",
          "glasses",
        ])
          t[key] = index % choices[key].length;
        const look = customLook(t);
        for (const range of [2, 40]) {
          actor.detail(range, look);
          await setImmediate();
          actor.detail(range, look);
          const objects = skinned(actor.scene);
          assert.equal(objects.length, 3);
          const [skin, clothes, trim] = objects;
          const regions = new Set(trim.geometry.attributes._region.array);
          assert.deepEqual(
            [...regions],
            [
              ...(t.hair === 10 ? [] : [0]),
              1,
              2,
              ...(t.glasses ? [3] : []),
              ...(t.glasses === 4 ? [4] : []),
            ],
          );
          assert.ok(clothes.geometry.hasAttribute("_cloth"));
          assert.ok(!skin.geometry.hasAttribute("_cloth"));
          assert.equal(skin.material.customProgramCacheKey(), "portrait-face");
          assert.equal(
            trim.material.customProgramCacheKey(),
            "portrait-details",
          );
          for (const part of objects) {
            assert.equal(part.skeleton, skeleton);
            const { position, skinWeight } = part.geometry.attributes;
            for (let i = 0; i < position.count; i += 43) {
              assert.ok(
                Math.abs(
                  [0, 1, 2, 3].reduce(
                    (n, k) => n + skinWeight.getComponent(i, k),
                    0,
                  ) - 1,
                ) < 0.01,
              );
              part.getVertexPosition(i, v);
              assert.ok(Number.isFinite(v.length()) && v.length() < 2.6);
            }
          }
          assert.ok(foot.getWorldPosition(v).distanceTo(before) < 1e-6);
          for (const action of ["walk", "run"]) {
            person.change(action);
            person.speed = action === "walk" ? 1.8 : 4.8;
            person.stride += 0.3;
            pose(0.14);
            actor.scene.updateMatrixWorld(true);
            closedNeck(skin);
          }
          foot.getWorldPosition(before);
        }
        index++;
      }
    }
  }
});
test("Each face target changes the mesh, dyes preserve geometry and players stay independent", async () => {
  const source = await rig("student"),
    kit = await rig("portrait");
  const cast = actorLibrary(source, 0, () => source, false, kit.scene);
  const style = customLook(initial);
  const a = cast.make(style, true),
    b = cast.make(style, true);
  const [skin, suit, hair] = skinned(a.scene);
  const [other] = skinned(b.scene);
  function parameters(mesh) {
    const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
    mesh.material.onBeforeCompile(shader);
    return shader.uniforms;
  }
  const uniforms = parameters(skin),
    neighbour = parameters(other);
  const copy = uniforms.skinTint.value.clone();
  let disposed = false;
  skin.geometry.addEventListener("dispose", () => {
    disposed = true;
  });
  const t = {
    ...initial,
    skin: 7,
    shade: 5,
    iris: 2,
    lipColour: 2,
    fabric: 5,
    pants: 3,
    shoes: 2,
    beard: 4,
    complexion: 1,
  };
  a.detail(0, customLook(t));
  const changed = skinned(a.scene);
  for (const [i, part] of [skin, suit, hair].entries()) {
    assert.equal(changed[i].geometry, part.geometry);
    assert.equal(changed[i].material, part.material);
  }
  assert.equal(disposed, false);
  a.detail(0, customLook({ ...t, hair: 5, glasses: 1 }));
  const [sameBody, sameOutfit, styled] = skinned(a.scene);
  assert.equal(sameBody, skin);
  assert.equal(sameOutfit, suit);
  assert.notEqual(styled.geometry, hair.geometry);
  assert.equal(styled.material, hair.material);
  assert.equal(disposed, false);
  assert.ok(copy.equals(neighbour.skinTint.value));
  assert.ok(!copy.equals(uniforms.skinTint.value));
  assert.equal(uniforms.facialHair.value, 4);
  assert.equal(uniforms.complexion.value, 1);
  for (const [uniform, key] of Object.entries({
    skinTone: "skin",
    irisTint: "iris",
    hairTint: "shade",
    lipTint: "lipColour",
    shirtTint: "fabric",
    pantsTint: "pants",
    shoeTint: "shoes",
  }))
    assert.equal(
      "#" + uniforms[uniform].value.getHexString(),
      swatches[key][t[key]][1],
    );
  for (const key of ["shape", "jaw", "eyes", "nose", "lips", "face"]) {
    const meshes = new Set();
    for (const i of choices[key].keys()) {
      a.detail(0, customLook({ ...initial, [key]: i }));
      const [surface] = skinned(a.scene);
      const positions = surface.geometry.attributes.position.array;
      meshes.add(createHash("sha256").update(positions).digest("hex"));
    }
    assert.equal(meshes.size, choices[key].length, key);
  }
  assert.equal(disposed, true);
  assert.equal(skinned(b.scene)[0], other);
});
