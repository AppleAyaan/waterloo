import { Object3D } from "three";

const frozen = new WeakSet(),
  moving = new WeakSet(),
  hooked = new WeakSet(),
  manual = new WeakSet(),
  listeners = new Set();

export const onMove = (fn) => listeners.add(fn);

function unsettle(o) {
  let changed = false;
  o.traverse((n) => {
    if (n._still) changed = true;
    n._still = false;
  });
  if (changed) for (const fn of listeners) fn(o);
}

function thaw(o) {
  if (!frozen.has(o)) return;
  frozen.delete(o);
  moving.add(o);
  o.matrixAutoUpdate = true;
  o.matrixWorldNeedsUpdate = true;
  unsettle(o);
}

export function restless(o) {
  moving.add(o);
  unsettle(o);
}

function watchVector(v, o) {
  for (const key of ["x", "y", "z"]) {
    let value = v[key];
    Object.defineProperty(v, key, {
      configurable: true,
      enumerable: true,
      get: () => value,
      set(next) {
        if (next === value) return;
        value = next;
        thaw(o);
      },
    });
  }
}

function hook(o) {
  const q = o.quaternion,
    still = [q.x, q.y, q.z, q.w];
  const turned = () =>
    q.x !== still[0] ||
    q.y !== still[1] ||
    q.z !== still[2] ||
    q.w !== still[3];
  const onRotation = o.rotation._onChangeCallback,
    onQuaternion = q._onChangeCallback;
  o.rotation._onChange(() => {
    onRotation();
    if (turned()) thaw(o);
  });
  q._onChange(() => {
    onQuaternion();
    if (turned()) thaw(o);
  });
  watchVector(o.position, o);
  watchVector(o.scale, o);
  o.addEventListener("added", () => thaw(o));
  hooked.add(o);
}

const copy = Object3D.prototype.copy;
Object3D.prototype.copy = function (source, recursive) {
  copy.call(this, source, recursive);
  if (frozen.has(source)) this.matrixAutoUpdate = true;
  return this;
};

export function freeze(root) {
  let count = 0,
    settled = 0;
  root.traverse((o) => {
    if (frozen.has(o) || moving.has(o) || manual.has(o)) return;
    if (o.isCamera || o.isLight || o.isBone) return;
    if (!o.matrixAutoUpdate) {
      if (!hooked.has(o)) manual.add(o);
      return;
    }
    if (!hooked.has(o)) hook(o);
    o.updateMatrix();
    o.matrixAutoUpdate = false;
    frozen.add(o);
    count++;
  });
  const visit = (o, parentStill) => {
    const still =
      parentStill &&
      (frozen.has(o) || manual.has(o)) &&
      !moving.has(o) &&
      !o.isSkinnedMesh;
    if (still && !o._still) settled++;
    o._still = still;
    o.layers.owner = o;
    for (const child of o.children) visit(child, still);
  };
  visit(root, root.parent ? root.parent._still === true : true);
  return { count, settled };
}

export const isFrozen = (o) => frozen.has(o);
