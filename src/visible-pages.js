import { Box3, DynamicDrawUsage, Vector3 } from "three";

// gltfpack orders neighbouring faces together. Keep that order (including
// equal-depth draws), but discard entire runs outside the camera frustum.
// For each mesh only one index buffer is allocated on the GPU.
const page = 32 * 3;
const prepared = new WeakMap();
export function rememberPages(g, boxes) {
  prepared.set(g, boxes);
}
export function pageBounds(positions, indices, matrix) {
  if (indices.length < page * 8) return null;
  const p = new Vector3();
  const result = new Float32Array(6 * Math.ceil(indices.length / page));
  const box = new Box3();
  let offset = 0;
  for (let i = 0; i < indices.length; i += page) {
    box.makeEmpty();
    const end = Math.min(indices.length, i + page);
    for (let j = i; j < end; j++)
      box.expandByPoint(p.fromBufferAttribute(positions, indices[j]));
    box.applyMatrix4(matrix).expandByScalar(0.04);
    box.min.toArray(result, offset);
    box.max.toArray(result, offset + 3);
    offset += 6;
  }
  return result;
}

// For static, independently indexed meshes on the separate building
// layer. A shadow camera uses a different frustum and a different mesh.
export function visiblePages(o, eager = false) {
  const shadow = o.layers.mask === 2;
  const g = o.geometry,
    index = g.index;
  if (
    !index ||
    index.count < page * 8 ||
    g.groups.length ||
    g.drawRange.start !== 0 ||
    g.drawRange.count !== Infinity ||
    o.isInstancedMesh ||
    o.isSkinnedMesh ||
    o.morphTargetInfluences ||
    (!shadow && o.layers.mask !== 4)
  )
    return;
  const whole = index.array;
  const outer = o.intersectsFrustum;
  const box = new Box3();
  const mask = new Uint8Array(Math.ceil(whole.length / page)).fill(1);
  let boxes =
      prepared.get(g) ??
      (eager ? pageBounds(g.attributes.position, whole, o.matrixWorld) : null),
    compact,
    count = whole.length;
  let previous = whole,
    dirty = false;
  index.setUsage(DynamicDrawUsage);
  o.intersectsFrustum = function (frustum) {
    if (!outer.call(this, frustum)) return false;
    boxes ??= pageBounds(g.attributes.position, whole, this.matrixWorld);
    let kept = 0,
      changed = false;
    for (let i = 0; i < mask.length; i++) {
      box.min.fromArray(boxes, i * 6);
      box.max.fromArray(boxes, i * 6 + 3);
      const show = +frustum.intersectsBox(box);
      kept += show;
      changed ||= mask[i] !== show;
      mask[i] = show;
    }
    if (!kept) return false;
    if (changed) {
      count = whole.length;
      if (kept < mask.length) {
        compact ??= new whole.constructor(whole.length);
        count = 0;
        for (let i = 0; i < mask.length;) {
          if (!mask[i]) {
            i++;
            continue;
          }
          const start = i * page;
          while (mask[i]) i++;
          const end = Math.min(i * page, whole.length);
          compact.set(whole.subarray(start, end), count);
          count += end - start;
        }
        dirty = true;
      }
    }
    return true;
  };
  // The renderer binds its element buffer after this hook. Restore the
  // original CPU topology immediately afterwards for floor and camera rays,
  // route verification and the offline light bake.
  function select() {
    const partial = this.frustumCulled && count < whole.length;
    const selected = partial ? compact : whole;
    const size = partial ? count : whole.length;
    if (selected !== previous || (partial && dirty)) {
      index.clearUpdateRanges();
      index.addUpdateRange(0, size);
      index.needsUpdate = true;
      previous = selected;
      dirty = false;
    }
    index.array = selected;
    g.drawRange.count = size;
  }
  function restore() {
    index.array = whole;
    g.drawRange.count = Infinity;
  }
  if (shadow) {
    o.onBeforeShadow = select;
    o.onAfterShadow = restore;
  } else {
    o.onBeforeRender = select;
    o.onAfterRender = restore;
  }
}
