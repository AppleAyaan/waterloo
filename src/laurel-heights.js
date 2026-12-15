import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";

const images = {
  ribbon: [0, 0, 8, 3], ribbonB: [8, 0, 8, 3], ground: [0, 3, 8, 5],
  groundB: [8, 3, 8, 5], blind: [16, 0, 8, 5], curtain: [24, 0, 8, 5],
  entrance: [16, 5, 10, 6], tower: [26, 5, 6, 6], copper: [0, 8, 8, 5],
  four: [8, 8, 8, 3], three: [8, 11, 8, 2], name: [16, 11, 16, 4], number: [16, 15, 4, 2],
  white: [20, 15, 1, 1], flashing: [21, 15, 6, 2], shade: [27, 15, 5, 2],
  brick: [0, 13, 8, 7], gray: [8, 13, 8, 7], roof: [16, 17, 8, 7],
  concrete: [24, 17, 8, 7], vent: [0, 20, 6, 4], upper: [6, 20, 10, 4],
  narrow: [0, 24, 3, 8], mechanical: [3, 24, 6, 8], sash: [9, 24, 8, 4],
  duct: [9, 28, 8, 4], boulder: [17, 24, 7, 4], bed: [17, 28, 7, 4],
  canopy: [24, 24, 8, 4], side: [24, 28, 8, 4],
};

const angle = -0.213, cos = Math.cos(angle), sin = Math.sin(angle);
const world = ([x, z]) => [-3657 + x * cos - z * sin, -1843 + x * sin + z * cos];
const foot = -0.15;
let material;

// Clockwise roof edges in the school axes. Shared edges meet at the lower
// roof, so adjoining wings have just one wall above the step.
const roofs = [
  [12.96, [
    [-85.8, 30.9], [-82.1, 30.9], [-82.1, 40, "bay"], [-56.8, 40, "return"],
    [-56.8, 30.9, "well"], [-50.4, 30.9], [-50.4, 40, "bay"], [-25.1, 40, "return"],
    [-25.1, 30.9, "well"], [-18.6, 30.9], [-18.6, 40, "bay"], [6.7, 40, "return"],
    [6.7, 30.9, "vestibule"], [10.3, 30.9], [10.3, 26.9, "well"], [15.55, 26.9],
    [15.55, 30.9, "towerSide"], [15.55, 40, "tower"], [18.7, 40],
    [22.75, 40], [22.75, 30.35], [30.65, 30.35], [30.65, 42.48, "corner"],
    [57.9, 42.48, "cornerSide"], [57.9, 28.8], [56.4, 28.8], [43, 28.8],
    [43, 21.8], [37.6, 21.8], [37.6, 17.35], [28.1, 17.35], [28.1, -1.95],
    [9.9, -1.95], [9.9, -3.2], [1.75, -3.2], [-7.15, -3.2], [-52, -3.2],
    [-52, -0.6, "brick"], [-52, 10, "brick"], [-75, 10], [-75, 17.55],
    [-78.1, 17.55], [-78.1, 21.8], [-85.8, 21.8, "west"],
  ]],
  [4.3, [[10.3, 30.9, "door"], [15.55, 30.9], [15.55, 26.9], [10.3, 26.9]]],
  [11.61, [[18.7, 40, "bronzeSide"], [18.7, 42.48, "name"], [30.65, 42.48],
    [30.65, 30.35], [22.75, 30.35], [22.75, 40]]],
  [11.56, [[43, 28.8], [56.4, 28.8], [56.4, 21.8], [43, 21.8]]],
  [8.55, [
    [1.75, -3.2], [9.9, -3.2], [9.9, -1.95], [28.1, -1.95], [28.1, 17.35],
    [37.6, 17.35], [37.6, 21.8], [43, 21.8], [56.4, 21.8], [56.4, 28.8],
    [57.9, 28.8], [57.9, 24, "brick"], [65.2, 24, "brick"], [65.2, 7.7],
    [60.9, 7.7], [60.9, 3.6], [42.1, 3.6], [42.1, -12.4],
    [52.25, -12.4], [52.25, -23.2], [66.6, -23.2], [66.6, -26.3],
    [66.6, -34.3, "brick"], [17.55, -34.3], [17.55, -23.3], [17.55, -12.4], [1.75, -12.4],
  ]],
  [13.0, [
    [42.1, 3.6], [60.9, 3.6], [60.9, 7.7], [65.2, 7.7], [73.65, 7.7, "brick"],
    [73.65, -5.1], [73.65, -23.2], [66.6, -23.2], [52.25, -23.2],
    [52.25, -12.4], [42.1, -12.4],
  ]],
  [4.37, [[66.6, -23.2], [73.65, -23.2], [73.65, -5.1], [76.7, -5.1, "brick"],
    [76.7, -26.3], [66.6, -26.3]]],
  [4.4, [[-7.15, -3.2], [1.75, -3.2], [1.75, -12.4], [17.55, -12.4],
    [17.55, -23.3], [1.75, -23.3], [1.75, -21.4], [-7.15, -21.4]]],
  [8.61, [
    [-56.55, -0.6], [-52, -0.6], [-52, -3.2], [-7.15, -3.2], [-7.15, -21.4],
    [-7.15, -26.2], [-11.8, -26.2], [-22.55, -26.2], [-22.55, -28.8],
    [-25.15, -28.8], [-25.15, -26.2], [-38.65, -26.2], [-38.65, -28.8],
    [-41.25, -28.8], [-41.25, -26.2], [-51.65, -26.2], [-56.55, -26.2],
  ]],
  [4.48, [
    [-51.65, -26.2], [-41.25, -26.2], [-41.25, -28.8], [-38.65, -28.8],
    [-38.65, -26.2], [-25.15, -26.2], [-25.15, -28.8], [-22.55, -28.8],
    [-22.55, -26.2], [-11.8, -26.2], [-11.8, -30.25, "brick"], [-51.65, -30.25],
  ]],
];

