import { DoubleSide, MeshStandardMaterial } from "three";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const bearing = -Math.atan2(0.512, 1);
const shelters = [
  axes(1074.957, -4290.874, bearing + Math.PI),
  axes(1080.449, -4309.172, bearing),
];

export function marketSeatNear(x, z, y) {
  if (z > -4289 || z < -4312 || x < 1072 || x > 1083 || Math.abs(y) > 0.2) return;
  const i = z < -4300 ? 1 : 0;
  const frame = shelters[i];
  const [u, v] = frame.local(x, z);
  const j = Math.round(u / 0.61);
  if (Math.abs(j) > 1 || v < 0.1 || v > 0.88) return;
  const [sx, sz] = frame.point(j * 0.61, -0.314);
  return {
    id: "Farmers Market/" + i + "/" + (j + 1),
    x: sx, y: 0.485, z: sz, angle: frame.angle, approach: [x, z, y],
  };
}

let metal, glass;
const images = { white: [0, 0, 1, 1] };
const profile = [
  [-0.735, 2.317], [-0.472, 2.452], [-0.194, 2.508], [0.194, 2.508],
  [0.472, 2.452], [0.735, 2.317],
];

export function marketShelters(group, edges, details) {
  metal ??= new MeshStandardMaterial({ vertexColors: true, roughness: 0.54, metalness: 0.32 });
  glass ??= new MeshStandardMaterial({
    color: 0x8cabb2, roughness: 0.22, transparent: true, opacity: 0.26,
    depthWrite: false, side: DoubleSide, forceSinglePass: true,
  });
  const frame = frontageMesh(group, edges, { images, material: metal });
  const panels = frontageMesh(group, edges, { images, material: glass });
  const enamel = 0x394045, silver = 0xbac0bf;
  for (const { point } of shelters) {
    const { box, stop } = frame.face(point(0, 0), point(1, 0));
    for (const u of [-1.304, 1.304]) {
      for (const v of [-0.607, 0.607])
        box(u - 0.035, u + 0.035, 0.014, 2.23, v - 0.035, v + 0.035, enamel, enamel, true);
      const a = point(u, -0.58), b = point(u, 0.58);
      panels.wall(a, b, 0.187, 2.205, 0xffffff);
      frame.collision(a, b, 0.06, -0.1, 2.33);
      for (const h of [0.18, 1.02])
        box(u - 0.026, u + 0.026, h, h + 0.044, -0.576, 0.576, silver, enamel, true);
    }
    for (const u of [-0.431, 0.431])
      box(u - 0.024, u + 0.024, 0.02, 2.221, -0.634, -0.58, enamel, enamel, true);
    panels.wall(point(-1.279, -0.607), point(1.279, -0.607), 0.19, 2.21, 0xffffff);
    stop(-1.287, 1.287, -0.607, 0.041, -0.1, 2.33);
    for (const h of [0.181, 1.02])
      box(-1.27, 1.27, h, h + 0.048, -0.629, -0.583, enamel, enamel, true);
    for (const u of [-0.72, 0.72]) {
      box(u - 0.051, u + 0.051, 0.015, 0.398, -0.424, -0.204, enamel, enamel, true);
      box(u - 0.042, u + 0.042, 0.398, 0.443, -0.495, -0.127, silver, silver, true);
    }
    for (const v of [-0.504, -0.404, -0.304, -0.204])
      box(-0.934, 0.934, 0.443, 0.485, v, v + 0.082, silver, silver, true);
    stop(-0.883, 0.883, -0.314, 0.196, -0.1, 0.466);

    box(-1.427, 1.427, 2.204, 2.297, -0.735, 0.735, silver, enamel, true);
    for (let i = 1; i < profile.length; i++) {
      const [a, y] = profile[i - 1], [b, h] = profile[i];
      const l = point(-1.427, a), r = point(1.427, a);
      const q = point(-1.427, b), p = point(1.427, b);
      frame.quad(l, q, p, r, [y, h], [h, y], 0x626b70);
      frame.wall(l, q, 2.297, [h, y], enamel);
      frame.wall(p, r, 2.297, [y, h], enamel);
    }
    frame.wall(point(-1.427, 0.735), point(1.427, 0.735), 2.297, 2.317, enamel);
    frame.wall(point(1.427, -0.735), point(-1.427, -0.735), 2.297, 2.317, enamel);
  }
  const structure = frame.finish("Farmers Market Road shelters");
  const glazing = panels.finish("Market windbreaks");
  glazing.castShadow = false;
  details.push((p, phone) => {
    const d = (p.x - 1078) ** 2 + (p.z + 4300) ** 2;
    structure.visible = d < (phone ? 140 : 240) ** 2;
    glazing.visible = d < (phone ? 65 : 130) ** 2;
  });
}
