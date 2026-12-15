import { king } from "./king-student-grade.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { hickory } from "./king-student-hickory.js";
import { universityCommons } from "./king-student-commons.js";
import {
  kingGallery, kingGrill, kingBank, neighbours, sevenEleven, perfectImage,
} from "./king-student-shops.js";

function block(name, lots) {
  return lots.map(([x, z, build]) => [x, z, { name, build }]);
}

const sites = {
  "4_-1": [
    ...block("King at Hickory", [
      [1794.1, -67.3, hickory],
      [1684.5, -22.3, kingBank],
      [1739.8, -5.1, neighbours],
    ]),
  ],
  "4_0": block("King at University", [
    [1631.7, 24, universityCommons],
    [1711.4, 77.2, kingGallery],
    [1627.3, 92.3, kingGrill],
    [1683.3, 126.9, sevenEleven],
    [1700.1, 132.6, perfectImage],
  ]),
};

export function kingStudent(key, data, group, edges, details) {
  if (!sites[key]) return data;
  const blocks = new Map();
  const result = kingLots(key, data, sites, ({ name, build }, ring) => {
    if (!blocks.has(name)) blocks.set(name, [frontageMesh(group, edges), frontageMesh(group, edges)]);
    build(...blocks.get(name), ring, king);
  });
  for (const [name, [mesh, detail]] of blocks) {
    mesh.finish(name);
    const trim = detail.finish(name + " trim");
    if (!trim) continue;
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere;
    details.push((pos, phone) => {
      trim.visible = center.distanceToSquared(pos) < (radius + (phone ? 62 : 121)) ** 2;
    });
  }
  return result;
}