const bands = [
  [3.84, 4.93], [6.55, 9], [10.59, 12.83],
];

function bay(f) {
  const w = f.length;
  f.bays(0, 3.22, foot, 12.86, 1, 3, "gray");
  f.bays(3.22, 4.82, 3.84, 12.86, 1, 3, "copper", 0, 0xd5cac0);
  f.panel(3.22, w, foot, 0.58, "concrete");
  for (let i = 0; i < 4; i++) {
    const dx = (w - 3.22) / 4;
    f.panel(3.22 + i * dx, 3.22 + (i + 1) * dx, 0.58, 3.84, i % 2 ? "ground" : "groundB");
  }
  for (const [base, top] of bands) f.bays(4.82, w, base, top, 4, 1, "brick");
  for (const [y, name] of [[4.93, "ribbon"], [9, "ribbonB"]]) {
    const top = y + (y < 6 ? 1.62 : 1.59);
    f.panel(4.82, 6.21, y, top, "flashing");
    f.panel(6.21, 14.75, y, top, name);
    f.panel(14.75, 23.5, y, top, name === "ribbon" ? "ribbonB" : "ribbon");
    f.panel(23.5, w, y, top, "side");
    f.box(4.82, w, y - 0.07, y + 0.02, 0, 0.092, "flashing");
  }
  f.panel(0, 4.82, 12.86, 12.96, "flashing");
  f.panel(4.82, w, 12.83, 12.96, "flashing");
}

function bayReturn(f) {
  const w = f.length;
  f.bays(2.2, w, foot, 12.83, 1, 4, "brick", 0, 0xede7df);
  f.panel(0, 2.2, foot, 0.58, "concrete");
  f.panel(0, 2.2, 0.58, 3.84, "tower");
  for (const [base, top] of bands) f.panel(0, 2.2, base, top, "brick");
  f.panel(0, 2.2, 4.93, 6.55, "side");
  f.panel(0, 2.2, 9, 10.59, "side");
  f.panel(0, w, 12.83, 12.96, "flashing");
}

