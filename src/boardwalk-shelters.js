import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { atBoardwalk } from "./boardwalk-plan.js";
import { boardwalk330, medical, thorndale } from "./boardwalk-shelter-seats.js";

const images = {
  white: [29, 0, 3, 3], alu: [12, 10, 4, 4], steel: [8, 14, 4, 4],
  dark: [12, 14, 4, 4], pane: [16, 14, 6, 8], arch: [0, 22, 8, 8],
  slats: [16, 26, 12, 4], trash: [28, 22, 4, 4], lamp: [26, 5, 6, 3],
};
let aluminium, glass;

function bench(f, d) {
  const box = (l, r, y, top, back, front, skin) =>
    f.box(l, r, y, top, d + back, d + front, skin, skin, true);
  box(-0.92, 0.92, 0.419, 0.474, -0.201, 0.22, "slats");
  box(-0.92, 0.92, 0.645, 0.808, -0.244, -0.204, "steel");
  for (const a of [-0.66, 0.66]) {
    box(a - 0.088, a + 0.088, 0.012, 0.04, -0.177, 0.191, "steel");
    box(a - 0.046, a + 0.046, 0.037, 0.423, -0.107, 0.117, "alu");
    box(a - 0.023, a + 0.023, 0.375, 0.766, -0.23, -0.171, "alu");
  }
  for (const a of [-0.901, -0.305, 0.305, 0.901]) {
    box(a - 0.014, a + 0.014, 0.634, 0.662, -0.213, 0.161, "alu");
    box(a - 0.012, a + 0.012, 0.46, 0.647, 0.127, 0.154, "alu");
  }
  f.stop(-0.75, 0.75, d, 0.222, -0.04, 0.81);
}

// The white three- and four-bay Thorndale canopies have a shallower
// crown than the curved five-bay roof outside 330 The Boardwalk.
function canopy(mesh, f, bays, half, depth, eave, rise, post) {
  const rim = eave - 0.034;
  f.box(-half, half, eave - 0.119, rim, -depth, -post + 0.066, "alu", "steel", true);
  f.box(-half, half, eave - 0.119, rim, post - 0.066, depth, "alu", "steel", true);
  const ribs = [-half];
  for (let j = 1; j < bays; j++) {
    const u = half * (2 * j / bays - 1);
    ribs.push(u - 0.026, u + 0.026);
  }
  ribs.push(half);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (2 * i / n - 1) * depth, b = (2 * (i + 1) / n - 1) * depth;
    const y = eave + rise * Math.sin(i * Math.PI / n);
    const h = eave + rise * Math.sin((i + 1) * Math.PI / n);
    const l = f.point(-half, a), r = f.point(half, a);
    const q = f.point(-half, b), p = f.point(half, b);
    for (let j = 1; j < ribs.length; j++) {
      const u = ribs[j - 1], v = ribs[j];
      mesh.quad(f.point(u, a), f.point(u, b), f.point(v, b), f.point(v, a),
        [y, h], [h, y], j % 2 ? "arch" : "steel");
    }
    mesh.quad(r, p, q, l, [y - 0.035, h - 0.035], [h - 0.035, y - 0.035], "arch");
    mesh.wall(l, q, [y - 0.035, h - 0.035], [h, y], "alu");
    mesh.wall(p, r, [h - 0.035, y - 0.035], [y, h], "alu");
  }
  f.panel(-half, half, rim, eave, "alu", depth);
  f.panel(half, -half, rim, eave, "alu", -depth);
}

