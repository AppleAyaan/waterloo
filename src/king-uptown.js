import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { princessTwin } from "./king-uptown-twin.js";

const sites = {
  "3_3": [[1363.8, 1219.7, princessTwin]],
};

const images = {
  sail: [0, 0, 32, 3],
  truth: [0, 3, 8, 2],
  cafe: [8, 3, 10, 1],
  striped: [8, 4, 10, 1],
  marquee: [18, 3, 9, 2],
  pickup: [27, 3, 5, 2],
  movieA: [0, 5, 2, 3],
  movieB: [2, 5, 2, 3],
  movieC: [4, 5, 2, 3],
  movieD: [6, 5, 2, 3],
  cafeGlass: [8, 5, 9, 4],
  beautyGlass: [17, 5, 9, 4],
  ticketDoor: [26, 5, 3, 4],
  exitDoor: [29, 5, 3, 4],
  limestone: [0, 9, 4, 3],
  block: [4, 9, 2, 2],
  roof: [6, 9, 3, 3],
  slate: [9, 9, 2, 2],
  render: [11, 9, 2, 2],
  vents: [13, 9, 2, 1],
  awning: [15, 9, 2, 2],
  metal: [17, 9, 2, 2],
  walnut: [19, 9, 2, 2],
  sidewalk: [21, 9, 2, 2],
  tickets: [23, 9, 6, 2],
  number: [29, 9, 3, 1],
  lobbyTile: [0, 8, 3, 1],
  cafeWindow: [3, 8, 5, 1],
  white: [31, 10, 1, 1],
};

const pane = (images.sail[2] - 0.125) / 12;
for (let i = 0; i < 12; i++) images["sail" + i] = [i * pane, 0, pane + 0.125, 3];

let material;
export function kingUptown(key, data, group, edges, details) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/KingPrincess");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72 });
  }
  const block = frontageMesh(group, edges, { images, material });
  const trim = frontageMesh(group, edges, { images, material });
  const result = kingLots(key, data, sites, (draw, ring) => draw(block, trim, ring));
  block.finish("King North at Princess " + key);
  const detail = trim.finish("Princess storefront trim " + key);
  if (detail) {
    detail.geometry.computeBoundingSphere();
    const { center, radius } = detail.geometry.boundingSphere;
    details.push((pos, phone) => {
      detail.visible = center.distanceToSquared(pos) < (radius + (phone ? 54 : 102)) ** 2;
    });
  }
  return result;
}
