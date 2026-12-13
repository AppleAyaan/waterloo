import * as T from "three";
import {
  deepCloneAttribute,
  mergeGeometries,
} from "three/addons/utils/BufferGeometryUtils.js";
import { cuts } from "./traits.js";
import { traitsOf } from "./appearance.js";
import { fitOutfit } from "./wardrobe.js";
import { finishes } from "./portrait-materials.js";
import { eyewear } from "./eyewear.js";

const { smoothstep } = T.MathUtils;
// Bake the few active MakeHuman targets once on a profile change, before
// skinning. No per-frame morph texture or uniform limits on mobile GPUs.
function sculpt(part, settings) {
  const source = part.geometry,
    { position, uv } = source.attributes;
  const dest = new T.BufferGeometry(),
    points = new Float32Array(position.count * 3);
  const { sex, face } = settings;
  const keys = ["head" + (sex * 3 + face)];
  for (const name of ["shape", "jaw", "nose", "eyes", "lips"])
    if (settings[name]) keys.push(name + settings[name]);
  const offsets = keys
    .map(
      (key) => source.morphAttributes.position[part.morphTargetDictionary[key]],
    )
    .filter(Boolean);
  for (let i = 0; i < position.count; i++) {
    for (let k = 0; k < 3; k++) {
      let v = position.getComponent(i, k);
      for (const attr of offsets) v += attr.getComponent(i, k);
      points[i * 3 + k] = v;
    }
  }
  dest.setIndex(source.index.clone());
  dest.setAttribute("position", new T.BufferAttribute(points, 3));
  dest.setAttribute("uv", deepCloneAttribute(uv));
  dest.computeVertexNormals();
  return dest;
}

function attach(g, bones, part) {
  const { position } = g.attributes;
  const ids = new Uint8Array(position.count * 4);
  const weights = new Float32Array(position.count * 4);
  const regions = new Uint8Array(position.count);
  for (let i = 0; i < position.count; i++) {
    const h = position.getY(i);
    const head =
      part === undefined
        ? smoothstep(h, 0.609, 0.663)
        : part === 0
          ? smoothstep(h, 0.46, 0.664)
          : 1;
    const chest =
      part === undefined
        ? 0.37 * (1 - smoothstep(h, 0.61, 0.638))
        : part === 0
          ? 1 - smoothstep(h, 0.414, 0.59)
          : 0;
    ids.set(bones, i * 4);
    weights.set([head, (1 - head) * (1 - chest), (1 - head) * chest], i * 4);
    regions[i] = part;
  }
  g.setAttribute("skinIndex", new T.BufferAttribute(ids, 4));
  g.setAttribute("skinWeight", new T.BufferAttribute(weights, 4));
  if (part !== undefined)
    g.setAttribute("_region", new T.BufferAttribute(regions, 1));
  return g;
}

function details(get, t, bones, low) {
  const items = [];
  function add(name, region) {
    if (!name) return;
    items.push(attach(sculpt(get(name), t), bones, region));
  }
  add(cuts[t.hair][1], 0);
  add("high-poly", 1);
  add("eyebrow" + String(t.brow + 1).padStart(3, "0"), 2);
  if (t.glasses) {
    const [frames, lenses] = eyewear(t, low);
    items.push(attach(frames, bones, 3));
    if (lenses) items.push(attach(lenses, bones, 4));
  }
  return mergeGeometries(items);
}

