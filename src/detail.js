import { cullInstances } from "./instance-culling.js";
import * as T from "three";
const meshes = new WeakMap();
const jobs = new Map();
let nextJob = 0,
  worker,
  stop;
function workerForGeometry() {
  if (!worker) {
    worker = new Worker(new URL("./detail-worker.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data: { id, warning, coarse } }) => {
      const done = jobs.get(id);
      jobs.delete(id);
      if (warning) console.warn("Keeping full geometry", warning);
      done?.(coarse);
      if (!jobs.size) {
        stop = setTimeout(() => {
          worker?.terminate();
          worker = null;
        }, 1900);
      }
    };
    worker.onerror = () => {
      for (const done of jobs.values()) done();
      jobs.clear();
      worker?.terminate();
      worker = null;
    };
  }
  clearTimeout(stop);
  return worker;
}
export function prepareDetail(task, transfer = []) {
  return new Promise((resolve) => {
    const id = nextJob++;
    jobs.set(id, resolve);
    try {
      workerForGeometry().postMessage({ id, ...task }, transfer);
    } catch {
      jobs.delete(id);
      resolve();
    }
  });
}
function reduce(g, foliage) {
  const known = meshes.get(g);
  if (known) return known;
  const position = g.getAttribute("position");
  const length = g.index?.count ?? position.count;
  if (length < 312) return Promise.resolve(g);

  const positions = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    positions[i * 3] = position.getX(i);
    positions[i * 3 + 1] = position.getY(i);
    positions[i * 3 + 2] = position.getZ(i);
  }
  const indices = g.index
    ? new Uint32Array(g.index.array)
    : Uint32Array.from({ length }, (_, i) => i);
  const ready = prepareDetail(
    {
      positions,
      indices,
      foliage,
      target: foliage ? 0.39 : 0.115,
      limit: foliage ? 0.014 : 0.009,
    },
    [positions.buffer, indices.buffer],
  ).then((coarse) => {
    if (!coarse) return g;
    const lod = new T.BufferGeometry();
    for (const [name, attr] of Object.entries(g.attributes))
      lod.setAttribute(name, attr);
    lod.setIndex(
      new T.BufferAttribute(
        position.count > 65535 ? coarse : new Uint16Array(coarse),
        1,
      ),
    );
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (!g.boundingBox) g.computeBoundingBox();
    lod.boundingBox = g.boundingBox;
    lod.boundingSphere = g.boundingSphere;
    return lod;
  });

  meshes.set(g, ready);
  return ready;
}

