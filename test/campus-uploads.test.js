import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import {
  BufferGeometry,
  BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Matrix4,
} from "three";
import { campusUploads } from "../src/campus-uploads.js";
import {
  packBuilding,
  unpackBuilding,
  packetLimit,
} from "../src/campus-packets.js";
import { baseOf, models } from "../src/model-list.js";

// A proxy draw should never put the untransformed model at world origin.
function submit(queue, limit = Infinity) {
  for (const item of queue.group.children.slice(0, limit)) {
    const before = item.geometry.drawRange.count;
    item.onBeforeRender();
    assert.equal(item.geometry.drawRange.count, 0);
    item.onAfterRender();
    assert.equal(item.geometry.drawRange.count, before);
  }
  queue.finish();
}
function building(count) {
  const g = new Group(),
    material = new MeshStandardMaterial();
  for (let i = 0; i < count; i++) {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(9), 3),
    );
    geometry.setIndex([0, 1, 2]);
    g.add(new Mesh(geometry, material));
  }
  return g;
}

test("A turn keeps the distant shell until the entire next model is resident", () => {
  const a = building(5),
    b = building(2);
  const q = campusUploads({ maxBytes: 84, maxParts: 4 });
  const first = q.stage(a, (x) => x),
    second = q.stage(b, (x) => 9 - x);
  q.begin(0);
  assert.equal(q.group.children.length, 2);
  assert.equal(q.group.children[0].geometry, a.children[0].geometry);
  submit(q, 1);
  assert.equal(first.ready, false);
  q.begin(8);
  assert.equal(q.group.children[0].geometry, b.children[0].geometry);
  submit(q);
  assert.ok(second.ready && !first.ready);
  q.begin(0);
  assert.equal(q.group.children[0].geometry, a.children[1].geometry);
  submit(q);
  assert.equal(first.ready, false);
  q.begin(0);
  submit(q);
  assert.ok(first.ready);
  q.begin(0);
  assert.equal(q.group.children.length, 0);
});
test("Shader warmup never adds a waiting mesh to the frame and cancelled loads are discarded", async () => {
  const q = campusUploads();
  const a = building(3);
  let done,
    calls = 0;
  const ticket = q.stage(a, () => 2);
  const prepare = () => {
    calls++;
    return new Promise((resolve) => {
      done = resolve;
    });
  };
  q.begin(0, prepare);
  q.finish();
  await Promise.resolve();
  q.begin(0, prepare);
  assert.equal(calls, 1);
  assert.equal(q.group.children.length, 0);
  q.finish();
  a.userData.retired = true;
  done();
  await new Promise((resolve) => setImmediate(resolve));
  q.begin(0, prepare);
  assert.equal(q.group.children.length, 0);
  assert.equal(ticket.ready, false);
});

test("The plaza worker preserves every triangle and interleaved vertex while bounding first uploads", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const bytes = await readFile("public/art/West.glb");
  const { scene } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    "",
  );
  const [x, z] = models.West;
  const origin = [x, baseOf("West"), z];
  const packed = packBuilding(scene, origin);
  const { scene: out } = unpackBuilding(
    structuredClone(packed.surfaces, { transfer: packed.transfer }),
  );
  out.position.fromArray(origin);
  out.updateMatrixWorld(true);
  const translation = new Matrix4().makeTranslation(...origin);
  let chunk = 0;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    let k = 0;
    for (; k < g.index.count;) {
      const item = out.children[chunk++];
      assert.equal(item.material.name, o.material.name);
      assert.ok(
        item.matrixWorld.equals(
          new Matrix4().multiplyMatrices(translation, o.matrixWorld),
        ),
      );
      assert.equal(item.material.side, o.material.side);
      const target = item.geometry;
      let upload = target.index.array.byteLength;
      for (const name of Object.keys(g.attributes)) {
        const a = g.attributes[name],
          b = target.attributes[name];
        upload += b.array.byteLength;
        assert.equal(b.itemSize, a.itemSize);
        assert.equal(b.normalized, a.normalized);
        const step = a.data?.stride ?? a.itemSize;
        for (let i = 0; i < target.index.count; i++) {
          const left = g.index.array[k + i] * step + (a.offset ?? 0),
            right = target.index.array[i] * b.itemSize;
          for (let j = 0; j < b.itemSize; j++)
            if (a.array[left + j] !== b.array[right + j])
              assert.fail(
                o.material.name + " changed " + name + " at " + (i + k),
              );
        }
      }
      assert.ok(upload <= packetLimit);
      k += target.index.count;
    }
    assert.equal(k, g.index.count);
  });
  assert.equal(out.children.length, chunk);
});

test("Changing districts detaches immediately but does not delete a pending WebGL program", async () => {
  const q = campusUploads(),
    root = building(3);
  const world = new Group();
  world.add(root);
  let disposeCount = 0,
    complete;
  const ticket = q.stage(root, () => 0);
  q.begin(
    null,
    () =>
      new Promise((done) => {
        complete = done;
      }),
  );
  await Promise.resolve();
  const dispose = (removed) => {
    assert.equal(removed, root);
    disposeCount++;
  };
  q.retire(root, dispose);
  q.retire(root, dispose);
  assert.equal(root.parent, null);
  assert.equal(disposeCount, 0);
  q.begin(null);
  assert.equal(q.group.children.length, 0);
  complete();
  await new Promise(setImmediate);
  assert.equal(disposeCount, 1);
  assert.equal(ticket.ready, false);
  const next = building(2);
  q.retire(next, (o) => assert.equal(o, next));
  assert.ok(next.userData.retired);
});
