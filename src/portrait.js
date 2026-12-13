import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { cuts } from "./traits.js";
import { actorId, traitsOf } from "./appearance.js";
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
  dest.setAttribute("uv", uv.clone());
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
  const fit = [0, -0.105, 0.065, 0.153][t.build];
  const female = t.sex;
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
    const delta = female - Number(t.outfit === 1);
    x *=
      1 +
      torso *
        (fit +
          athletic * (0.035 * shoulder - 0.094 * waist) -
          female * (0.054 * shoulder + 0.078 * waist)) +
      hip * (0.064 * female + 0.42 * fit) * center;
    z +=
      torso *
      (fit * z +
        smoothstep(z, 0.015, 0.078) *
          (0.035 * delta * chest - 0.009 * female * waist));
    output.set([x, y, z], i * 3);
  }
  g.setAttribute("position", new T.BufferAttribute(output, 3));
}

function build(kit, person, outfit, style, low) {
  const t = traitsOf(style);
  const source = person.find((o) => o.geometry.hasAttribute("_cloth"));
  const bones = ["head", "neck", "chest"].map((name) =>
    source.skeleton.bones.findIndex((b) => b.name === name),
  );
  const get = (name) => kit.getObjectByName((low ? "low_" : "") + name);
  const portrait = attach(sculpt(get("face"), t), bones);
  const [wearer, clothes] = fitOutfit(person, outfit, t.outfit, portrait);
  silhouette(wearer.geometry, t);
  silhouette(clothes.geometry, t);
  const trim = source.clone(false);
  trim.geometry = details(get, t, bones, low);
  trim.material = get("high-poly").material;
  const views = [wearer, clothes, trim];
  const tint = finishes(views, actorId(style));
  return { views, tint };
}

// Bound the live cache to one near and one distant suit per rig. Old
// profiles and preview changes must not grow a global list of variants.
export function dress(kit) {
  const cache = [];
  return (person, outfit, style, low) => {
    let result = cache[+low];
    if (
      result?.style === style &&
      result.person === person &&
      result.outfit === outfit
    )
      return result.views;
    const t = traitsOf(style);
    const key = [
      t.sex,
      t.face,
      t.build,
      t.shape,
      t.jaw,
      t.nose,
      t.lips,
      t.eyes,
      t.brow,
      t.hair,
      t.glasses,
    ].join("/");
    if (
      !result ||
      result.key !== key ||
      result.person !== person ||
      result.outfit !== outfit
    ) {
      if (result)
        for (const mesh of result.views) {
          mesh.geometry.dispose();
          mesh.material.dispose();
        }
      result = build(kit, person, outfit, style, low);
      Object.assign(result, { person, outfit, key });
      cache[+low] = result;
    }
    result.style = style;
    result.tint(t);
    return result.views;
  };
}
