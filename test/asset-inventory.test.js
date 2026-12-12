import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mipPixels,
  inspectGlb,
  webpDimensions,
  inventory,
} from "../scripts/asset-inventory.mjs";
import { models } from "../src/model-list.js";
import { volumes } from "../src/light-zones.js";

test("All registered building LODs and light fields are paired with the shipped geometry", () => {
  const { meshes, distant, fields } = inventory();
  for (const name of Object.keys(models)) {
    const full = meshes.find((m) => m.name === "art/" + name + ".glb");
    const reduced = distant.find(
      (m) => m.name === "mobile/art/" + name + ".distant",
    );
    assert.ok(full?.triangles > 0 && reduced?.triangles > 0, name);
    assert.equal(
      Object.values(full.materials).reduce((n, s) => n + s, 0),
      full.triangles,
    );
  }
  assert.deepEqual(
    fields.map((f) => f.name).sort(),
    Object.keys(volumes)
      .map((k) => "art/" + k + ".volume")
      .sort(),
  );
});
test("Shared vertices, instances and a separate car LOD are counted independently", () => {
  const info = {
    scenes: [{ nodes: [0] }, { name: "distance", nodes: [1] }],
    nodes: [
      {
        mesh: 0,
        extensions: {
          EXT_mesh_gpu_instancing: { attributes: { TRANSLATION: 2 } },
        },
      },
      { mesh: 1 },
    ],
    meshes: [
      {
        primitives: [
          { attributes: { POSITION: 0 }, indices: 1 },
          { attributes: { POSITION: 0 }, indices: 1 },
        ],
      },
      { primitives: [{ attributes: { POSITION: 0 }, mode: 5 }] },
    ],
    accessors: [{ count: 5 }, { count: 9 }, { count: 6 }],
  };
  const body = Buffer.from(JSON.stringify(info));
  const header = Buffer.alloc(20);
  header.write("glTF");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(body.length + 20, 8);
  header.writeUInt32LE(body.length, 12);
  header.write("JSON", 16);
  const mesh = inspectGlb("example", Buffer.concat([header, body]));
  assert.equal(mesh.triangles, 36);
  assert.equal(mesh.vertices, 5);
  assert.equal(mesh.alternates[0].triangles, 3);
});
test("Mip counts include the final 1×1 texel even on long non-power-of-two textures", () => {
  assert.equal(mipPixels(6, 3), 18 + 3 + 1);
  assert.equal(mipPixels(1, 5), 5 + 2 + 1);
  assert.throws(() => webpDimensions(Buffer.alloc(32)), /WebP/);
});