function shelter(mesh, panels, stop) {
  const { point, depth, id } = stop;
  const f = mesh.face(point(0, 0), point(1, 0));
  bench(f, depth);
  if (stop === medical) return;
  const wide = stop === boardwalk330;
  const bays = wide ? 5 : id === 3904 ? 3 : 4;
  const half = wide ? 2.025 : id === 3904 ? 1.676 : 2.327;
  const end = half - 0.131, d = wide ? 0.705 : 0.624;
  const eave = wide ? 2.249 : 2.235;
  const top = eave - 0.107;
  for (const u of [-end, end]) {
    for (const v of [-d, d]) {
      f.box(u - 0.039, u + 0.039, 0.013, top, v - 0.039, v + 0.039, "alu", "alu", true);
      f.box(u - 0.081, u + 0.081, 0.012, 0.04, v - 0.081, v + 0.081, "steel", "steel", true);
    }
    const a = point(u, -d), b = point(u, d);
    panels.wall(a, b, 0.156, top, "pane");
    mesh.collision(a, b, 0.049, -0.04, top);
    f.box(u - 0.007, u + 0.007, 1.127, 1.152, -d + 0.032, d - 0.032, 0xdcbc49, 0xdcbc49, true);
    f.box(u - 0.028, u + 0.028, top - 0.035, top + 0.031, -d + 0.012, d - 0.012, "alu", "alu", true);
  }
  for (let j = 1; j < bays; j++) {
    const u = end * (2 * j / bays - 1);
    f.box(u - 0.017, u + 0.017, 0.146, top, -d - 0.022, -d + 0.022, "alu", "alu", true);
  }
  panels.wall(point(-end, -d), point(end, -d), 0.156, top, "pane");
  f.box(-end + 0.037, end - 0.037, 1.127, 1.152, -d - 0.007, -d + 0.007, 0xdcbc49, 0xdcbc49, true);
  f.stop(-end, end, -d, 0.044, -0.04, top);
  canopy(mesh, f, bays, half, wide ? 1.059 : 0.82, eave, wide ? 0.295 : 0.136, d);
  if (wide) {
    f.box(-0.872, 0.872, top - 0.038, top - 0.008, -d - 0.249, -d - 0.081, "steel", "lamp", true);
  }
}

function bin(mesh, u, v, side) {
  const f = mesh.face(atBoardwalk(u, v), atBoardwalk(u, v - side));
  f.box(-0.263, 0.263, 0.013, 0.971, -0.253, 0.253, "trash", "dark", true);
  f.box(-0.281, 0.281, 0.967, 1.008, -0.269, 0.269, "steel", "steel", true);
  f.stop(-0.076, 0.076, 0, 0.275, -0.04, 1.01);
}

function cluster(group, edges, details, name, centre, stops) {
  const mesh = frontageMesh(group, edges, { images, material: aluminium });
  const panels = frontageMesh(group, edges, { images, material: glass });
  for (const stop of stops) shelter(mesh, panels, stop);
  if (stops === thorndale) {
    bin(mesh, 122.11, -728.76, 1);
    bin(mesh, 150.61, -724.85, -1);
  }
  const body = mesh.finish(name);
  const panes = panels.finish(name + " glazing");
  if (panes) panes.castShadow = false;
  const [x, z] = centre;
  details.push((p, phone) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    body.visible = d < (phone ? 120 : 220) ** 2;
    if (panes) panes.visible = d < (phone ? 65 : 130) ** 2;
  });
}

export function boardwalkShelters(key, group, edges, details) {
  if (key !== "-8_5" && key !== "-8_6") return;
  if (!aluminium) {
    const map = texture("art/Frederick");
    map.flipY = false;
    aluminium = new MeshStandardMaterial({ map, roughness: 0.53, metalness: 0.21, vertexColors: true });
    glass = new MeshStandardMaterial({
      map, roughness: 0.23, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true,
    });
  }
  if (key === "-8_5") {
    cluster(group, edges, details, "Thorndale bus shelters", atBoardwalk(136, -732), thorndale);
    cluster(group, edges, details, "Medical Centre bench", medical.point(0, 0), [medical]);
  } else {
    cluster(group, edges, details, "330 The Boardwalk bus shelter", boardwalk330.point(0, 0), [boardwalk330]);
  }
}
