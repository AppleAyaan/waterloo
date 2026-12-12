// Header in 32-bit words, little endian. Positions are local to a
// building. Each vertex is shared across all faces of the same finish.
// No normals or UVs are required by the distant flat-shaded material.
const magic = 0x31445755; // UWD1
const headerBytes = 16 * 4;
export function packDistance({
  lower,
  upper,
  scale,
  positions,
  colours,
  solid,
  glass,
  hash,
}) {
  const count = positions.length / 3;
  const Index = count < 65535 ? Uint16Array : Uint32Array;
  const start = (headerBytes + 9 * count + 3) & ~3;
  const bytes = new ArrayBuffer(
    start + (solid.length + glass.length) * Index.BYTES_PER_ELEMENT,
  );
  new Uint32Array(bytes, 0, 4).set([magic, count, solid.length, glass.length]);
  new Float32Array(bytes, 16, 7).set([...lower, ...upper, scale]);
  new Uint8Array(bytes, 44, 20).set(hash);
  new Uint16Array(bytes, headerBytes, positions.length).set(positions);
  new Uint8Array(bytes, headerBytes + 6 * count, colours.length).set(colours);
  const ids = new Index(bytes, start);
  ids.set(solid);
  ids.set(glass, solid.length);
  return bytes;
}
export function unpackDistance(bytes) {
  const [format, count, walls, windows] = new Uint32Array(bytes, 0, 4);
  const Index = count < 65535 ? Uint16Array : Uint32Array;
  const start = (headerBytes + 9 * count + 3) & ~3;
  if (
    format !== magic ||
    !count ||
    walls % 3 ||
    windows % 3 ||
    bytes.byteLength !== start + (walls + windows) * Index.BYTES_PER_ELEMENT
  )
    throw new Error("Invalid distant building mesh");
  const info = new Float32Array(bytes, 16, 7);
  const indices = new Index(bytes, start);
  return {
    lower: info.subarray(0, 3),
    upper: info.subarray(3, 6),
    scale: info[6],
    hash: new Uint8Array(bytes, 44, 20),
    positions: new Uint16Array(bytes, headerBytes, count * 3),
    colours: new Uint8Array(bytes, headerBytes + 6 * count, count * 3),
    solid: indices.subarray(0, walls),
    glass: indices.subarray(walls),
  };
}