// Use the same continuous fit for the garment, arms and legs. Keep the
// wrist, ankle and neck rings fixed for the shared skeleton and props.
function silhouette(g, t) {
  const { position } = g.attributes;
  const output = new Float32Array(position.count * 3);
  const fit = [0, -0.13, 0.08, 0.16][t.build];
  const female = t.sex;
  const underCollar = t.outfit === 2 && !g.hasAttribute("_cloth");
  for (let i = 0; i < position.count; i++) {
    let x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const center = 1 - smoothstep(Math.abs(x), 0.145, 0.32);
    const torso =
      smoothstep(y, -0.32, 0.015) * (1 - smoothstep(y, 0.46, 0.584)) * center;
    const waist = 1 - smoothstep(Math.abs(y - 0.153), 0.032, 0.173);
    const chest = 1 - smoothstep(Math.abs(y - 0.388), 0.04, 0.115);
    const hip = 1 - smoothstep(Math.abs(y + 0.035), 0.045, 0.235);
    const shoulder = 1 - smoothstep(Math.abs(y - 0.436), 0.052, 0.168);
    const athletic = t.build === 2 ? 1 : 0;
    // The ringer tee was cut on the female MakeHuman base. Distribute
    // the difference through the shoulder, waist and chest of that cut.
    const delta = female - Number(t.outfit === 1);
    if (delta < 0) {
      const panel =
        smoothstep(y, 0.04, 0.18) *
        (1 - smoothstep(y, 0.34, 0.46)) *
        (1 - smoothstep(Math.abs(x), 0.139, 0.203));
      // Match the profile of the crew tee between the sleeves. Retain
      // the ringer's hem, piping and folds outside the front panel.
      x *= 1 + 0.19 * panel;
      z -= 0.034 * panel * smoothstep(-z, 0, 0.06);
      const front = 0.139 - 1.45 * x * x - 0.029 * smoothstep(y, 0.391, 0.479);
      const amount =
        smoothstep(z, 0.015, 0.11) *
        smoothstep(y, 0.08, 0.25) *
        (1 - smoothstep(y, 0.415, 0.49)) *
        (1 - smoothstep(Math.abs(x), 0.123, 0.182));
      z += (front - z) * amount;
    }
    x *=
      1 +
      torso *
        (fit +
          athletic * (0.06 * shoulder - 0.118 * waist) -
          female * 0.09 * shoulder -
          Math.max(0, delta) * 0.083 * waist) +
      hip * (0.04 * female + 0.19 * fit) * center;
    const front = Math.max(0, delta) * (0.022 * chest - 0.009 * waist);
    z += torso * (fit * z + smoothstep(z, 0.015, 0.078) * front);
    // The button-down has two close-set lapels. Keep the clavicles
    // behind them while the shoulder lifts, clear of the exposed neck.
    if (underCollar && y > 0.44 && y < 0.58) {
      const edge =
        smoothstep(Math.abs(x), 0.014, 0.048) *
        (1 - smoothstep(Math.abs(x), 0.097, 0.145));
      z -=
        0.009 *
        edge *
        smoothstep(z, 0.006, 0.035) *
        smoothstep(y, 0.44, 0.506) *
        (1 - smoothstep(y, 0.542, 0.58));
    }
    output.set([x, y, z], i * 3);
  }
  g.setAttribute("position", new T.BufferAttribute(output, 3));
}

// Bound the cache to one near and one distant suit per rig. Colour changes
// only update uniforms. Fitting glasses or changing hair can leave the
// much larger body, neck stitching and skinning buffers in place.
export function dress(kit) {
  const cache = [];
  return (person, outfit, style, low) => {
    const last = cache[+low];
    const sameRig = last?.person === person && last.outfit === outfit;
    if (sameRig && last.style === style) return last.views;

    const t = traitsOf(style);
    const changed = (...keys) =>
      !sameRig || keys.some((k) => last.traits[k] !== t[k]);
    const bodyChanged = changed(
      "sex",
      "face",
      "build",
      "shape",
      "jaw",
      "nose",
      "eyes",
      "lips",
    );
    const trimChanged = changed("sex", "face", "hair", "brow", "glasses");
    if (!bodyChanged && !trimChanged) {
      last.tint(t);
      last.style = style;
      last.traits = t;
      return last.views;
    }

    const source = person.find((o) => o.geometry.hasAttribute("_cloth"));
    const bones = ["head", "neck", "chest"].map((name) =>
      source.skeleton.bones.findIndex((b) => b.name === name),
    );
    const get = (name) => kit.getObjectByName((low ? "low_" : "") + name);
    let [wearer, clothes, trim] = last?.views ?? [];
    if (bodyChanged) {
      const face = attach(sculpt(get("face"), t), bones);
      [wearer, clothes] = fitOutfit(person, outfit, t.outfit, face);
      silhouette(wearer.geometry, t);
      silhouette(clothes.geometry, t);
      clothes.geometry.computeVertexNormals();
    }
    if (trimChanged) {
      trim = source.clone(false);
      trim.geometry = details(get, t, bones, low);
      trim.material = get("high-poly").material;
    }
    const views = [wearer, clothes, trim];
    if (last)
      for (const [i, mesh] of last.views.entries()) {
        if (mesh === views[i]) continue;
        mesh.geometry.dispose();
        if (sameRig) views[i].material = mesh.material;
        else mesh.material.dispose();
      }
    const tint = sameRig ? last.tint : finishes(views, t.sex);
    tint(t);
    cache[+low] = { views, person, outfit, style, traits: t, tint };
    return views;
  };
}