// The drawing code keeps a fixed list for each group of bikes, cars,
// shrubs or trees. Compact only the two instance lists when an individual
// crosses a distance boundary. Each draw gets its own frustum check.
function partBatch(source, castOnly = false) {
  const geometry = source.geometry;
  const n = source.count;
  const matrices = source.instanceMatrix.array.slice();
  const colours = source.instanceColor?.array.slice();
  if (!castOnly && source.castShadow) source.userData.bakeMatrices = matrices;
  const material = source.material;
  const leaves =
    material.alphaTest > 0 ||
    /leaves|twig|needle|sedge|bilberry|reed|flower/.test(material.name);
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  const temp = new T.Matrix4();
  const spheres = Array.from({ length: n }, (_, i) => {
    source.getMatrixAt(i, temp);
    return geometry.boundingSphere.clone().applyMatrix4(temp);
  });
  const distance = new Float32Array(n);
  const near = source,
    far = castOnly ? null : new T.InstancedMesh(geometry, material, n);
  near.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if (far) {
    far.name = source.name;
    far.userData.drawOnly = true;
    far.receiveShadow = source.receiveShadow;
    far.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if (colours)
      far.instanceColor = new T.InstancedBufferAttribute(
        new Float32Array(colours.length),
        3,
      ).setUsage(T.DynamicDrawUsage);
    far.visible = false;
    far.count = 0;
  }
  let full = near.castShadow;
  let reduced;
  if (!castOnly)
    reduce(geometry, leaves).then((g) => {
      reduced = g;
    });
  const parts = [near, far].filter(Boolean).map((mesh) => {
    const slots =
      mesh === near
        ? Int32Array.from({ length: n }, (_, i) => i)
        : new Int32Array(n).fill(-1);
    let count = 0,
      changed = false,
      shadow = false;
    mesh.intersectsFrustum = function (frustum) {
      for (let i = 0; i < this.count; i++)
        if (frustum.intersectsSphere(spheres[slots[i]])) return true;
      return false;
    };
    return {
      add(i, cast) {
        shadow ||= cast;
        if (slots[count] !== i) {
          changed = true;
          slots[count] = i;
          mesh.instanceMatrix.array.set(
            matrices.subarray(i * 16, i * 16 + 16),
            count * 16,
          );
          if (colours)
            mesh.instanceColor.array.set(
              colours.subarray(i * 3, i * 3 + 3),
              count * 3,
            );
        }
        count++;
      },
      finish() {
        mesh.visible = count > 0;
        mesh.count = count;
        mesh.castShadow = full && shadow;
        if (changed) {
          mesh.instanceMatrix.needsUpdate = true;
          if (colours) mesh.instanceColor.needsUpdate = true;
        }
        changed = shadow = false;
        count = 0;
      },
    };
  });
  function match(p, range, first, shadow, view) {
    if (reduced) far.geometry = reduced;
    for (let i = 0; i < n; i++) {
      const sphere = spheres[i];
      // Once transport has its own shadow mesh, its paint, wheels and
      // glass can leave the camera independently of the depth pass.
      if (view && !full && !view.intersectsSphere(sphere)) continue;
      const d = Math.max(0, p.distanceTo(sphere.center) - sphere.radius);
      if (d < range) {
        // Hysteresis keeps a stopped or orbiting camera from toggling detail.
        const coarse =
          reduced &&
          reduced !== geometry &&
          d > first + (distance[i] ? -1.25 : 1.25);
        distance[i] = +!!coarse;
        parts[coarse ? 1 : 0].add(i, d < shadow);
      } else distance[i] = 0;
    }
    for (const part of parts) part.finish();
  }
  return {
    far,
    match,
    unlit() {
      full = false;
      near.castShadow = false;
      if (far) far.castShadow = false;
    },
  };
}
// A parked vehicle only needs one silhouette in the directional depth
// map. The painted body, wheels, glass and trim share the same pose.
const silhouettes = new WeakMap();
const depthMaterial = new T.MeshBasicMaterial();
function transportShadow(originals, parts, batch) {
  const base = originals[0];
  if (!base) return;
  const placements = base.instanceMatrix.clone();
  let promise = silhouettes.get(base.geometry);
  if (!promise) {
    promise = Promise.all(originals.map((o) => reduce(o.geometry, false))).then(
      async (all) => {
        const vertices = [],
          indices = [];
        for (const g of all) {
          const a = g.attributes.position;
          const compact = new Map();
          const n = g.index?.count ?? a.count;
          for (let i = 0; i < n; i++) {
            const key = g.index?.getX(i) ?? i;
            if (!compact.has(key)) {
              compact.set(key, vertices.length / 3);
              vertices.push(a.getX(key), a.getY(key), a.getZ(key));
            }
            indices.push(compact.get(key));
          }
        }
        // A shadow has no UV, paint or normal seams. Weld coincident
        // vertices across materials and constrain the geometric error.
        const positions = new Float32Array(vertices);
        const coarse =
          indices.length > 9000 &&
          (await prepareDetail({
            positions,
            indices: new Uint32Array(indices),
            depth: true,
            target: 0.175,
            limit: 0.008,
          }));
        const out = new T.BufferGeometry();
        out.setAttribute("position", new T.BufferAttribute(positions, 3));
        if (coarse)
          out.setIndex(
            new T.BufferAttribute(
              positions.length < 196608 ? new Uint16Array(coarse) : coarse,
              1,
            ),
          );
        else out.setIndex(indices);
        return out;
      },
    );
    silhouettes.set(base.geometry, promise);
  }
  promise.then((geometry) => {
    const proxy = new T.InstancedMesh(
      geometry,
      depthMaterial,
      placements.count,
    );
    proxy.instanceMatrix = placements;
    proxy.layers.set(1);
    proxy.visible = false;
    proxy.castShadow = true;
    proxy.userData.drawOnly = true;
    proxy.raycast = () => {};
    const { match } = partBatch(proxy, true);
    for (const part of parts) part.unlit();
    parts.push({ match: (p, _r, _f, shadow) => match(p, shadow, 0, shadow) });
    batch.add(proxy);
  });
}
export function distanceBatches(world, batch, kind) {
  const originals = batch.children.filter((m) => m.isInstancedMesh);
  const parts = originals.map((m) => partBatch(m));
  for (const { far } of parts) batch.add(far);
  const tree = kind === "tree",
    car = kind === "car",
    bike = kind === "bike";
  if (car || bike) transportShadow(originals, parts, batch);
  const first = tree ? 34 : car ? 18 : bike ? 14 : 13;
  const shadow = tree ? 56 : car ? 39 : bike ? 33 : 28;
  const lo = new T.Box3().setFromObject(batch).expandByScalar(0.1);
  const groups = (world.details ??= []);
  // Newly downloaded groups can arrive between two range checks. Never
  // submit the unfiltered instance count on their first frame.
  batch.visible = false;
  function select(pos, mobile, view) {
    const range = tree ? (mobile ? 105 : 153) : batch.userData.range;
    const near = lo.distanceToPoint(pos) < range;
    batch.visible = near;
    if (!near) return;
    // At phone resolution the high-poly rims and upholstery are visible
    // only on the closest row. Keep the same body silhouette and paint.
    const budget = mobile ? 0.79 : 1;
    const fine = mobile && car ? 5.9 : first * budget;
    for (const item of parts)
      item.match(pos, range, fine, shadow * budget, view);
  }
  const byView = (car || bike) && world.sight?.watch;
  if (byView) {
    groups.push((pos) => {
      batch.visible = lo.distanceToPoint(pos) < batch.userData.range;
    });
  } else groups.push(select);
  batch.userData.perInstance = true;
  const total = batch.children.reduce(
    (v, o) =>
      v +
      (o.count *
        (o.geometry.index?.count ?? o.geometry.attributes.position.count)) /
        3,
    0,
  );
  if ((byView || total > 6000) && world.sight?.watch) {
    const models = batch.children.slice();
    let blocked = false;
    batch.userData.detail = (p, mobile, hidden = false, view) => {
      if (byView) select(p, mobile, view);
      if (blocked === hidden) return;
      blocked = hidden;
      for (const mesh of models) mesh.layers.set(hidden ? 1 : 0);
    };
    world.sight.watch(batch);
  }
}

