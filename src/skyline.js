import { mobileGraphics } from "./render-budget.js";
import * as T from "three";
import { fixedBounds } from "./static-bounds";
import { prepareDetail } from "./detail";

// Base tones for the materials assigned at runtime. These are the distant
// midtones of the textures, with the tints used on individual elevations.
const paint = {
  "Concrete spandrels": 0xa79d8a,
  "Bush hammered soffit": 0xc2b39c,
  "Porter limestone": 0xddd3bc,
  "Glacial splitface block": 0xc3c3bf,
  "Union brick": 0x995c46,
  "Dark textured union masonry": 0x684438,
  "Waterstruck clay": 0x995c4a,
  "Ironspot clay brick": 0x704032,
  "Board formed concrete": 0xb5aca1,
  "Golden buff face brick": 0xb88a5c,
  "Pale fieldstone": 0xcfc8bf,
  Brick: 0x904e3f,
  "Buff masonry": 0xcfad7f,
  "Ribbon glazing": 0x45535b,
  Sedum: 0x586638,
  "Staggered slate": 0x655e56,
};
const sunMaterial = new T.MeshBasicMaterial();
const farMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.56,
  flatShading: true,
  side: T.DoubleSide,
});

// Layer 0 is used by both views. Layer 1 casts shadows only and layer 2
// goes to the player's camera only. Keep the originals for baked lighting,
// ray intersections and collision tests.
export function prepareSkyline(scene, names) {
  const solids = [],
    sources = [];
  const origin = new T.Matrix4().makeTranslation(
    -scene.position.x,
    0,
    -scene.position.z,
  );
  const bounds = new T.Box3();
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.alphaTest ||
      o.material.emissiveIntensity > 1.5
    )
      return;
    const g = o.geometry,
      p = g.attributes.position;
    if (p.normalized || !g.index || g.attributes.color) return;
    const mat = new T.Matrix4().multiplyMatrices(origin, o.matrixWorld);
    const scale = new T.Vector3().setFromMatrixScale(mat);
    if (
      Math.max(scale.x, scale.y, scale.z) >
      Math.min(scale.x, scale.y, scale.z) * 1.001
    )
      return;
    const name = names.get(o);
    const tint =
      name === "Brick" && scene.name === "MC" ? 0x8f7767 : paint[name];
    const color = tint
      ? new T.Color(tint)
      : o.material.color
          .clone()
          .add(
            o.material.emissive
              .clone()
              .multiplyScalar(o.material.emissiveIntensity),
          );
    sources.push({
      vertices: p.array,
      stride: p.data?.stride ?? 3,
      offset: p.offset ?? 0,
      indices: g.index.array,
      transform: mat.elements,
      color: color.toArray().map((v) => Math.min(255, Math.round(v * 255))),
      cast: o.castShadow,
    });
    solids.push(o);
    bounds.expandByObject(o);
  });
  if (!sources.length) return;
  prepareDetail({ sources, phone: mobileGraphics }).then((data) => {
    if (!data?.lit.length || !data.shade.length) return;
    const { points, lit, rgb, shade, chunks } = data;
    const pos = new T.BufferAttribute(points, 3);
    function attach(indices, material, box) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", pos);
      g.setIndex(new T.BufferAttribute(indices, 1));
      if (box) {
        g.boundingBox = box;
        g.boundingSphere = box.getBoundingSphere(new T.Sphere());
      }
      const o = new T.Mesh(g, material);
      o.userData.drawOnly = true;
      o.raycast = () => {};
      scene.add(o);
      o.updateMatrixWorld(true);
      fixedBounds(o);
      return o;
    }
    function depth(indices, box) {
      const caster = attach(indices, sunMaterial, box);
      caster.castShadow = true;
      caster.layers.set(1);
    }
    if (!chunks.length) depth(shade);
    let start = 0;
    for (let i = 0; i < chunks.length; i += 7) {
      const end = chunks[i];
      const box = new T.Box3();
      box.min.fromArray(chunks, i + 1);
      box.max.fromArray(chunks, i + 4);
      depth(shade.subarray(start, end), box);
      start = end;
    }
    for (const o of solids) o.layers.set(2);
    const far = attach(lit, farMaterial);
    far.geometry.setAttribute("color", new T.BufferAttribute(rgb, 3, true));
    far.receiveShadow = true;
    far.visible = false;
    let distant = false,
      suppressed = false;
    scene.userData.detail = (p, mobile, hidden = false) => {
      const change = mobile ? 59 : 83;
      const low = bounds.distanceToPoint(p) > change + (distant ? -3 : 3);
      if (low === distant && suppressed === hidden) return;
      distant = low;
      suppressed = hidden;
      far.visible = low && !hidden;
      for (const o of solids) o.visible = !low && !hidden;
    };
  });
}
