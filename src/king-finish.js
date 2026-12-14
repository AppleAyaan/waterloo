import * as T from "three";
import { materialPath } from "./render-budget.js";

// The GLBs carry the target diffuse colours. Compensate for the mean
// albedo of each shared scan while preserving its mortar and surface wear.
const scans = {
  buff: ["buff", 2.25, 3.13, 4.94, 0.24],
  clay: ["clay", 3.18, 5.88, 9.19, 0.28],
  brick: ["brick", 5.71, 8.83, 10.52, 0.21],
  stone: ["stone", 4.73, 4.93, 6.82, 0.13],
  road: ["road", 7.73, 7.87, 8.84, 0.18],
  walk: ["path", 3.92, 4.86, 6.49, 0.22],
  kerb: ["pebbled", 5.38, 6.15, 8.16, 0.23],
  slate: ["shingle", 7.25, 21.5, 29.3, 0.27],
};
const palette = {
  "cream brick": "buff",
  limewash: "buff",
  "rail brick": "clay",
  "rustic brick": "clay",
  "umber brick": "brick",
  sandstone: "kerb",
  ashlar: "kerb",
  cast: "stone",
  "peach render": "kerb",
  "bank render": "kerb",
  "fluted bark": "road",
  "slate planter": "stone",
  "weathering steel": "stone",
  "deep concrete": "stone",
  "tree grille": "road",
  parkade: "road",
  asphalt: "road",
  felt: "road",
  mulch: "road",
};
const shopfronts = new Map();
let perennials;
export function finishKing(o, code, name, textures) {
  const key = name.slice(7);
  if (key === "perennials") {
    if (!perennials) {
      perennials = new T.TextureLoader().load(materialPath("art/Hagey-bed"));
      perennials.colorSpace = T.SRGBColorSpace;
      perennials.flipY = false;
      perennials.anisotropy = 4;
    }
    o.material.map = perennials;
    o.material.color.set(0xffffff);
    o.material.alphaTest = 0.347;
    o.material.side = T.DoubleSide;
    return;
  }
  if (key === "shopfronts") {
    // Load only with the nearby block. Lettering and glass are UV islands
    // of the actual recessed faces, including both sides of the corner.
    if (!shopfronts.has(code)) {
      const map = new T.TextureLoader().load(materialPath("art/" + code));
      map.colorSpace = T.SRGBColorSpace;
      map.flipY = false;
      map.anisotropy = 4;
      shopfronts.set(code, map);
    }
    o.material.map = shopfronts.get(code);
    o.material.color.set(0xffffff);
    return;
  }
  const scan = scans[palette[key] ?? key];
  if (!scan) return;
  const [surface, r, g, b, n] = scan;
  const paint = o.material.color;
  const finish = textures[surface].clone();
  finish.name = name;
  finish.color.setRGB(paint.r * r, paint.g * g, paint.b * b);
  finish.normalScale.setScalar(n);
  finish.side = T.FrontSide;
  o.material = finish;
}
