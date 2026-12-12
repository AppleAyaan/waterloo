import * as T from "three";

// Ask the GPU if any pixel of a slightly expanded building-sized box
// survives the depth buffer. A query never waits for an answer. If a view
// changes before an answer arrives, fall back to drawing the building.
// This pass writes neither depth nor colour and never affects shadows.
export function trackOcclusion(renderer, camera, buildings) {
  const gl = renderer.getContext();
  if (!gl.createQuery)
    return (mobile) => {
      for (const root of buildings)
        root.userData.detail?.(camera.position, mobile);
    };
  const geometry = new T.BoxGeometry();
  const material = new T.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const target = gl.ANY_SAMPLES_PASSED_CONSERVATIVE;
  const view = new T.Frustum(),
    matrix = new T.Matrix4();
  const records = [];
  function watch(root) {
    const i = records.length;
    const bounds = new T.Box3().setFromObject(root).expandByScalar(1.3);
    const at = new T.Vector3(),
      angle = new T.Quaternion();
    const probe = new T.Mesh(geometry, material);
    probe.name = "Sightline";
    bounds.getCenter(probe.position).sub(root.position);
    bounds.getSize(probe.scale);
    probe.visible = false;
    probe.raycast = () => {};
    probe.userData.drawOnly = true;
    probe.renderOrder = 9999;
    root.add(probe);
    let pending = false,
      hidden = false,
      aspect,
      fov,
      query;
    probe.onBeforeRender = () => {
      query ??= gl.createQuery();
      if (!query) return;
      at.copy(camera.position);
      angle.copy(camera.quaternion);
      fov = camera.fov;
      aspect = camera.aspect;
      gl.beginQuery(target, query);
    };
    probe.onAfterRender = () => {
      if (!query) return;
      gl.endQuery(target);
      pending = true;
    };
    const update = (frame, mobile) => {
      probe.visible = false;
      if (!root.visible) return;
      if (pending && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
        hidden = !gl.getQueryParameter(query, gl.QUERY_RESULT);
        pending = false;
      }
      const eligible =
        bounds.distanceToPoint(camera.position) > 12 &&
        view.intersectsBox(bounds);
      if (
        hidden &&
        (!eligible ||
          camera.position.distanceToSquared(at) > 0.49 ||
          Math.abs(camera.quaternion.dot(angle)) < 0.99999 ||
          Math.abs(fov - camera.fov) > 0.18 ||
          aspect !== camera.aspect)
      )
        hidden = false;
      if (eligible && !pending && (frame + i) % (hidden ? 3 : 9) === 0)
        probe.visible = true;
      root.userData.detail?.(camera.position, mobile, hidden, view);
    };
    update.reset = () => {
      pending = hidden = false;
      query = null;
    };
    records.push(update);
  }
  for (const b of buildings) watch(b);
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    for (const update of records) update.reset?.();
  });
  let frame = 0;
  function sight(mobile) {
    frame++;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
      camera.reversedDepth,
    );
    for (const update of records) update(frame, mobile);
  }
  sight.watch = watch;
  return sight;
}
