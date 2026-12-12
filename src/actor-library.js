import { Color, SkinnedMesh } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { actorId, actors, dyes } from "./appearance.js";

// Preserve the lightness of seams, contact shadows and fold highlights
// from each clothing scan. Never tint eyes, skin, hair, denim or footwear.
const palettes = [null, 0x693e32, 0xa39a82, 0x343640, 0x465879, 0x656240];
const finishes = new WeakMap();
function fabric(material, index) {
  if (!index) return material;
  if (!finishes.has(material)) finishes.set(material, []);
  const swatches = finishes.get(material);
  if (swatches[index]) return swatches[index];
  const dye = new Color(palettes[index]);
  const tinted = material.clone();
  tinted.customProgramCacheKey = () => "dyed-outerwear";
  tinted.onBeforeCompile = (shader) => {
    shader.uniforms.coatTone = { value: dye };
    shader.vertexShader =
      "attribute float _cloth;\nvarying float clothMask;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nclothMask = _cloth;",
      );
    shader.fragmentShader =
      "uniform vec3 coatTone;\nvarying float clothMask;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
      float folds=dot(vec3(.2126,.7152,.0722),diffuseColor.rgb);
      vec3 cloth=coatTone*clamp(folds*12.25,0.,2.76);
      diffuseColor.rgb=mix(diffuseColor.rgb,cloth,clamp(clothMask,0.,1.)*.936);`,
      );
  };
  swatches[index] = tinted;
  return tinted;
}
function parts(scene) {
  const meshes = [];
  scene.traverse((o) => {
    if (o.isSkinnedMesh) meshes.push(o);
  });
  if (!meshes.length) throw new Error("Actor contains no skinned surfaces");
  return meshes;
}

// All distance levels share one live skeleton. Replacing only its bound
// surfaces preserves the current action, foot phase and hand contacts.
export function actorLibrary(local, choice, load, phone = false) {
  const ready = new Map(),
    pending = new Map(),
    delayed = new Map();
  const queue = [];
  let inFlight = 0,
    register;
  const original = actorId(choice);
  const originals = parts(local.scene);
  const meshCache = new WeakMap();
  function accept(id, root) {
    const skins = parts(root);
    const joints = originals[0].skeleton.bones;
    for (const mesh of skins) {
      const bones = mesh.skeleton.bones;
      if (
        joints.length !== bones.length ||
        joints.some((b, i) => bones[i].name !== b.name)
      )
        throw Error("Incompatible actor skeleton " + id);
    }
    ready.set(id, skins);
  }
  accept(original * 2, local.scene);
  function pump() {
    while (queue.length && inFlight < (phone ? 1 : 2)) {
      const key = queue.shift();
      inFlight++;
      const filename = actors[key >> 1][key & 1];
      Promise.resolve()
        .then(() => load(filename))
        .then(({ scene }) => accept(key, scene))
        .catch((error) => {
          console.warn(
            "Keeping current outfit until " + filename + " loads",
            error,
          );
          delayed.set(key, performance.now() + 30000);
        })
        .finally(() => {
          pending.delete(key);
          inFlight--;
          pump();
        });
    }
  }
  function request(key) {
    if (
      ready.has(key) ||
      pending.has(key) ||
      delayed.get(key) > performance.now()
    )
      return;
    pending.set(key, true);
    if (key & 1) queue.push(key);
    else queue.unshift(key);
    pump();
  }
  function make(look, near = false) {
    const scene = clone(local.scene);
    const cloned = parts(scene);
    const skeleton = cloned[0].skeleton;
    const parent = cloned[0].parent;
    for (const mesh of cloned) mesh.removeFromParent();
    let current = null,
      colour,
      high = near,
      views = [];
    function detail(range, style = look) {
      const id = actorId(style),
        value = style % dyes;
      high = range < (phone ? 8 : 14) + (high ? 3 : 0);
      const key = id * 2 + Number(!high);
      request(key);
      const target = ready.get(key) ?? ready.get(key ^ 1) ?? originals;
      if (target === current && colour === value) return;
      colour = value;
      current = target;
      // Cache only the bindings for a live rig. Geometry and materials
      // remain shared even when every pedestrian has a different outfit.
      for (const mesh of views) mesh.removeFromParent();
      views = target.map((source) => {
        if (!meshCache.has(source)) meshCache.set(source, new WeakMap());
        const cache = meshCache.get(source);
        let mesh = cache.get(skeleton);
        if (!mesh) {
          mesh = new SkinnedMesh(source.geometry, source.material);
          mesh.name = source.name;
          mesh.position.copy(source.position);
          mesh.rotation.copy(source.rotation);
          mesh.scale.copy(source.scale);
          mesh.bind(skeleton, source.bindMatrix);
          mesh.castShadow = mesh.receiveShadow = true;
          cache.set(skeleton, mesh);
        }
        mesh.material = source.geometry.hasAttribute("_cloth")
          ? fabric(source.material, value)
          : source.material;
        parent.add(mesh);
        return mesh;
      });
      register?.(scene);
    }
    detail(near ? 0 : 100);
    return { scene, animations: local.animations, detail };
  }
  function available(look) {
    const key = actorId(look) * 2;
    if (ready.has(key) || ready.has(key + 1)) return true;
    request(key + 1);
    return false;
  }
  return {
    make,
    available,
    bind(fn) {
      register = fn;
    },
    preload() {
      for (let i = 0; i < actors.length; i++) request(2 * i + 1);
    },
  };
}
