import {
  BufferGeometry,
  Float32BufferAttribute,
  Uint16BufferAttribute,
} from "three";

// Sweep the bridge, rims and temples in the portrait's bind coordinates.
export function eyewear({ sex, glasses }, low) {
  const metal = [],
    shade = [],
    pairs = [],
    discs = [];
  const segments = low ? 12 : 32,
    sides = low ? 4 : 8;
  const y = sex ? 0.74 : 0.746,
    rx = glasses === 1 ? 0.0245 : 0.027;
  const ry = glasses === 1 ? 0.0245 : glasses === 4 ? 0.022 : 0.018;
  const r = glasses === 1 ? 0.00135 : glasses === 2 ? 0.0018 : 0.00255;
  const power = glasses === 1 ? 1 : glasses === 3 ? 0.82 : 0.57;
  const curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), power);
  function sweep(path) {
    const first = metal.length / 3;
    for (const [i, point] of path.entries()) {
      const [x, y, z, dx, dy, temple] = point;
      for (let j = 0; j < sides; j++) {
        const a = (Math.PI * 2 * j) / sides;
        const uRadius = r * Math.cos(a),
          vRadius = r * Math.sin(a);
        // Lateral sections run along Z, with their cross-section in XY.
        metal.push(
          x + dx * uRadius,
          y + (temple ? vRadius : dy * uRadius),
          z + (temple ? 0 : vRadius),
        );
        if (!i) continue;
        const u = first + i * sides + j,
          v = first + i * sides + ((j + 1) % sides);
        pairs.push(u - sides, v - sides, u, u, v - sides, v);
      }
    }
  }
  for (const s of [-1, 1]) {
    const ring = [];
    const first = shade.length / 3;
    shade.push(s * 0.034, y, 0.105);
    for (let j = 0; j <= segments; j++) {
      const a = (Math.PI * 2 * j) / segments;
      const x = s * (0.034 + rx * curve(Math.cos(a))),
        h = y + ry * curve(Math.sin(a));
      const z = 0.109 - 0.009 * (Math.abs(x) / 0.062) ** 2;
      ring.push([x, h, z, s * Math.cos(a), Math.sin(a), 0]);
      shade.push(x, h, z);
      if (j) discs.push(first, first + j, first + j + 1);
    }
    sweep(ring);
    sweep([
      [s * (0.034 + rx), y, 0.101, s, 0, 1],
      [s * 0.069, y, 0.081, s, 0, 1],
      [s * 0.079, y - 0.003, 0.015, s, 0, 1],
      [s * 0.079, y - 0.012, -0.018, s, 0, 1],
    ]);
  }
  sweep([
    [-(0.034 - rx), y + 0.003, 0.109, 0, 1, 0],
    [0, y + 0.007, 0.111, 0, 1, 0],
    [0.034 - rx, y + 0.003, 0.109, 0, 1, 0],
  ]);
  function make(points, index) {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(points, 3));
    g.setAttribute(
      "uv",
      new Uint16BufferAttribute(
        new Uint16Array((points.length / 3) * 2),
        2,
        true,
      ),
    );
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }
  return [make(metal, pairs), glasses === 4 ? make(shade, discs) : null];
}
