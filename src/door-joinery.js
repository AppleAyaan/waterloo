import * as T from "three";
import { canvas, textures as t } from "./build";

// A sealed unit reads as one reflective surface at walking distance. Drawing
// both sides of a glass box doubles its tint and makes the edge shimmer.
const sheet = new T.PlaneGeometry();
export function pane(
  build,
  x,
  y,
  z,
  w,
  h,
  glass,
  colour = 0xffffff,
  rotation = 0,
) {
  build.shape(sheet, x, y, z, w, h, 1, colour, rotation, 0, 0, glass);
}

// One open-ended, chamfered extrusion, shared by vertical and horizontal
// sections. The cut ends seat in the neighbouring rail or jamb.
function extrusion() {
  const profile = [
    [-0.46, -0.5],
    [0.46, -0.5],
    [0.5, -0.44],
    [0.5, 0.44],
    [0.46, 0.5],
    [-0.46, 0.5],
    [-0.5, 0.44],
    [-0.5, -0.44],
  ];
  const vertices = [],
    indices = [];
  for (let i = 0; i < profile.length; i++) {
    const [x, z] = profile[i],
      [u, v] = profile[(i + 1) % profile.length];
    const k = vertices.length / 3;
    vertices.push(x, -0.5, z, x, 0.5, z, u, 0.5, v, u, -0.5, v);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const section = extrusion();
export function rail(build, x, y, z, w, h, d, colour) {
  const upright = w < h;
  build.shape(
    section,
    x,
    y,
    z,
    Math.min(w, h),
    Math.max(w, h),
    d,
    colour,
    0,
    0,
    upright ? 0 : Math.PI / 2,
    t.zinc,
  );
}

// Adhesive vinyl sits on the glass. Cutouts write depth before the glazing
// pass so a distant pane cannot pull a nearer sticker behind it.
export function vinyl(w, h, draw) {
  return new T.MeshStandardMaterial({
    map: canvas(w, h, draw),
    alphaTest: 0.45,
    side: T.DoubleSide,
    roughness: 0.49,
  });
}