function vestibule(f, kind, base, top) {
  const w = f.length;
  if (kind === "door") {
    f.panel(0, w, foot, 3.85, "entrance");
    f.panel(0, w, 3.85, top, "shade");
    return;
  }
  if (kind === "tower" || kind === "towerSide") {
    f.bays(0, w, foot, top - 0.14, Math.ceil(w / 5), 3, "gray");
    for (const x of (kind === "tower" ? [0.75] : [0.65, 2.28, w - 1.45])) {
      f.panel(x, x + 0.9, 6.15, 10.95, "narrow", 0.034);
      f.panel(x, x + 0.9, 10.95, 12.82, "flashing", 0.034);
    }
    if (kind === "tower") f.panel(1.45, 2.27, 2.49, 2.9, "number", 0.04);
    f.panel(0, w, top - 0.14, top, "flashing");
    return;
  }
  if (base < 0) {
    f.panel(0, w, foot, 0.51, "concrete");
    f.panel(0, w, 0.51, 3.85, "tower", 0, 0xc9c9ca);
    f.panel(0, w, 3.85, 4.3, "shade");
  }
  for (const y of [4.3, 8.36]) {
    f.panel(0, w, y, y + 2.64, "side", 0, 0xcacfd2);
    f.panel(0, w, y + 2.64, y + 4.06, "flashing", 0, 0xc7c6c4);
  }
  f.panel(0, w, 12.42, top, "flashing");
}

function library(f, kind) {
  const w = f.length;
  if (kind === "bronzeSide") {
    f.panel(0, w, foot, 4.1, "tower");
    f.panel(0, w, 4.1, 5.97, "three");
    f.panel(0, w, 5.97, 8.48, "four");
    f.panel(0, w, 8.48, 11.61, "curtain");
  } else if (kind === "name") {
    f.bays(0, w, foot, 4.1, 2, 1, "blind");
    f.panel(0, 7.2, 4.1, 5.97, "name");
    f.panel(7.2, w, 4.1, 5.97, "three");
    f.bays(0, w, 5.97, 8.48, 2, 1, "four");
    f.panel(0, 8.58, 8.48, 11.61, "upper");
    f.panel(8.58, w, 8.48, 11.61, "copper");
  } else if (kind === "corner") {
    f.panel(0, 5.93, foot, 4.1, "blind");
    f.bays(5.93, 12.48, foot, 8.48, 1, 2, "tower", -0.56);
    f.deck(5.93, 12.48, 0, -0.56, 8.48, "shade");
    f.bays(12.48, 25.54, foot, 4.1, 3, 1, "gray");
    f.panel(13.7, 19.28, 1.01, 2.35, "sash", 0.042);
    f.panel(20.7, 24.2, 1.01, 2.35, "sash", 0.042);
    f.bays(25.54, w, foot, 12.27, 1, 3, "narrow");
    for (const [a, b, n] of [[0, 5.93, 1], [12.48, 25.54, 2]]) {
      f.bays(a, b, 4.1, 5.97, n, 1, "three");
      f.bays(a, b, 5.97, 8.48, n, 1, "four");
    }
    f.bays(0, 25.54, 8.48, 11.61, 4, 1, "copper");
    f.panel(0, 25.54, 11.61, 12.27, "shade");
    f.box(0, w + 0.1, 12.27, 12.96, 0, 0.51, "flashing");
    f.box(w - 0.81, w + 0.08, foot, 12.32, 0, 0.46, "flashing");
    f.stop(w - 0.81, w + 0.1, 0.4);
  } else {
    f.bays(0, 2.88, foot, 12.27, 1, 3, "tower");
    f.bays(2.88, w, foot, 12.27, 2, 5, "brick");
    f.panel(0, w, 12.27, 12.96, "flashing");
    f.panel(4.48, 11.4, 5.12, 6.61, "ribbonB", 0.044);
    f.panel(4.48, 11.4, 9.12, 10.61, "ribbon", 0.044);
  }
}

