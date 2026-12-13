import * as T from "three";
import { onMove, restless } from "./freeze.js";

T.Layers.prototype.test = function (layers) {
  return (
    (this.mask & layers.mask) !== 0 && (!layers.pick || layers.pick(this.owner))
  );
};

export function stillShadows(scene, sun) {
  const light = new T.DirectionalLight(0xffffff, 0);
  light.castShadow = true;
  const own = light.shadow,
    live = sun.shadow;
  for (const key of ["left", "right", "top", "bottom", "near", "far"])
    own.camera[key] = live.camera[key];
  own.camera.updateProjectionMatrix();
  own.mapSize.copy(live.mapSize);
  own.bias = live.bias;
  own.normalBias = live.normalBias;
  own.radius = live.radius;
  own.autoUpdate = false;
  own.camera.layers.mask = live.camera.layers.mask;
  own.camera.layers.pick = (o) => o?._still === true;
  live.camera.layers.pick = (o) => o?._still !== true;
  scene.add(light, light.target);

  const view = new T.Frustum(),
    matrix = new T.Matrix4();
  let watched = [],
    seen = new Float64Array(0),
    pending = true,
    drawn = false,
    due = 0,
    cx = Infinity,
    cz = Infinity;
  onMove(() => (pending = true));

  const shown = (o) => {
    let a = o;
    for (; a.parent; a = a.parent) if (!a.visible) return 0;
    return a === scene ? 1 : 0;
  };
  function state(o, i, out) {
    out[i] = shown(o) + (o.castShadow ? 2 : 0);
    out[i + 1] = o.layers.mask;
    out[i + 2] = o.geometry?.id ?? -1;
    out[i + 3] = o.isInstancedMesh
      ? o.instanceMatrix.version * 65536 + o.count
      : 0;
  }
  const current = new Float64Array(4);
  function changed() {
    for (let i = 0; i < watched.length; i++) {
      const o = watched[i];
      state(o, 0, current);
      const j = i * 4;
      if (
        current[0] === seen[j] &&
        current[1] === seen[j + 1] &&
        current[2] === seen[j + 2]
      ) {
        if (current[3] === seen[j + 3]) continue;
        if (o.isInstancedMesh && !o.userData.drawOnly) restless(o);
      }
      return true;
    }
    return false;
  }
  function before(now, x, z) {
    if (!pending)
      pending = (x - cx) ** 2 + (z - cz) ** 2 > 36 || now > due || changed();
    drawn = pending;
    if (!pending) return;
    pending = false;
    light.position.copy(sun.position);
    light.target.position.copy(sun.target.position);
    light.updateMatrixWorld();
    light.target.updateMatrixWorld();
    own.needsUpdate = true;
    cx = x;
    cz = z;
    due = now + 5000;
  }
  function after() {
    if (!drawn) return;
    drawn = false;
    const cam = own.camera;
    view.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    );
    watched = [];
    scene.traverse((o) => {
      if (!o._still || !(o.isMesh || o.isLine || o.isPoints)) return;
      if (o.frustumCulled && !view.intersectsObject(o)) return;
      watched.push(o);
    });
    seen = new Float64Array(watched.length * 4);
    watched.forEach((o, i) => state(o, i * 4, seen));
  }
  return {
    light,
    before,
    after,
    refresh: () => (pending = true),
  };
}
