import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import {
  bridgeLevel,
  pacLevel,
  pacLink,
  studentDoors,
  union,
} from "../src/student-floor.js";

const sites = ["STC", "B2", "QNC", "C2", "SLC"];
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
function view(code, x, y, z, endX, endZ, endY = y, finish = "Science vision") {
  const origin = new Vector3(x, y, z);
  const path = new Vector3(endX, endY, endZ).sub(origin);
  const far = path.length();
  const ray = new Raycaster(origin, path.normalize(), 0.001, far);
  ray.layers.enableAll();
  const hits = ray.intersectObjects(meshes.get(code), false);
  const where = code + " from " + origin.toArray().join(", ");
  assert.deepEqual(
    hits.map(({ object }) => object.userData.surface),
    [finish],
    where,
  );
  const [{ object, face }] = hits;
  assert.equal(object.material.side, DoubleSide);
  assert.ok(object.material.transparent && object.material.opacity < 0.25);
  assert.ok(!object.material.depthWrite && !object.castShadow);
  const normal = face.normal.clone().transformDirection(object.matrixWorld);
  assert.ok(normal.dot(ray.ray.direction) > 0.9, where);
}

test("STC cassettes, stair landings, teaching labs and the Porter entrance", () => {
  view("STC", -15.9, 6.899, 56.459, -19, 56.459);
  view("STC", -15.9, 11.285, 56.149, -19, 56.149);
  view("STC", -15.9, 15.744, 57.483, -19, 57.483);
  for (const y of [11.217, 15.645]) {
    view("STC", 4.195, y, 70.125, 4.195, 72);
    view("STC", 15.46, y, 76.183, 15.46, 78.814);
    view("STC", 24.814, y, 82.157, 24.814, 85.695);
    view("STC", 30.862, y, 84.279, 30.862, 87.564);
  }
  view("STC", 22.984, 20.115, 82.157, 22.984, 85.695);
  view("STC", 44.502, 6.946, 85.94, 44.502, 95.2);
  view("STC", -18.629, 6.986, 49.282, -25, 49.282);
});
test("STC commons, clerestories and both sides of the Needles Hall link", () => {
  for (const y of [1.24, 1.72]) view("STC", -4.42, y, 68, -6, 71);
  for (const y of [6.521, 6.938]) {
    view("STC", -3.614, y, 68, -5.194, 71);
    view("STC", 20.43, y, 83.94, 20.43, 89);
  }
  view("STC", -11.57, 11.227, 75.88, -6.79, 78.78);
  view("STC", -11.57, 11.227, 75.88, -15.79, 72.88);
  view("STC", 5.028, 6.986, 47.69, 5.028, 44.47);
  view("STC", 18.501, 9.95, 43.14, 18.501, 43.14, 14.193);
  view("STC", 44.483, 6.762, 73.903, 44.483, 73.903, 14.193);
});

test("Biology 2 has windows above Ring Road and the Quantum Nano Centre bridge", () => {
  for (const z of [26.574, 27.086, 27.694, 28.214]) {
    for (const y of [5.68, 9.64]) view("B2", -25.78, y, z, -29, z);
  }
  for (const x of [37.501, 38.087, 38.648])
    view("B2", x, 1.674, 19.408, x, 16.24);
  for (const y of [1.67, 5.615, 9.58])
    for (const z of [31.594, 33.089, 34.586])
      view("B2", 36.011, y, z, 37.588, z);
  for (const side of [34.1, 42.1])
    view("B2", 38.127, 5.717, 13.283, side, 13.283);
});

test("QNC has clear study windows at both eye levels and skylights between the trusses", () => {
  for (const y of [1.23, 1.71, 5.22, 5.72]) {
    for (const z of [-26.66, -18.93, -2.936, 6.18])
      view("QNC", 38.72, y, z, 42.817, z);
  }
  view("QNC", -14.32, 1.76, -31.456, -14.32, -31.456, 12.81);
  view("QNC", 12.79, 5.666, -32.423, 12.79, -32.423, 11.335);
});

test("QNC vestibules, upper gallery and bridge landings have single outward panes", () => {
  view("QNC", 40.306, 1.61, 3.495, 40.306, 5.749);
  view("QNC", 40.306, 1.61, 6.022, 40.306, 8.921);
  view("QNC", 40.396, 5.61, 6.022, 40.396, 8.921);
  for (const x of [36.827, 34.097]) view("QNC", x, 1.641, -40.336, x, -44.47);
  view("QNC", 39.583, 1.63, -32.52, 39.583, -36.898);
  for (const z of [-47.355, -50.554]) view("QNC", 36.51, 5.715, z, 39.821, z);
  view("QNC", 38.665, 5.715, -37.868, 45.19, -37.868);
  for (const x of [-25.487, -22.476])
    view("QNC", x, 1.604, -52.016, x, -56.889);
  view("QNC", -24.706, 1.621, -36.131, -29.229, -36.131);
  view("QNC", -24.706, 6.007, -34.197, -29.229, -34.197);
});

test("QNC east hangers have three top spans alternating with the two below", () => {
  for (const [y, row] of [
    [31.09, 0],
    [26.844, 1],
  ]) {
    for (const [i, z] of [-3.247, -8.827, -14.28, -19.817, -25.326].entries()) {
      const ray = new Raycaster(
        new Vector3(42.241, y, z),
        new Vector3(-1, 0, 0),
        0.01,
        1.11,
      );
      ray.layers.enableAll();
      const hits = ray.intersectObjects(meshes.get("QNC"), false);
      assert.equal(
        hits.some(({ object }) => object.userData.surface === "Steel enamel"),
        i % 2 === row,
      );
    }
  }
});

