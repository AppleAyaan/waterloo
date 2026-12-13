import { Color, SkinnedMesh } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { actorId, actors, dyes, fabrics, outfitId } from "./appearance.js";
import { fitCollar, fitOutfit } from "./wardrobe.js";

// Preserve the lightness of seams, contact shadows and fold highlights
// from each clothing scan. Never tint eyes, skin, hair, denim or footwear.
const finishes = new WeakMap();
function fabric(material, index) {
  if (!index) return material;
  if (!finishes.has(material)) finishes.set(material, []);
  const swatches = finishes.get(material);
  if (swatches[index]) return swatches[index];
  // Staff uniform swatches are local to their station. Keep the saved
  // and networked profile palette independent of any scripted outfits.
  const dye = new Color(typeof index === "string" ? index : fabrics[index][1]);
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

// Only the full models carry the complete animation set. If a saved face
// is temporarily unavailable, borrow another rig and stream the requested
// surfaces normally. Prefer an outfit we were going to download anyway.
export async function loadRig(look, load) {
  const order = new Set([actorId(look), outfitId(look), ...actors.keys()]);
  let firstError;
  for (const id of order) {
    try {
      return { model: await load(actors[id][0]), id };
    } catch (error) {
      firstError ??= error;
    }
  }
  throw firstError;
}

// All distance levels share one live skeleton. Replacing only its bound
// surfaces preserves the current action, foot phase and hand contacts.
export function actorLibrary(local, original, load, phone = false) {
  const ready = new Map(),
    pending = new Map(),
    delayed = new Map();
  const queue = [];
  let inFlight = 0,
    register;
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
      fitCollar(mesh.geometry, id >> 1);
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
  // Reuse a fitted pair across all colours, room slots and preview changes.
  const fitted = new Map();
  function surfaces(look, high) {
    const face = actorId(look) * 2 + Number(!high);
    const outfit = outfitId(look) * 2 + Number(!high);
    request(face);
    if (face === outfit)
      return ready.get(face) ?? ready.get(face ^ 1) ?? originals;
    request(outfit);
    // Prefer a matching pair. If one download failed the two resolutions
    // can still share a skeleton and join along the same neck planes.
    const fallback = !ready.has(face) || !ready.has(outfit);
    const a = fallback && ready.has(face ^ 1) ? face ^ 1 : face;
    const b = fallback && ready.has(outfit ^ 1) ? outfit ^ 1 : outfit;
    if (!ready.has(a) || !ready.has(b)) return ready.get(a) ?? originals;
    const key = a * actors.length * 2 + b;
    if (!fitted.has(key))
      fitted.set(key, fitOutfit(ready.get(a), ready.get(b), outfitId(look)));
    return fitted.get(key);
  }
  function make(look, near = false, uniform) {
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
      const value = uniform ?? style % dyes;
      high = range < (phone ? 8 : 14) + (high ? 3 : 0);
      const target = surfaces(style, high);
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
  function loaded(id) {
    if (ready.has(2 * id) || ready.has(2 * id + 1)) return true;
    request(2 * id + 1);
    return false;
  }
  return {
    make,
    available(look) {
      return loaded(actorId(look)) && loaded(outfitId(look));
    },
    bind(fn) {
      register = fn;
    },
    preload() {
      for (let i = 0; i < actors.length; i++) request(2 * i + 1);
    },
  };
}
