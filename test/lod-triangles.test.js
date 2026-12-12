import assert from "node:assert/strict";
import test from "node:test";
import { uniqueTriangles } from "../src/lod-triangles.js";

test("a reduced lamp retains one skin across UV and normal splits", () => {
  const representatives = Uint32Array.of(0, 1, 2, 3, 2, 0, 1);
  const input = Uint32Array.of(5, 4, 6, 1, 2, 0, 2, 0, 1, 0, 1, 5, 3, 4, 5);
  assert.deepEqual(
    [...uniqueTriangles(input, representatives)],
    [5, 4, 6, 3, 4, 5],
  );
});
test("nearby separate faces and the original winding survive", () => {
  const input = Uint32Array.of(2, 0, 1, 3, 4, 5, 0, 2, 4);
  assert.deepEqual(
    [...uniqueTriangles(input, Uint32Array.of(0, 1, 2, 3, 4, 5))],
    [2, 0, 1, 3, 4, 5, 0, 2, 4],
  );
});
