import {
  ClampToEdgeWrapping,
  CylinderGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Build, PI, texture, textures as t } from "./build.js";
import { axes } from "./plan.js";
import { pane } from "./door-joinery.js";

export const plaster = 0xdbd9d2,
  graphite = 0x27272c,
  nickel = 0xbdbab2,
  charcoal = 0x393438,
  quarter = PI / 2;
const cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.157);
const orb = new SphereGeometry(0.5, 12, 8);
const lamp = new CylinderGeometry(0.296, 0.5, 1, 18, 1, true);
const finishes = {};
const views = new Map();

export function finish() {
  if (!finishes.oak) {
    finishes.oak = new MeshStandardMaterial({
      map: texture("art/white_maple_veneer-Diffuse"),
      roughness: 0.5,
    });
    finishes.stone = new MeshStandardMaterial({
      map: t.marble.map,
      roughness: 0.245,
      metalness: 0.115,
    });
    finishes.fabric = new MeshStandardMaterial({
      map: t.broadloom.map,
      roughness: 0.94,
      normalMap: t.broadloom.normalMap,
    });
    finishes.fabric.normalScale.setScalar(0.23);
    finishes.leather = new MeshStandardMaterial({
      roughness: 0.39,
      normalMap: t.broadloom.normalMap,
    });
    finishes.leather.normalScale.setScalar(0.064);
  }
  return finishes;
}

export class Interior extends Build {
  layout = [];
  seats = [];
  actions = [];
  constructor(w, d, h, material) {
    super(Infinity);
    this.w = w;
    this.d = d;
    this.h = h;
    this.walls.rect(0, 0, w, d);
    if (material) this.tile(-w / 2, -d / 2, w / 2, d / 2, material);
    this.box(0, h + 0.07, 0, w, 0.14, d, 0xf3f1ec);
  }
  tile(l, n, r, s, material, y = 0) {
    this.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      material,
    );
  }
  block(x, z, w, d, high = false) {
    this.layout.push([x, z, w, d]);
    this.walls.rect(x, z, w, d, high);
  }
  partition(l, n, r, s, color = plaster, h = this.h, mat) {
    const x = (l + r) / 2,
      z = (n + s) / 2;
    this.box(x, h / 2, z, r - l, h, s - n, color, 0, 0, 0, mat);
    this.block(x, z, r - l, s - n, true);
  }
  downlight(x, z, h = this.h) {
    this.pole(x, h - 0.009, z, 0.131, 0.018, nickel, 0, 0, 0, t.zinc);
    this.pole(x, h - 0.02, z, 0.097, 0.006, 0xfff2dd, 0, 0, 0, t.lit);
  }
  frame(x, z, angle = 0) {
    const { point } = axes(x, z, angle);
    const xyz = (u, y, v) => {
      const [x, z] = point(u, v);
      return [x, y, z];
    };
    const box = (u, y, v, w, h, d, c, m, rx = 0) =>
      this.box(...xyz(u, y, v), w, h, d, c, angle, rx, 0, m);
    const shape = (g, u, y, v, w, h, d, c, m, rx = 0, rz = 0) =>
      this.shape(g, ...xyz(u, y, v), w, h, d, c, angle, rx, rz, m);
    return {
      point,
      box,
      shape,
      pad: (...args) => shape(cushion, ...args),
      oval: (...args) => shape(orb, ...args),
      shade: (...args) => shape(lamp, ...args),
      pole: (u, y, v, dia, h, c, m, rx = 0, rz = 0) =>
        this.pole(...xyz(u, y, v), dia, h, c, angle, rx, rz, m),
      tube: (a, b, dia, c) => this.tube(xyz(...a), xyz(...b), dia, c),
      glass: (u, y, v, w, h, m = t.insideGlass, c = 0xffffff) =>
        pane(this, ...xyz(u, y, v), w, h, m, c, angle),
      contact: (u, v, w, d, y = 0.006) =>
        this.contact(...point(u, v), w, d, y, angle),
      block: (u, v, w, d, high) => {
        const swap = Math.abs(Math.sin(angle)) > 0.5;
        this.block(...point(u, v), swap ? d : w, swap ? w : d, high);
      },
      seat: (u, y, v, stand) => {
        const [x, z] = point(u, v);
        this.seats.push({
          x,
          y,
          z,
          angle,
          id: "ICON/" + this.seats.length,
          approach: [...point(u, stand), 0],
        });
      },
      decal: (u, y, v, w, h, draw, px) =>
        this.panel(...xyz(u, y, v), w, h, angle, draw, px),
    };
  }
  // A local panoramic bake of the game's Phillip Street and campus meshes
  // keeps the outdoor scene asleep while the player looks out of a window.
  outlook(view, angle = 0) {
    if (!views.has(view)) {
      const map = texture("art/ICON-" + view);
      map.wrapS = map.wrapT = ClampToEdgeWrapping;
      views.set(
        view,
        new MeshBasicMaterial({
          map,
          toneMapped: false,
        }),
      );
    }
    const radius = view === "street" ? 36 : 118;
    const position = (u, v) => {
      const lon = angle + ((u - 0.5) * 7 * PI) / 6,
        lat = (v - 0.5) * PI;
      const d = radius * Math.cos(lat);
      return [
        Math.sin(lon) * d,
        Math.sin(lat) * radius + 1.6,
        -Math.cos(lon) * d,
      ];
    };
    for (let i = 0; i < 42; i++) {
      for (let j = 0; j < 36; j++) {
        const a = i / 42,
          b = (i + 1) / 42,
          l = j / 36,
          r = (j + 1) / 36;
        const uv = [
          [a, l],
          [b, l],
          [b, r],
          [a, r],
        ];
        this.face(
          uv.map((p) => position(...p)),
          views.get(view),
          uv,
        );
      }
    }
  }
  room(start, entrance, liftStart) {
    const { walls, actions, seats, layout, w, d, h } = this;
    const group = this.finish();
    for (const mesh of group.children) mesh.castShadow = false;
    return {
      group,
      walls,
      actions,
      seats,
      layout,
      w,
      d,
      start,
      entrance,
      liftStart,
      eyeCeiling: Math.min(2.7, h - 0.32),
    };
  }
}

export function glazing(frame, x, w, h, divisions, door = false) {
  const { box, glass } = frame;
  const head = door ? 2.315 : h - 0.114;
  const sill = door ? 0.041 : 0.121;
  box(x, (head + h) / 2, 0, w, h - head, 0.124, plaster);
  box(x, sill / 2, 0, w, sill, 0.123, 0x6b6560);
  glass(x, (head + sill) / 2, 0, w, head - sill);
  for (let i = 0; i <= divisions; i++) {
    const u = x + (i / divisions - 0.5) * (w - 0.046);
    box(u, (sill + head) / 2, 0, 0.046, head - sill, 0.092, graphite);
    box(
      u - 0.013,
      (sill + head) / 2,
      0.049,
      0.009,
      head - sill,
      0.006,
      0x646268,
    );
  }
  for (const y of [sill + 0.025, head - 0.024, ...(door ? [] : [0.691])])
    box(x, y, 0, w - 0.045, 0.048, 0.086, graphite);
  if (!door) {
    box(x, head - 0.099, 0.067, w - 0.052, 0.189, 0.021, 0xdad5ca);
    box(x, head - 0.204, 0.069, w - 0.046, 0.021, 0.028, 0x9c958a);
  }
}
