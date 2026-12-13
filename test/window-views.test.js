import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { levels } from "../src/library-floor.js";
import { axes } from "../src/plan.js";

const { world, library } = await offlineWorld({ withBuildings: ["LIB", "MC"] });
world.group.updateMatrixWorld(true);
const ray = new Raycaster();
ray.layers.enableAll();
function surfaces(names) {
  const set = [];
  for (const g of world.group.children)
    if (names.includes(g.name))
      g.traverseVisible((o) => {
        if (o.isMesh) set.push(o);
      });
  return set;
}

function through(set, eye, end, expected) {
  const target = new Vector3(...end);
  ray.ray.origin.set(...eye);
  ray.far = ray.ray.origin.distanceTo(target);
  ray.ray.direction.subVectors(target, ray.ray.origin).normalize();
  const hits = ray.intersectObjects(set, false);
  const records = hits.map((h) => h.object.userData.surface ?? h.object.name);
  assert.deepEqual(
    records,
    expected,
    "Window ray from " + eye.join(",") + " through " + records.join(","),
  );
  for (const { object, face } of hits) {
    assert.equal(object.material.side, DoubleSide);
    assert.ok(object.material.transparent && object.material.opacity < 0.32);
    assert.ok(!object.material.depthWrite && !object.castShadow);
    // The shader applies the stronger reflection to the exterior only.
    assert.ok(
      face.normal
        .clone()
        .transformDirection(object.matrixWorld)
        .dot(ray.ray.direction) > 0.9,
    );
  }
}
test("Dana Porter keeps all four slot elevations clear above the desks, with one pane at seated and standing height", () => {
  for (const n of [6, 7, 8, 9, 10]) {
    const h = levels[n];
    library.update({ x: 62, z: 190, y: h });
    const set = surfaces(["LIB", "LIB Stacks " + n, "LIB Plate " + n]);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const { point } = axes(62.16, 189.62, a);
      for (let k = -12; k <= 11; k++) {
        const bay = (k + 0.5) * 1.3716;
        const [u, v] = point(bay, 16.75);
        // The side returns of the quiet-study desks project above a
        // seated eye. Start those reveal tests just outside the privacy panel.
        for (const height of [1.239, 1.654]) {
          const [x, z] = point(bay, height === 1.239 ? 15.821 : 15.116);
          through(
            set,
            [x, h + height, z],
            [u, h + height, v],
            ["Porter clear lights"],
          );
        }
      }
    }
  }
});

test("All 36 podium slots per face align with the tower module", () => {
  const set = surfaces(["LIB"]);
  const y = levels[3] + 1.572;
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const { point } = axes(62.16, 189.62, a);
    for (let i = -18; i < 18; i++) {
      const bay = (i + 0.5) * 1.3716;
      const [x, z] = point(bay, 24.125);
      const [u, v] = point(bay, 24.81);
      through(set, [x, y, z], [u, y, v], ["Porter clear lights"]);
    }
  }
});

test("The DP courtyard glazing and the third-floor reading light have no opaque backing", () => {
  for (const [n, x, z, v] of [
    [2, 76.445, 208.756, 211.07],
    [3, 66.9606, 212.67, 214.732],
  ]) {
    const y = levels[n];
    library.update({ x, z, y });
    through(
      surfaces([
        "LIB",
        "LIB Plate " + n,
        n === 2 ? "LIB Foyer" : "LIB Journals",
      ]),
      [x, y + 1.595, z],
      [x, y + 1.595, v],
      ["Porter clear lights"],
    );
  }
});

test("The recessed paths in the Arts Quad remain below DP when ground-level furniture is culled", () => {
  library.update({ x: 63.53, z: 203, y: levels[10] });
  ray.ray.origin.set(63.53, levels[10] + 1.65, 204.62);
  ray.ray.direction.set(-7.41, -32.8, 54.76).normalize();
  ray.far = 67;
  const hits = ray.intersectObjects(surfaces(["LIB Quad surface"]), false);
  assert.ok(hits.length > 0);
  assert.ok(Math.abs(hits[0].point.y) < 0.21);
});

test("The MC south rooms look out across an open porch at seated and standing height", () => {
  const set = surfaces(["MC", "MC 03"]);
  for (const x of [50.42, 73.92]) {
    for (const h of [7.633, 7.961])
      through(set, [x, h, -61.21], [x, h, -56.19], ["MC south vision"]);
  }
});

test("The lightwell next to Comfy is open all the way down to the floor of 2084", () => {
  const set = surfaces(["MC", "MC 03", "MC 02"]);
  for (const x of [43.86, 44.672, 45.798])
    for (const z of [-68.22, -69.267]) {
      ray.ray.origin.set(x, 8, z);
      ray.ray.direction.set(0, -1, 0);
      ray.far = 6;
      const [hit] = ray.intersectObjects(set, false);
      assert.ok(
        hit && Math.abs(hit.point.y - 2.52) < 0.08,
        "Obstruction above 2084 at " + hit?.point.toArray(),
      );
    }
});
