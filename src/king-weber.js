import * as T from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { columbiaPlace, bianca } from "./king-weber-columbia.js";

// prettier-ignore
const images = {
  white:[0,0,1,1], metal:[0,1,1,1], concrete:[1,0,2,2], paving:[3,0,4,4],
  soil:[0,2,3,2], roof:[7,0,2,2], brick:[9,0,3,3], cladding:[7,2,2,2],
  asphalt:[12,0,4,4], grass:[16,0,4,4], panels:[20,0,3,2],
  stripe:[23,0,4,2], ribbon:[27,0,3,2], recess:[20,2,3,2], guard:[23,2,3,1],
  flutes:[26,2,3,2], core:[29,2,3,2], glass:[0,4,4,3],
  entry:[4,4,2,3], wood:[6,4,3,1], bakery:[6,5,4,2], pizza:[10,5,6,1],
  convenience:[10,6,4,1], boutique:[16,5,3,1], drinks:[14,6,3,2],
  door:[17,6,2,2], id375:[30,0,2,2], louver:[23,3,3,1],
};

const sites = {
  "4_-2": [
    [1806.2, -496.3, bianca],
    [1821.3, -538.6, columbiaPlace],
  ],
};

let material;

export function kingWeber(key, data, group, edges, details) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/KingWeber");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.73 });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const main = batch(), detail = batch();
  const result = kingLots(key, data, sites, (build, ring) => build(main, detail, ring));
  main.finish("King and Weber");
  const trim = detail.finish("King and Weber trim");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere;
    details.push((pos, phone) => {
      trim.visible = center.distanceToSquared(pos) < (radius + (phone ? 62 : 121)) ** 2;
    });
  }
  return result;
}