test("The MC approach sees the garden through the projecting glazed corner", () => {
  const ray = new Raycaster(
    new Vector3(36.61, 5.715, -37.868),
    new Vector3(1, 0, 0),
    0.01,
    8.58,
  );
  ray.layers.enableAll();
  const hits = ray.intersectObjects(meshes.get("QNC"), false);
  assert.deepEqual(
    hits.map(({ object }) => object.userData.surface),
    ["Clear interior glazing", "Science vision"],
  );
  assert.ok(hits.every(({ object }) => object.material.transparent));
});

test("The Rock Garden main path, pergola and QNC study frontage remain walkable", () => {
  walkBothWays(world.walls, [
    [45.39, -40.69],
    [57.79, -27.16],
    [62.61, -21.83],
    [68.14, -15.86],
    [76.14, -7.14],
    [82.87, 0.21],
  ]);
  walkBothWays(world.walls, [
    [53.65, -12.7],
    [62.61, -21.83],
    [66.02, -25.31],
  ]);
  walkBothWays(world.walls, [
    [44.15, -38.74],
    [44.15, 5],
    [44.78, 9.95],
  ]);
});

test("Rock Garden specimens retain the colours assigned to their stone faces", () => {
  const boulders = meshes
    .get("QNC")
    .find((part) => part.userData.surface === "Garden specimens");
  assert.ok(boulders?.material.vertexColors);
  const palette = boulders.geometry.attributes.color;
  assert.ok(palette);
  let warm = false;
  let cool = false;
  for (let i = 0; i < palette.count && !(warm && cool); i++) {
    const delta = palette.getX(i) - palette.getZ(i);
    if (delta > 0.12) warm = true;
    if (delta < -0.12) cool = true;
  }
  assert.ok(warm && cool);
});

test("C2 west windows follow the three different sill levels and the upper turn towards Davis", () => {
  for (const y of [-0.917, 3.146, 7.17])
    for (const z of [-81.119, -84.14]) view("C2", 105.26, y, z, 102, z);
  view("C2", 152.341, 7.181, -83.209, 152.341, -86.218);
});

test("C2 entrance screens and both levels of the Earth Sciences bridge face outside", () => {
  for (const x of [142.351, 143.179, 146.741])
    view("C2", x, -0.884, -84.498, x, -88.922);
  for (const z of [-57.494, -54.347])
    view("C2", 154.302, -0.891, z, 157.184, z);
  view("C2", 108.103, -0.881, -51.004, 108.103, -47.374);
  for (const y of [3.167, 7.151])
    for (const z of [-47.82, -43.687, -41.802, -39.538])
      for (const x of [105.59, 110.95]) view("C2", 108.617, y, z, x, z);
});

test("SLC original office, Flock Stop and café windows cut through both returns", () => {
  for (const [u, v, a, b] of [
    [-17.74, 21.661, -21, 21.661],
    [-17.74, 25.018, -21, 25.018],
    [-17.9, 29.341, -21, 29.341],
    [-14.788, 27.029, -13.884, 30.48],
    [-6.21, 26, -6.21, 29],
    [6.327, 25, 6.327, 29],
    [32.85, 26.378, 36.77, 26.378],
    [23.069, 26.7, 23.069, 30],
  ]) {
    const [x, z] = union.point(u, v);
    view("SLC", x, 1.692, z, ...union.point(a, b));
  }
});

test("SLC expansion looks over the lawn on all three levels and around the south corner", () => {
  view("SLC", -24.773, 1.69, -120.947, -16.235, -120.947);
  for (const y of [1.69, 6.972, 9.993]) {
    view("SLC", -22.815, y, -154.863, -16.22, -154.863);
    view("SLC", -22.669, y, -181.235, -17.106, -181.235);
  }
  for (const y of [6.131, 9.998])
    view("SLC", -21.907, y, -144.628, -21.907, -139.991);
  view("SLC", -24.951, 1.699, -224.758, -20, -224.758);
});

test("SLC has one pane each side of both skywalks, including the bend over MC 2075", () => {
  for (const u of [-47.98, -44.49, -38.508, -35.063, -27.28, -23.207]) {
    const [x, z] = union.point(u, pacLink.v);
    for (const v of [pacLink.v - 1.32, pacLink.v + 1.32])
      view("SLC", x, pacLevel(u) + 1.612, z, ...union.point(u, v));
  }
  for (const x of [-9.883, 6.247, 24.239, 35.316]) {
    const y = bridgeLevel(x) + 1.693;
    for (const z of x > 34 ? [-151.903] : [-151.903, -141.916])
      view("SLC", x, y, -146.918, x, z, y, "Student bridge vision");
  }
  view(
    "SLC",
    36.228,
    7.985,
    -147.558,
    40.762,
    -147.558,
    7.985,
    "Student bridge vision",
  );
});

test("SLC concrete piers, brickwork and glazing leave each moving doorway clear", () => {
  for (const d of studentDoors) {
    const a = Math.sin(d.angle),
      c = Math.cos(d.angle);
    for (let bank = 0; bank < (d.banks ?? 1); bank++) {
      const centre = d.banks === 2 ? ((bank - 0.5) * d.clear) / 2 : 0;
      for (const offset of [-0.26, 0, 0.26]) {
        const u = centre + offset;
        for (const y of [d.y + 0.128, d.y + 1.637, d.y + 1.927]) {
          const origin = new Vector3(
            d.x + u * c - 0.934 * a,
            y,
            d.z - u * a - 0.934 * c,
          );
          const ray = new Raycaster(origin, new Vector3(a, 0, c), 0.001, 1.864);
          ray.layers.enableAll();
          const hits = ray.intersectObjects(meshes.get("SLC"), false);
          assert.deepEqual(
            hits.map((hit) => hit.object.userData.surface),
            [],
            d.name || origin.toArray().join(", "),
          );
        }
      }
    }
  }
});
