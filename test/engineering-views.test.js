import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { station, levels } from "../src/engineering-floor.js";
import { e6Point, e6Levels, e6Span } from "../src/woodbridge-floor.js";
import { walkBothWays } from "./walk.js";

const sites = ["E5", "PSE", "E6"];
const { world, doors, textures } = await offlineWorld({ withBuildings: sites });
world.group.updateMatrixWorld(true);
const buildings = world.group.children.filter((o) => sites.includes(o.name));

function trace(from, to, y, objects = buildings) {
  const eye = new Vector3(from[0], y, from[1]);
  const dir = new Vector3(to[0], y, to[1]).sub(eye);
  const ray = new Raycaster(eye, dir.clone().normalize(), 0.001, dir.length());
  ray.layers.enableAll();
  return ray.intersectObjects(objects, true);
}

const vision = "Engineering vision",
  interior = "Clear interior glazing";
function view(a, b, level, material = vision) {
  for (const height of [1.255, 1.648]) {
    const hits = trace(a, b, level + height);
    const label = "Sightline from " + a.join(", ") + " at " + (level + height);
    assert.deepEqual(
      hits.map((h) => h.object.userData.surface),
      [material],
      label,
    );
    const [{ object, face }] = hits;
    assert.equal(object.material.side, DoubleSide);
    assert.ok(object.material.transparent && object.material.opacity < 0.25);
    assert.ok(!object.material.depthWrite && !object.castShadow);
    if (material === interior) continue;
    const normal = face.normal.clone().transformDirection(object.matrixWorld);
    const path = new Vector3(b[0] - a[0], 0, b[1] - a[1]).normalize();
    assert.ok(normal.dot(path) > 0.9, label);
  }
}
function walk(n, ...points) {
  const y = levels[n - 1];
  walkBothWays(
    world.walls,
    points.map((p) => [...station(...p), y]),
    y,
    doors,
  );
}

test("The E5 west overlook, double-height recess and fritted corridors have a single outward pane", () => {
  for (const [u, v, n, end] of [
    [63, 118, 2, 29],
    [63, 411, 2, 29],
    [63, 574, 3, 29],
    [63, 811, 3, 29],
    [126, 572, 4, 101],
    [126, 622, 5, 101],
    [63, 527, 6, 29],
    [63, 175, 3, 29],
    [63, 175, 4, 29],
    [63, 175, 5, 29],
  ])
    view(station(u, v), station(end, v), levels[n - 1]);
});

test("Walk through to the E5 and E7 outer galleries on the floors without end offices", () => {
  for (const n of [3, 4, 5]) {
    const y = levels[n - 1];
    walk(n, [334, 167], [120, 167], [120, -38], [289, -38], [289, -58]);
    view(station(157, -31), station(157, -70), y);
    walk(n, [689, 667], [689, 1232], [862, 1232], [862, 1246]);
    view(station(742, 1201), station(742, 1261), y);
    if (n === 3) continue;
    walk(n, [688, 566], [688, 31], [758, 31], [758, 14]);
    view(station(738, 69), station(738, -1), y);
  }
});

test("The window past the E5 stair core looks into E7 across the full depth of the reveal", () => {
  for (const n of [3, 4, 5, 6]) {
    walk(n, [351, 666], [351, 571], [424, 571], [424, 584], [412, 584]);
    view(station(118, 571), station(450, 571), levels[n - 1], interior);
    view(station(580, 723), station(650, 723), levels[n - 1], interior);
  }
});

test("The E7 courts, linking bridges and east recess have no mirrored backing", () => {
  for (const [u, v, a, b] of [
    [984, 166, 1017, 166],
    [572, 115, 572, 91],
    [564, 993, 564, 1017],
  ])
    view(station(u, v), station(a, b), levels[0]);
  for (const n of [2, 3, 4, 5, 6, 7]) {
    const y = levels[n - 1];
    view(station(933, 579), station(1018, 579), y);
    if (n === 7) continue;
    view(station(515, n === 2 ? 68 : 169), station(515, 34), y);
    view(station(515, 986), station(515, 1051), y);
  }
});

test("Woodbridge atrium, upper gallery windows, piano return and E6 bridge", () => {
  for (const [u, n] of [
    [684, 1],
    [684, 2],
    [543, 3],
    [1214, 4],
    [317, 5],
  ])
    view(e6Point(u, 184), e6Point(u, 22), e6Levels[n - 1]);
  for (const v of [92, 223, 377])
    view(e6Point(1770, v), e6Point(1882, v), e6Levels[2]);
  view(e6Point(367, 396), e6Point(265, 396), e6Levels[2]);
  for (let i = 1; i < e6Span.length; i++) {
    const [a, b] = e6Span[i].map((p, j) =>
      p.map((v, k) => 0.376 * v + 0.624 * e6Span[i - 1][j][k]),
    );
    const middle = a.map((v, j) => (v + b[j]) / 2);
    for (const end of [a, b])
      view(
        middle,
        end.map((v, j) => v + 0.08 * (v - middle[j])),
        e6Levels[2],
      );
  }
});

test("E5 retaining cuts close the stair cheek and the south end of the turf bank", () => {
  for (const [x, a, b, height] of [
    [353, -39, -38.4, 2.51],
    [355.5, -39, -36.5, 3.86],
    [361.9, -39, -36.5, 5.76],
    [358.1, 18.7, 16.8, 2.44],
    [359.8, 18.7, 16.8, 3.51],
  ]) {
    const faces = trace([x, a], [x, b], height, [world.group]).filter(
      (h) => h.object.material === textures.stone,
    );
    assert.equal(faces.length, 2);
    assert.ok(faces[1].distance - faces[0].distance > 0.18);
  }
});
