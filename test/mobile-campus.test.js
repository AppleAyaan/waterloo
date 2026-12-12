import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { models } from "../src/model-list.js";
import { packDistance, unpackDistance } from "../src/distant-mesh.js";
import { buildingCache, planDistance } from "../src/building-cache.js";
test("distant campus uses the same local origin with every index and height in bounds", () => {
  for (const name of Object.keys(models)) {
    const bytes = gunzipSync(
      readFileSync("public/mobile/art/" + name + ".distant"),
    );
    const mesh = unpackDistance(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    );
    assert.ok(mesh.scale > 0 && mesh.scale < 0.004, name);
    assert.ok(mesh.solid.length > 0, name);
    assert.ok(mesh.sun.length > 0, name);
    assert.equal(mesh.positions.length, mesh.colours.length, name);
    const count = mesh.positions.length / 3;
    for (const ids of [mesh.solid, mesh.glass, mesh.sun])
      assert.ok(
        ids.every((i) => i < count),
        name,
      );
    assert.ok(
      mesh.positions.every(
        (n, i) =>
          mesh.lower[i % 3] + mesh.scale * n <= mesh.upper[i % 3] + 0.003,
      ),
      name,
    );
  }
});
test("distant index ranges support both small and large buildings without a copy", () => {
  for (const length of [5, 65540]) {
    const data = {
      positions: new Uint16Array(length * 3),
      colours: new Uint8Array(length * 3),
      lower: [-2, -1, 0],
      upper: [2, 4, 6],
      scale: 0.001,
      solid: [0, 4, length - 2],
      glass: [0, 1, length - 1],
      sun: [1, 0, length - 3],
      hash: new Uint8Array(20),
    };
    const bytes = packDistance(data),
      m = unpackDistance(bytes);
    assert.equal(m.positions.buffer, bytes);
    assert.deepEqual([...m.solid], data.solid);
    assert.deepEqual([...m.glass], data.glass);
    assert.deepEqual([...m.sun], data.sun);
    assert.equal(m.sun.buffer, bytes);
    assert.throws(() => unpackDistance(bytes.slice(0, bytes.byteLength - 1)));
  }
});
test("diagonal façades keep full detail at both ends without capturing the parking lot corner", () => {
  const d = planDistance(
    [0, 100, 1000, 1000, 200, 0, 100, 300, 1000, 1000, 0, 100],
    0.1,
    15,
    -3,
  );
  assert.ok(d({ x: 15, z: 97 }) < 1e-8);
  assert.ok(d({ x: 115, z: -3 }) < 1e-8);
  assert.ok(d({ x: 15, z: -3 }) > 70);
  assert.ok(d({ x: 65, z: 47 }) < 1e-8);
});
const mock = () => {
  const names = ["DC", "Plaza", "STC", "QNC", "E7"];
  const entries = names.map((code, i) => ({
    code,
    distance: (p) => Math.abs(p.x - i * 180),
  }));
  const retired = [],
    attached = [],
    wanted = [],
    requests = [];
  let time = 0,
    warnings = 0;
  const cache = buildingCache(entries, {
    load: ({ code }) =>
      new Promise((resolve, reject) => {
        wanted.push(code);
        requests.push({
          ok: () => resolve({ code }),
          fail: () => reject(Error("unavailable")),
        });
      }),
    release: (m) => retired.push(m.code),
    attach: (e, m) => attached.push(m.code),
    warn: () => warnings++,
    clock: () => time,
  });
  return {
    cache,
    entries,
    wanted,
    retired,
    attached,
    requests,
    advance: () => {
      time += 5000;
    },
    warnings: () => warnings,
  };
};
test("fast travel discards late arrivals and limits concurrent downloads", async () => {
  const { cache, wanted, retired, attached, requests } = mock();
  cache.step({ x: 0 });
  cache.step({ x: 180 });
  cache.step({ x: 360 });
  cache.step({ x: 540 });
  assert.deepEqual(wanted, ["DC", "Plaza"]);
  requests[0].ok();
  requests[1].ok();
  await new Promise((r) => setImmediate(r));
  assert.deepEqual(wanted, ["DC", "Plaza", "QNC"]);
  assert.deepEqual(retired, ["DC", "Plaza"]);
  requests[2].ok();
  await cache.settle();
  assert.deepEqual(attached, ["QNC"]);
});
test("local detail survives a short reversal and the map keeps a single preview", async () => {
  const { cache, wanted, retired, attached, requests } = mock();
  cache.step({ x: 0 });
  requests[0].ok();
  await cache.settle();
  cache.step({ x: 60 });
  cache.step({ x: 38 });
  assert.deepEqual(wanted, ["DC"]);
  cache.previewPlace({ id: "STC", x: 359 });
  requests[1].ok();
  await cache.settle();
  cache.previewPlace({ id: "Plaza", x: 185 });
  assert.deepEqual(retired, ["STC"]);
  requests[2].ok();
  await cache.settle();
  cache.step({ x: 188 });
  assert.deepEqual(retired, ["STC", "DC"]);
  assert.deepEqual(attached, ["DC", "STC", "Plaza"]);
});
test("a network error retries on approach without per-frame requests", async () => {
  const { cache, requests, attached, wanted, warnings, advance } = mock();
  cache.step({ x: 359 });
  requests[0].fail();
  await cache.settle();
  for (let i = 0; i < 50; i++) cache.step({ x: 359 });
  assert.deepEqual(wanted, ["STC"]);
  assert.deepEqual(attached, []);
  assert.equal(warnings(), 1);
  advance();
  cache.step({ x: 361 });
  requests[1].ok();
  await cache.settle();
  assert.deepEqual(attached, ["STC"]);
});
