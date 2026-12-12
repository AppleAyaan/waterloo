import { silhouette } from "./silhouette.js";
import { MeshoptSimplifier as reducer } from "three/addons/libs/meshopt_simplifier.module.js";

// Reuse the artist's vertices, UVs, normals and material groups. Only
// connectivity changes. Work here never blocks the first playable frame.
self.onmessage = async ({
  data: {
    id,
    positions,
    indices,
    target,
    limit,
    foliage,
    sources,
    phone,
    depth,
  },
}) => {
  try {
    if (sources) {
      const coarse = silhouette(sources, phone);
      postMessage(
        { id, coarse },
        Object.values(coarse).map((a) => a.buffer),
      );
      return;
    }
    await reducer.ready;
    if (depth) {
      const weld = reducer.generatePositionRemap(positions, 3);
      for (let i = 0; i < indices.length; i++) indices[i] = weld[indices[i]];
    }
    // The UV seams of leaf cards mark real cutouts in the canopy.
    const flags = foliage ? ["Prune"] : ["Permissive", "Prune"];
    const length = Math.max(6, Math.round((indices.length * target) / 3) * 3);
    const [coarse, error] = reducer.simplify(
      indices,
      positions,
      3,
      length,
      limit,
      flags,
    );
    if (coarse.length >= indices.length * 0.93 || coarse.length < 3)
      postMessage({ id });
    else postMessage({ id, coarse, error }, [coarse.buffer]);
  } catch (error) {
    postMessage({ id, warning: String(error) });
  }
};
