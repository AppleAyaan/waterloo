import * as T from "three";
import { Walls } from "./motion";
export const PI = Math.PI;
export const mid = (p) =>
  p.reduce(([x, z], [u, v]) => [x + u / p.length, z + v / p.length], [0, 0]);
export const bounds = (p) =>
  [0, 1].flatMap((i) => [
    Math.min(...p.map((v) => v[i])),
    Math.max(...p.map((v) => v[i])),
  ]);
let seed = 19237;
export function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
export function canvas(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 4;
  return tx;
}
const cube = new T.BoxGeometry(),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  mat = new T.MeshStandardMaterial({ roughness: 0.77 }),
  white = 0xffffff;
const temp = new T.Object3D();
export const texture = (name) => {
  const t = new T.TextureLoader().load("/" + name + ".webp");
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
export const textures = {};
export function prepare() {
  for (const [id, n, scale] of [
    ["tile", "granite_tile_02", 3.6],
    ["grass", "grass_ground", 6],
    ["road", "asphalt_02", 6],
    ["path", "concrete_pavement", 4],
    ["stone", "concrete_wall_004", 5],
    ["brick", "red_brick_03", 3],
  ]) {
    textures[id] = new T.MeshStandardMaterial({
      map: texture(n),
      roughness: 0.91,
      side: T.DoubleSide,
    });
    textures[id].userData.scale = scale;
  }
  textures.grass.color.set(0xa9d27e);
  textures.tile.roughness = 0.49;
  const env = texture("ballawley_park");
  env.mapping = T.EquirectangularReflectionMapping;
  textures.glass = new T.MeshStandardMaterial({
    envMap: env,
    color: 0x8cacbc,
    metalness: 0.72,
    roughness: 0.102,
    envMapIntensity: 1.04,
    side: T.DoubleSide,
  });
  textures.atrium = textures.glass.clone();
  textures.atrium.transparent = true;
  textures.atrium.opacity = 0.58;
  textures.atrium.depthWrite = false;
  textures.water = new T.MeshStandardMaterial({
    color: 0x526f65,
    metalness: 0.45,
    roughness: 0.26,
    side: T.DoubleSide,
  });
  textures.metal = new T.MeshStandardMaterial({
    roughness: 0.32,
    metalness: 0.52,
  });
  textures.plain = new T.MeshStandardMaterial({ side: T.DoubleSide });
}
export class Build {
  group = new T.Group();
  walls = new Walls();
  instances = new Map();
  faces = new Map();
  constructor(size = 120) {
    this.size = size;
  }
  key(x, z) {
    return Math.floor(x / this.size) + "," + Math.floor(z / this.size);
  }
  shape(g, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0, m = mat) {
    const key = this.key(x, z) + "/" + g.id + "/" + m.id;
    if (!this.instances.has(key)) this.instances.set(key, { g, m, list: [] });
    temp.position.set(x, y, z);
    temp.rotation.set(rx, ry, rz, "YXZ");
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    this.instances.get(key).list.push([temp.matrix.clone(), color]);
  }
  box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0, m) {
    this.shape(cube, x, y, z, w, h, d, c, ry, rx, rz, m);
  }
  pole(x, y, z, d, h, c, ry = 0, rx = 0, rz = 0) {
    this.shape(cyl, x, y, z, d, h, d, c, ry, rx, rz);
  }
  line(a, b, y, w, h, c, m) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    this.box(
      (a[0] + b[0]) / 2,
      y,
      (a[1] + b[1]) / 2,
      Math.hypot(dx, dz),
      h,
      w,
      c,
      -Math.atan2(dz, dx),
      0,
      0,
      m,
    );
  }
  tube(a, b, d, c) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)),
      e = new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          v.clone().normalize(),
        ),
        "YXZ",
      );
    this.pole(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      d,
      v.length(),
      c,
      e.y,
      e.x,
      e.z,
    );
  }
  face(p, m, uv, index = [0, 1, 2, 0, 2, 3]) {
    const key = this.key(p[0][0], p[0][2]) + "/" + m.id;
    if (!this.faces.has(key))
      this.faces.set(key, { m, pos: [], uv: [], idx: [] });
    let f = this.faces.get(key),
      n = f.pos.length / 3;
    f.idx.push(...index.map((i) => i + n));
    for (let i = 0; i < p.length; i++) {
      f.pos.push(...p[i]);
      f.uv.push(
        uv[i][0] / (m.userData.scale || 1),
        uv[i][1] / (m.userData.scale || 1),
      );
    }
  }
  floor(p, h, m) {
    if (p.length < 3) return;
    const pts = p.map(([x, z]) => new T.Vector2(x, z));
    this.face(
      p.map(([x, z]) => [x, h, z]),
      m,
      p,
      T.ShapeUtils.triangulateShape(pts, []).flat(),
    );
  }
  wall(a, b, base, h, m) {
    const [x, z] = a,
      [u, v] = b,
      w = Math.hypot(u - x, v - z);
    this.face(
      [
        [x, base, z],
        [u, base, v],
        [u, base + h, v],
        [x, base + h, z],
      ],
      m,
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
    );
  }
  panel(x, y, z, w, h, rot, draw, px = 512) {
    const map = canvas(px, Math.max(48, Math.round((px * h) / w)), draw);
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        alphaTest: 0.15,
        side: T.DoubleSide,
      }),
    );
    mesh.rotation.y = rot;
    mesh.position.set(x, y, z);
    this.group.add(mesh);
    return mesh;
  }
  sign(x, y, z, w, h, rot, label, bg = "#191d21", fg = "#fff") {
    this.panel(x, y, z, w, h, rot, (g, W, H) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
      g.fillStyle = fg;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "bold " + H * 0.6 + "px Arial";
      g.fillText(label, W / 2, H * 0.52, W * 0.92);
    });
  }
  finish() {
    for (const { g, m, list } of this.instances.values()) {
      const mesh = new T.InstancedMesh(g, m, list.length);
      list.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, new T.Color(color ?? white));
      });
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    for (const { m, pos, uv, idx } of this.faces.values()) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, m);
      mesh.castShadow = ![
        textures.grass,
        textures.path,
        textures.road,
        textures.water,
      ].includes(m);
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
    this.instances.clear();
    this.faces.clear();
    return this.group;
  }
}
