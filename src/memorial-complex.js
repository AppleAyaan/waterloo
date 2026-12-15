import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";
import { arena, civic } from "./memorial-complex-arena.js";
import { pavilion } from "./memorial-complex-pavilion.js";
import { swimplex } from "./memorial-complex-pool.js";
import { mainEntrance } from "./memorial-complex-entrance.js";

const images = {
  white: [31, 31, 1, 1],
  entry: [0, 0, 13, 8],
  blue: [13, 0, 9, 8],
  court: [22, 0, 10, 8],
  entryB: [0, 8, 7, 6],
  entryC: [7, 8, 7, 6],
  entryD: [14, 8, 7, 6],
  pavilion: [21, 8, 11, 6],
  identity: [0, 14, 14, 6],
  skin: [14, 14, 9, 6],
  base: [23, 14, 9, 6],
  gold: [0, 20, 8, 5],
  emerald: [8, 20, 8, 5],
  smoke: [16, 20, 8, 5],
  stone: [24, 20, 8, 5],
  pv: [0, 25, 6, 4],
  roof: [6, 25, 8, 4],
  vent: [14, 25, 4, 4],
  garage: [18, 25, 6, 4],
  red: [24, 25, 5, 4],
  service: [29, 25, 3, 4],
  metal: [0, 29, 4, 3],
  cement: [4, 29, 4, 3],
  tread: [8, 29, 4, 3],
  wood: [12, 29, 4, 3],
  canada: [16, 29, 5, 3],
  ontario: [21, 29, 5, 3],
  city: [26, 29, 5, 3],
};

// Metres along the arena's west and south axes, from the 2018 Lake Erie survey.
const x = 447,
  z = 1038,
  angle = 0.0719,
  base = -6.2;
const { point } = axes(x, z, angle);
let material;

function parts(mesh, edges) {
  function stop(a, b, h = 14, r = 0.04) {
    edges.push([...point(...a), ...point(...b), r, base - 2, base + h]);
  }
  function wall(a, b, y, h, skin, n = 1, rows = 1, tint) {
    mesh.face(a, b).bays(0, Math.hypot(b[0] - a[0], b[1] - a[1]), y, h, n, rows, skin, 0, tint);
  }
  function side(a, b, h, skin = "base", y = -1.48, n = 1) {
    wall(a, b, y, h, skin, n);
    if (y < 0.21) stop(a, b, h);
  }
  function deck(l, t, r, b, h, skin = "roof", n = 1, m = 1) {
    const dx = (r - l) / n,
      dz = (b - t) / m;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = l + i * dx,
          v = t + j * dz;
        mesh.quad([u, v + dz], [u + dx, v + dz], [u + dx, v], [u, v], h, h, skin);
      }
  }
  function block(l, t, r, b, y, h, skin, cap = "roof", closed = false) {
    const f = mesh.face([l, t], [r, t]);
    f.panel(0, r - l, y, h, skin, b - t);
    f.panel(r - l, 0, y, h, skin);
    mesh.wall([l, t], [l, b], y, h, skin);
    mesh.wall([r, b], [r, t], y, h, skin);
    deck(l, t, r, b, h, cap);
    if (closed) deck(l, b, r, t, y, skin);
  }
  return { ...mesh, side, stop, run: wall, deck, block };
}

export function memorialComplex(key, data, group, edges) {
  if (key !== "1_2") return data;
  if (!material) {
    const map = texture("art/MemorialComplex");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.68, vertexColors: true });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const kit = parts(mesh, edges);
  arena(kit);
  civic(kit);
  swimplex(kit);
  mainEntrance(kit);
  pavilion(kit);
  const object = mesh.finish("Waterloo Memorial Recreation Complex");
  object.position.set(x, base, z);
  object.rotation.y = angle;
  object.updateMatrix();
  object.matrixAutoUpdate = false;
  const b = data.b.filter((row) => {
    const id = wayID(row);
    return id !== 2010276651 && id !== 2394353913;
  });
  return { ...data, b };
}
