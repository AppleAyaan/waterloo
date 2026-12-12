import test from "node:test";
import assert from "node:assert/strict";
import { Matrix4 } from "three";
import { silhouette } from "../src/silhouette.js";

const wall = {
  vertices: new Uint16Array([
    11, 0, 0, 0, 11, 1000, 0, 0, 11, 1000, 500, 0, 11, 0, 500, 0, 11, 500, 1, 0,
    11, 500, 9, 0,
  ]),
  offset: 1,
  stride: 4,
  indices: new Uint16Array([0, 1, 2, 0, 2, 3, 0, 1, 4, 0, 1, 5]),
  transform: new Matrix4().makeScale(0.002, 0.002, 0.002).setPosition(4, 6, -20)
    .elements,
  color: [80, 70, 60],
  cast: true,
};
test("distant and shadow surfaces keep the winding, tint and metre scale of packed interleaved meshes", () => {
  const { points, lit, rgb, shade } = silhouette([wall]);
  assert.deepEqual(
    [...points.slice(0, 12)],
    [4, 6, -20, 6, 6, -20, 6, 7, -20, 4, 7, -20],
  );
  assert.deepEqual([...rgb.slice(0, 6)], [80, 70, 60, 80, 70, 60]);
  assert.deepEqual([...lit], [0, 1, 2, 0, 2, 3]);
  assert.deepEqual([...shade], [0, 1, 2, 0, 2, 3, 0, 1, 4]);
});
test("adjoining primitives retain their own transforms, triangles and casting flags", () => {
  const other = {
    ...wall,
    cast: false,
    transform: new Matrix4()
      .makeScale(0.002, 0.002, 0.002)
      .setPosition(25, 26, 27).elements,
  };
  const { points, lit, shade } = silhouette([wall, other]);
  assert.equal(lit.length, 12);
  assert.deepEqual([...points.slice(lit[6] * 3, lit[6] * 3 + 3)], [25, 26, 27]);
  assert.equal(shade.length, 9);
});

test("phone shadows keep the same wall and leave sub-texel bevels out of the depth pass", () => {
  const { lit, shade, points } = silhouette([wall], true);
  assert.deepEqual([...lit], [0, 1, 2, 0, 2, 3]);
  assert.deepEqual([...shade], [...lit]);
  assert.equal(points.length, 12);
});
test("shadow partitions retain every index and enclose complete slab triangles at the cell boundaries", () => {
  const offset = (x) => ({
    ...wall,
    transform: new Matrix4().makeScale(0.04, 0.04, 0.04).setPosition(x, 0, -0.8)
      .elements,
  });
  const { chunks, shade, points } = silhouette(
    Array.from({ length: 2701 }, (_, i) => offset(-40 + (i % 3) * 52)),
  );
  assert.equal(chunks.length, 7 * 5);
  assert.equal(shade.length, 2701 * 12);
  let cursor = 0;
  for (let i = 0; i < chunks.length; i += 7) {
    const end = chunks[i];
    assert.equal(end % 3, 0);
    assert.ok(end > cursor);
    for (; cursor < end; cursor++)
      for (let j = 0; j < 3; j++) {
        const n = points[shade[cursor] * 3 + j];
        assert.ok(n >= chunks[i + 1 + j] && n <= chunks[i + 4 + j]);
      }
  }
  assert.equal(cursor, shade.length);
});

test("a streamed phone mesh keeps every shadow triangle without a second colour pass", async () => {
  const { compactShadow } = await import("../src/silhouette.js");
  const { MeshoptSimplifier } =
    await import("three/addons/libs/meshopt_simplifier.module.js");
  await MeshoptSimplifier.ready;
  const input = [wall, wall, { ...wall, cast: false }];
  const full = silhouette(input, true);
  const depth = silhouette(input, true, true);
  compactShadow(
    depth,
    MeshoptSimplifier.generatePositionRemap(depth.points, 3),
  );
  assert.equal(depth.rgb.length + depth.lit.length, 0);
  assert.equal(depth.points.length, 12);
  const xyz = ({ shade, points }) =>
    Array.from(shade, (i) => points.slice(i * 3, i * 3 + 3));
  assert.deepEqual(xyz(depth), xyz(full));
});
