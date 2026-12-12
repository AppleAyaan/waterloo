import { test } from "node:test";
import assert from "node:assert/strict";
import { markDepth, outside, sunlight } from "../scripts/exposed.mjs";
import { shadowGrid, sunDirection } from "../src/daylight.js";
import { Vector3 } from "three";

const xy = [0, 0, 0, 0, 4, 0, 4, 0, 0];
test("nearest back surface wins regardless of submission order and forward faces", () => {
  const coords = [
    ...xy,
    ...xy.map((v, i) => (i % 3 === 2 ? 1 : v)),
    ...xy.map((v, i) => (i % 3 === 2 ? 2 : v)),
  ];
  for (const indices of [
    [0, 1, 2, 3, 4, 5, 6, 8, 7],
    [6, 8, 7, 3, 4, 5, 0, 1, 2],
  ]) {
    let mask = new Uint8Array(3);
    markDepth(coords, indices, mask, [0, 0, 1], 0.5, true);
    assert.deepEqual([...mask], [0, 1, 0]);
    mask.fill(0);
    markDepth(coords, indices, mask, [0, 0, 1], 0.5);
    assert.equal(mask[indices[0] === 6 ? 0 : 2], 1);
    assert.equal(mask[1], 0);
  }
});

test("a tilted plane and flat plane each keep their exposed part", () => {
  const points = [
    ...xy,
    0,
    0,
    2,
    0,
    4,
    2,
    4,
    0,
    -2,
    10,
    0,
    0,
    10,
    4,
    0,
    14,
    0,
    0,
  ];
  const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 2, 2, 1];
  let mask = new Uint8Array(4);
  markDepth(points, indices, mask, [0, 0, 1], 0.1, true);
  assert.deepEqual([...mask], [1, 1, 1, 0]);
});

test("physical sun uses both fixed texel lattices and keeps original indices", () => {
  const z = new Vector3(...sunDirection).normalize();
  const x = new Vector3(z.z, 0, -z.x).normalize();
  const y = z.clone().cross(x);
  const points = [];
  for (const phone of [true, false]) {
    const { span, resolution } = shadowGrid(phone);
    const pitch = (span * 2) / resolution;
    const at = (phone ? 13.5 : -17.5) * pitch;
    for (const depth of [-2, 2])
      for (const [u, v] of [
        [-0.01, -0.01],
        [-0.01, 0.02],
        [0.02, -0.01],
      ]) {
        points.push(
          ...x
            .clone()
            .multiplyScalar(at + u)
            .addScaledVector(y, at + v)
            .addScaledVector(z, depth)
            .toArray(),
        );
      }
  }
  const ids = Array.from({ length: 12 }, (_, i) => i);
  sunlight(points, ids);
  assert.deepEqual(ids, [3, 4, 5, 9, 10, 11]);
});

test("both elevations and a horizontal ledge survive the exterior bake", () => {
  const ids = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  outside(
    [
      ...xy,
      ...xy.map((n, i) => (i % 3 === 2 ? 2 : n)),
      0,
      5,
      0,
      5,
      5,
      0,
      5,
      5,
      4,
    ],
    ids,
  );
  assert.deepEqual(ids, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
});
