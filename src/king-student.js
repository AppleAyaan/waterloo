import { axes } from "./plan.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { hickory } from "./king-student-hickory.js";

export const king = axes(1823.5, -400, -Math.asin(0.3101578));

const sites = {
  "4_-1": [[1794.1, -67.3, 308]],
};

export function kingStudent(key, data, group, edges, details) {
  return kingLots(key, data, sites, (id, ring) => {
    const mesh = frontageMesh(group, edges);
    const detail = frontageMesh(group, edges);
    if (id === 308) hickory(mesh, detail, ring, king);
    mesh.finish(id + " King North");
    const trim = detail.finish(id + " King North trim");
    if (trim) {
      trim.geometry.computeBoundingSphere();
      const { center, radius } = trim.geometry.boundingSphere;
      details.push((pos, phone) => {
        trim.visible = center.distanceToSquared(pos) < (radius + (phone ? 62 : 121)) ** 2;
      });
    }
  });
}
