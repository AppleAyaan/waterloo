// Combine static building surfaces for the sun and the far side of campus.
// Work exclusively from the final packed triangles. No inferred floor plates,
// filled windows or alternative building footprints.
export function silhouette(parts) {
  const positions = [],
    colours = [],
    lit = [],
    shade = [];
  for (const {
    vertices,
    indices,
    offset,
    stride,
    transform: m,
    color,
    cast,
  } of parts) {
    const ids = new Int32Array(vertices.length / stride).fill(-1);
    function resolve(i) {
      if (ids[i] >= 0) return ids[i];
      const a = i * stride + offset,
        x = vertices[a],
        y = vertices[a + 1],
        z = vertices[a + 2];
      const k = positions.length / 3;
      positions.push(
        m[0] * x + m[4] * y + m[8] * z + m[12],
        m[1] * x + m[5] * y + m[9] * z + m[13],
        m[2] * x + m[6] * y + m[10] * z + m[14],
      );
      colours.push(...color);
      return (ids[i] = k);
    }
    // The exported mesh is uniformly quantized. Measure the altitude of
    // each triangle in world metres without losing precision to its origin.
    const scale = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * stride + offset,
        b = indices[i + 1] * stride + offset,
        c = indices[i + 2] * stride + offset;
      const x = vertices[b] - vertices[a],
        y = vertices[b + 1] - vertices[a + 1],
        z = vertices[b + 2] - vertices[a + 2];
      const u = vertices[c] - vertices[a],
        v = vertices[c + 1] - vertices[a + 1],
        w = vertices[c + 2] - vertices[a + 2];
      const nx = y * w - z * v,
        ny = z * u - x * w,
        nz = x * v - y * u;
      const area2 = (nx * nx + ny * ny + nz * nz) * scale * scale;
      const longest =
        scale *
        Math.max(
          x * x + y * y + z * z,
          u * u + v * v + w * w,
          (x - u) ** 2 + (y - v) ** 2 + (z - w) ** 2,
        );
      // Keep the joints smaller than a texel in the near shadow map. In
      // the distant view retain long slender mullions and horizontal fins.
      const sun = cast && area2 > 0.003 ** 2 && area2 > 0.009 ** 2 * longest;
      const view = area2 > 0.048 ** 2 && area2 > 0.031 ** 2 * longest;
      if (!view && !sun) continue;
      const x0 = resolve(indices[i]),
        x1 = resolve(indices[i + 1]),
        x2 = resolve(indices[i + 2]);
      if (view) lit.push(x0, x1, x2);
      if (sun) shade.push(x0, x1, x2);
    }
  }
  const Index = positions.length / 3 < 65535 ? Uint16Array : Uint32Array;
  return {
    points: new Float32Array(positions),
    rgb: new Uint8Array(colours),
    lit: new Index(lit),
    shade: new Index(shade),
  };
}
