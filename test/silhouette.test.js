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
