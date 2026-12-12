import * as T from "three";
import { asset } from "./asset.js";
import { unpackDistance } from "./distant-mesh.js";
import { buildingCache, planDistance, detailRadii } from "./building-cache.js";
import { fixedBounds } from "./static-bounds";
import { visiblePages } from "./visible-pages.js";
import { baseOf, models } from "./model-list.js";
import { loadModels } from "./models";
import { textures } from "./build";

const depth = new T.MeshBasicMaterial();
const matte = new T.MeshStandardMaterial({
  roughness: 0.56,
  vertexColors: true,
  flatShading: true,
  side: T.DoubleSide,
});
const glass = new T.MeshStandardMaterial({
  transparent: true,
  opacity: 0.453,
  metalness: 0.59,
  roughness: 0.178,
  depthWrite: false,
  vertexColors: true,
  flatShading: true,
  side: T.DoubleSide,
  forceSinglePass: true,
});
async function distant(code) {
  const r = await fetch(asset("/mobile/art/" + code + ".distant"));
  if (!r.ok) throw Error("Missing distant mesh for " + code);
  const data = await new Response(
    r.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const {
    lower,
    scale,
    positions,
    colours,
    solid,
    glass: panes,
    sun,
  } = unpackDistance(data);
  const [x, z] = models[code];
  const group = new T.Group();
  group.position.fromArray(lower).add(new T.Vector3(x, baseOf(code), z));
  group.scale.setScalar(scale);
  const coords = new T.BufferAttribute(positions, 3);
  const tones = new T.BufferAttribute(colours, 3, true);
  function add(indices, material, parent = group) {
    if (!indices.length) return;
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", coords);
    if (material !== depth) geo.setAttribute("color", tones);
    geo.setIndex(new T.BufferAttribute(indices, 1));
    const mesh = new T.Mesh(geo, material);
    mesh.castShadow = material === depth;
    mesh.receiveShadow = material !== depth;
    mesh.layers.set(material === depth ? 1 : 2);
    mesh.userData.drawOnly = true;
    mesh.raycast = () => {};
    parent.add(mesh);
  }
  add(solid, matte);
  add(panes, glass);
  // Shadow geometry shares the exact same vertex buffer but must never
  // vanish with camera occlusion or when a new model finishes loading.
  const caster = new T.Group();
  caster.position.copy(group.position);
  caster.scale.copy(group.scale);
  add(sun, depth, caster);
  for (const part of [group, caster]) {
    part.updateMatrixWorld(true);
    for (const o of part.children) {
      fixedBounds(o);
      visiblePages(o);
    }
  }
  return {
    code,
    group,
    caster,
    distance: planDistance(
      positions,
      scale,
      group.position.x,
      group.position.z,
    ),
  };
}
const desktopRadii = { show: 80, hide: 86 };
function host(entry) {
  const { code, group: shell, distance } = entry;
  const root = (entry.root = new T.Group());
  root.add(shell, entry.caster);
  root.name = code;
  const [x, z] = models[code];
  root.userData.range = 300;
  root.userData.center = new T.Vector3(x, baseOf(code), z);
  let near = false;
  root.userData.detail = (p, mobile, hidden = false) => {
    const model = entry.model;
    const limit = mobile ? detailRadii : desktopRadii;
    near = !!model && distance(p) < (near ? limit.hide : limit.show);
    // Keep the selected level independent of an occlusion query. A map
    // jump can bring it back into sight before a full mesh is available.
    shell.visible = !near;
    if (!near) for (const mesh of shell.children) mesh.visible = !hidden;
    if (model) model.visible = near && !hidden;
  };
  return root;
}

export async function loadCampus(loader, spawn, mobile) {
  const load = async ({ code, group }) =>
    (
      await loadModels(
        loader,
        { [code]: models[code] },
        { hasDistant: !!group },
      )
    )[0];
  const entries = [];
  // Start each desktop GLB as its matching distance mesh arrives. Keep the
  // scene order deterministic even if the network completes out of order.
  const buildings = await Promise.all(
    Object.keys(models).map(async (code) => {
      let entry;
      try {
        entry = await distant(code);
      } catch (e) {
        console.warn("Using original mesh for " + code, e);
        return load({ code });
      }
      const root = host(entry);
      if (mobile) entries.push(entry);
      else {
        entry.model = await load(entry);
        root.add(entry.model);
        entry.model.updateMatrixWorld(true);
        root.userData.detail(spawn, false);
      }
      return root;
    }),
  );
  if (!mobile) return { buildings };
  const shared = new Set(Object.values(textures));
  const sharedImages = new Set([...shared].map((m) => m.map?.source));
  let register;
  const cache = buildingCache(entries, {
    load,
    attach(entry, model) {
      model.visible = false;
      entry.root.add(model);
      model.updateMatrixWorld(true);
      register?.(model);
    },
    release(model) {
      model.userData.retired = true;
      model.removeFromParent();
      // Images are shared by building materials. Release this instance's
      // vertex buffers and programs, leaving the shared maps available.
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        if (o.userData.drawOnly || shared.has(o.material)) return;
        const map = o.material.map;
        // The pavilion blossoms, lamp weave and engineering snack labels
        // are painted for a particular mesh when its GLB is opened.
        if (
          map?.isCanvasTexture &&
          map.image &&
          !sharedImages.has(map.source)
        ) {
          map.dispose();
          map.image.width = map.image.height = 0;
          map.image = null;
        }
        o.material.dispose();
      });
    },
  });
  cache.step(spawn);
  await cache.settle();
  return {
    buildings,
    cache,
    bind: (fn) => {
      register = fn;
    },
  };
}
