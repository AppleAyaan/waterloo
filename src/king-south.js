import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { unionCorner } from "./king-south-union.js";

const images = {
  white: [0, 0, 1, 1], brick: [1, 0, 4, 4], clinker: [5, 0, 4, 4],
  shingle: [9, 0, 4, 4], roof: [13, 0, 4, 4], buff: [17, 0, 4, 4],
  stone: [21, 0, 3, 3], metal: [24, 0, 2, 2], vent: [26, 0, 2, 2],
  base: [28, 0, 2, 2], asphalt: [30, 0, 2, 2],
  waterloo: [0, 4, 2, 12], city: [2, 4, 3, 2], agency: [2, 6, 3, 4],
  beach: [2, 10, 3, 3], tent: [2, 13, 3, 2], band: [2, 15, 3, 1],
  vision: [5, 4, 5, 2], display: [5, 6, 5, 3], mural: [5, 9, 5, 3],
  agencyWindow: [5, 12, 5, 3], nameplate: [5, 15, 5, 1],
  sash0: [10, 4, 2, 3], sash1: [12, 4, 2, 3], sash2: [14, 4, 2, 3],
  paired0: [10, 7, 3, 4], paired1: [13, 7, 3, 4],
  door0: [10, 11, 3, 5], door1: [13, 11, 3, 5],
};

const sites = {
  "3_5": [
    [1454.8, 2229.6, 234], [1463.1, 2273.3, 236], [1475.8, 2278.8, 238],
    [1481.6, 2287, 242], [1488.7, 2294.7, 244], [1500.8, 2298.6, 246],
  ],
};

let material;
function southMaterial() {
  if (!material) {
    const map = texture("art/KingSouth");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.69, vertexColors: true });
  }
  return material;
}

export function kingSouth(key, data, group, edges, details) {
  if (!sites[key]) return data;
  const skin = { images, material: southMaterial() };
  const mesh = frontageMesh(group, edges, skin);
  const fine = frontageMesh(group, edges, skin);
  const rest = kingLots(key, data, sites, (id) => {
    unionCorner(mesh, fine, id);
  });
  mesh.finish("King South");
  const trim = fine.finish("King South trim");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere;
    details.push((pos, phone) => {
      trim.visible = center.distanceToSquared(pos) < (radius + (phone ? 56 : 106)) ** 2;
    });
  }
  return rest;
}
