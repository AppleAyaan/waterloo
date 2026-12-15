import { king } from "./king-student-grade.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { hickory } from "./king-student-hickory.js";
import { universityCommons } from "./king-student-commons.js";

export { king };

const sites = {
  "4_-1": [[1794.1, -67.3, 308]],
  "4_0": [[1631.7, 24, 255]],
};

export function kingStudent(key, data, group, edges, details) {
  return kingLots(key, data, sites, (id, ring) => {
    const mesh = frontageMesh(group, edges);
    const detail = frontageMesh(group, edges);
    if (id === 308) hickory(mesh, detail, ring, king);
    if (id === 255) universityCommons(mesh, detail, ring);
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
