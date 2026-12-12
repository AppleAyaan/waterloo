import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";

const sites = ["STC", "B2"];
const { world } = await offlineWorld({ withBuildings: sites });
world.group.updateMatrixWorld(true);
const meshes = new Map();
for (const group of world.group.children) {
  if (!sites.includes(group.name)) continue;
  const set = [];
  group.traverse((o) => {
    if (o.isMesh) set.push(o);
  });
  meshes.set(group.name, set);
}

// Trace across the complete wall depth, including the inner lining and
// exterior rainscreen. A box used as a pane produces two hits here.
function view(code, x, y, z, endX, endZ, endY = y) {
  const origin = new Vector3(x, y, z);
  const path = new Vector3(endX, endY, endZ).sub(origin);
  const far = path.length();
  const ray = new Raycaster(origin, path.normalize(), 0.001, far);
  ray.layers.enableAll();
  const hits = ray.intersectObjects(meshes.get(code), false);
  const where = code + " from " + origin.toArray().join(", ");
  assert.deepEqual(
    hits.map(({ object }) => object.userData.surface),
    ["Science vision"],
    where,
  );
  const [{ object, face }] = hits;
  assert.equal(object.material.side, DoubleSide);
  assert.ok(object.material.transparent && object.material.opacity < 0.25);
  assert.ok(!object.material.depthWrite && !object.castShadow);
  const normal = face.normal.clone().transformDirection(object.matrixWorld);
  assert.ok(normal.dot(ray.ray.direction) > 0.9, where);
}

test("STC public corridors look through the west cassettes, lab return and south stair", () => {
  view("STC", -15.9, 5.68, 56.695, -19, 56.695);
  view("STC", -15.9, 9.76, 56.198, -19, 56.198);
  view("STC", -15.8, 9.77, 57.924, -19, 57.924);
  view("STC", 1.47, 9.62, 64.47, 1.47, 68);
  view("STC", 33.591, 9.61, 84.09, 33.591, 87.7);
  view("STC", 44.502, 5.62, 82, 44.502, 95.2);
});

test("STC commons, clerestories and both sides of the Needles Hall link", () => {
  for (const y of [1.24, 1.72]) view("STC", -4.42, y, 68, -6, 71);
  for (const y of [5.265, 5.689]) {
    view("STC", -3.614, y, 68, -5.194, 71);
    view("STC", 20.43, y, 83.94, 20.43, 89);
  }
  view("STC", -11.57, 9.61, 75.88, -6.79, 78.78);
  view("STC", -11.57, 9.61, 75.88, -15.79, 72.88);
  view("STC", -18.657, 5.747, 47.72, -26, 47.72);
  view("STC", 4.915, 5.739, 51.48, 4.915, 48.47);
  view("STC", 18.501, 9.95, 46.92, 18.501, 46.92, 13.19);
  view("STC", 44.483, 5.62, 73.903, 44.483, 73.903, 13.19);
});

test("Biology 2 has windows above Ring Road and the Quantum Nano Centre bridge", () => {
  for (const z of [27.21, 27.77, 28.881, 29.357]) {
    for (const y of [5.68, 9.64]) view("B2", -25.78, y, z, -29, z);
  }
  for (const x of [37.501, 38.087, 38.648])
    view("B2", x, 9.56, 22.076, x, 18.43);
  for (const side of [34.1, 42.1])
    view("B2", 38.127, 5.717, 13.283, side, 13.283);
});