// With the camera across the courtyard, the edge fillet on a seat is
// sub-pixel. Change only the unit geometry. The original arrangement,
// colours and instance transforms are shared at both distances.
export function furnitureDetail(world) {
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  const box = new T.BoxGeometry();
  const ranges = [],
    candidates = [];
  world.group.updateMatrixWorld(true);
  world.group.traverse((mesh) => {
    if (!mesh.isInstancedMesh || mesh.count < 48 || !mesh.boundingBox) return;
    if (mesh.userData.fixedLayout && mesh.layers.mask === 1)
      candidates.push(mesh);
    const original = mesh.geometry,
      p = original.parameters;
    const round =
      original.type === "RoundedBoxGeometry" &&
      p.width === 1 &&
      p.height === 1 &&
      p.depth === 1;
    const post =
      original.type === "CylinderGeometry" &&
      p.height === 1 &&
      p.radiusTop === 0.5 &&
      p.radiusBottom === 0.5 &&
      p.radialSegments === 12;
    if (!round && !post) return;
    const bounds = mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
    ranges.push({ mesh, bounds, original, lod: round ? box : tube });
  });
  for (const item of candidates) cullInstances(item);
  (world.details ??= []).push((p, mobile) => {
    for (const { mesh, bounds, original, lod } of ranges) {
      mesh.geometry =
        bounds.distanceToPoint(p) >
        (mobile ? 10 : 14) + (mesh.geometry === lod ? -1 : 1)
          ? lod
          : original;
    }
  });
}
