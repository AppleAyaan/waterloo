import * as T from "three";
import { PI, textures as t } from "./build";

// A turned lever, its shank and return. Cross-sections follow the
// bend. Both hands use the same casting, rotated about its spindle.
function latchSet() {
  const points = [],
    indices = [];
  const profile = [
    [0, 0, 0],
    [0, 0.048, 0],
    [0.008, 0.058, PI / 4],
    [0.018, 0.064, PI / 2],
    [0.102, 0.064, PI / 2],
    [0.116, 0.058, 0.75 * PI],
    [0.122, 0.047, PI],
    [0.122, 0.034, PI],
  ];
  for (const [i, [x, z, a]] of profile.entries()) {
    for (let j = 0; j < 5; j++) {
      const angle = (2 * PI * j) / 5;
      const r = 0.012 * Math.cos(angle);
      points.push(
        x + r * Math.cos(a),
        0.013 * Math.sin(angle),
        z - r * Math.sin(a),
      );
      if (i) {
        const p = (i - 1) * 5 + j,
          q = (i - 1) * 5 + ((j + 1) % 5);
        indices.push(p, q, p + 5, q, q + 5, p + 5);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const leverMesh = latchSet();
const rose = new T.CylinderGeometry(0.035, 0.035, 0.012, 9);
export function handle(b, x, y, z, angle, hand, metal = 0xb8b4ab) {
  b.shape(rose, x, y, z, 1, 1, 1, metal, angle, PI / 2, 0, t.zinc);
  b.shape(
    leverMesh,
    x,
    y,
    z,
    1,
    1,
    1,
    metal,
    angle,
    0,
    hand > 0 ? 0 : PI,
    t.zinc,
  );
}

// A sealed, non-public room front. x,z lie at the finished wall face.
// Leave a real clear gap of width × height in the surrounding wall.
// Doors providing passage use hingedLeaves and their own collision.
export function roomFront(b, x, z, angle, opts = {}) {
  const {
    width = 1.013,
    height = 2.159,
    inset = 0.092,
    hand = -1,
    paint = 0x174264,
    metal = 0xaba99f,
    frame = 0x314555,
    kick = true,
    exit = false,
    room,
    finish = t.painted,
  } = opts;
  const left = Math.cos(angle),
    front = Math.sin(angle);
  const at = (u, d) => [x + left * u + front * d, z - front * u + left * d];
  const box = (u, y, d, w, h, f, c, m) => {
    const [a, v] = at(u, d);
    b.box(a, y, v, w, h, f, c, angle, 0, 0, m);
  };
  const inside = width - 0.101;
  const leaf = inside - 0.011;
  const top = height - 0.062;
  // The stop and the surrounding cavity provide the two shadow lines.
  for (const side of [-1, 1]) {
    box(
      (side * (width - 0.05)) / 2,
      height / 2,
      -inset / 2,
      0.05,
      height,
      inset + 0.051,
      frame,
      t.painted,
    );
    box(
      (side * (width - 0.098)) / 2,
      top / 2,
      0.004,
      0.011,
      top,
      0.019,
      frame,
      t.painted,
    );
  }
  box(
    0,
    height - 0.027,
    -inset / 2,
    inside,
    0.054,
    inset + 0.052,
    frame,
    t.painted,
  );
  box(0, top / 2, -inset - 0.048, inside + 0.017, top + 0.013, 0.031, 0x151819);
  box(0, top / 2 + 0.007, -inset, leaf, top - 0.015, 0.047, paint, finish);
  if (kick)
    box(0, 0.123, 0.027 - inset, leaf - 0.023, 0.194, 0.009, metal, t.zinc);
  if (exit) {
    box(0, 0.996, 0.062 - inset, leaf - 0.109, 0.078, 0.076, 0x494947, t.zinc);
    box(
      hand * 0.012,
      0.996,
      0.103 - inset,
      leaf - 0.206,
      0.049,
      0.018,
      metal,
      t.zinc,
    );
  } else {
    const [a, v] = at(-hand * (leaf / 2 - 0.089), 0.029 - inset);
    handle(b, a, 0.988, v, angle, hand, metal);
  }
  if (room) {
    const [a, v] = at(-hand * (width / 2 + 0.217), 1e-2);
    b.sign(a, 1.512, v, 0.303, 0.123, angle, room, "#19232e");
  }
  return { at, leaf, top };
}