function shell(m) {
  const tops = new Map();
  for (const [y, ring] of roofs) {
    m.cap(ring, y);
    for (let i = 0; i < ring.length; ++i) {
      const [x, z] = ring[i], [u, v] = ring[(i + 1) % ring.length];
      tops.set([x, z, u, v].join(), y);
    }
  }
  for (const [y, ring] of roofs) {
    for (let i = 0; i < ring.length; ++i) {
      const [x, z, kind] = ring[i], [u, v] = ring[(i + 1) % ring.length];
      const base = tops.get([u, v, x, z].join()) ?? foot;
      if (base >= y) continue;
      const f = m.face([x, z], [u, v]), w = f.length;
      if (base === foot && kind !== "corner") f.stop(0, w);
      if (kind === "corner") {
        f.stop(0, 5.93);
        f.stop(5.93, 12.48, -0.56);
        f.stop(12.48, w);
        for (const side of [5.93, 12.48]) {
          const a = f.point(side, side < 10 ? 0 : -0.56), b = f.point(side, side < 10 ? -0.56 : 0);
          m.wall(a, b, foot, 8.48, "gray");
          m.collision(a, b);
        }
      }
      if (kind === "bay") bay(f);
      else if (kind === "return") bayReturn(f);
      else if (["well", "vestibule", "towerSide", "tower", "door"].includes(kind)) vestibule(f, kind, base, y);
      else if (["bronzeSide", "name", "corner", "cornerSide"].includes(kind)) library(f, kind);
      else {
        const brick = kind === "brick" || kind === "west";
        f.bays(0, w, base, y - 0.1, Math.ceil(w / 6.5), Math.ceil((y - base) / (brick ? 3.1 : 4.7)), brick ? "brick" : "gray");
        f.panel(0, w, y - 0.1, y, "flashing");
        if (brick && w > 7) {
          for (let h = 1.35; h + 1.55 < y; h += 3.98)
            f.bays(1.23, w - 1.1, h, h + 1.55, Math.ceil(w / 9), 1, h < 4 ? "sash" : "ribbon", 0.037);
        }
        if (w > 18 && base === foot && !brick)
          f.panel(2, 4.96, 0, 3.13, "mechanical", 0.034);
      }
    }
  }
}

function canopy(m) {
  const f = m.face([0, 40], [1, 40]);
  f.deck(7.4, 15.55, -9.1, 3.91, 4.18, "canopy");
  f.deck(7.4, 15.55, 3.91, -9.1, 3.96, "canopy", 0xcacdd3);
  m.wall(f.point(7.4, -9.1), f.point(7.4, 3.91), 3.96, 4.18, "flashing");
  m.wall(f.point(15.55, 3.91), f.point(15.55, 0), 3.96, 4.18, "flashing");
  f.panel(7.4, 15.55, 3.96, 4.18, "flashing", 3.91);
  f.box(15.48, 18.85, 3.88, 4.13, -0.03, 3.84, "flashing", "canopy", true);
  f.box(18.8, 36.54, 3.86, 4.08, 2.47, 3.8, "flashing", "canopy");
  for (const x of [8.05, 14.72])
    f.box(x - 0.074, x + 0.074, 3.78, 4.24, -9.14, 3.98, 0x747f86, 0x8a949d);
  for (const [x, z] of [[8.05, 3.55], [14.72, 3.55], [8.05, -6.32]]) {
    f.box(x - 0.095, x + 0.095, foot, 3.9, z - 0.09, z + 0.09, 0x91979b, 0x929698, true);
    m.collision(f.point(x, z), f.point(x, z), 0.13);
  }
}

function roofPlant(m) {
  const f = m.face([0, 0], [1, 0]);
  for (const [x, z, w, d] of [[-48.5, 13.33, 2.83, 3.61], [-40.82, 9.1, 6.27, 5.32], [-32.65, 9.1, 6.43, 5.32]])
    f.box(x, x + w, 12.9, 14.83, z, z + d, "vent", "duct", true);
  for (const x of [21.65, 34.73, 40.75, 48.81, 56.75])
    f.box(x, x + 1.63, 8.5, 9.74, -31.3, -28.14, "vent", "flashing", true);
  f.box(43.38, 47.82, 8.5, 11.16, -22.74, -14.04, "vent", "duct", true);
}

export function laurelHeights(key, data, group, edges, details, road, path) {
  if (key !== "-10_-5") return data;
  const block = data.b.find(row => wayID(row) === 1335943465);
  if (!block) return data;
  if (!material) {
    const map = texture("art/LaurelHeights");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.76 });
  }
  const walls = [];
  const school = frontageMesh(group, walls, { images, material });
  shell(school);
  canopy(school);
  roofPlant(school);
  const mesh = school.finish("Laurel Heights Secondary School");
  mesh.position.set(-3657, 0, -1843);
  mesh.rotation.y = -angle;
  for (const [x, z, u, v, ...range] of walls) edges.push([...world([x, z]), ...world([u, v]), ...range]);
  return { ...data, b: data.b.filter(row => row !== block) };
}
