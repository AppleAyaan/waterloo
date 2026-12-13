import { test } from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  station,
  levels,
  redFlights,
  redStairs,
} from "../src/engineering-floor.js";
import { engineeringDatum } from "../src/east-grade.js";
import { foot, returnRise } from "../src/engineering.js";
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

test("Run the E7 red stair from the donor wall to level 7 and all the way back", () => {
  const route = [
    [...station(485, 376), levels[0]],
    [...station(485, 574), levels[1]],
  ];
  for (const { a, b, edge, turn, end, low, mid, high } of redStairs) {
    const landing = edge + Math.sign(edge - turn) * 21;
    const pivot = (turn + end) / 2;
    route.push(
      [...station(a, landing), low],
      [...station(a, pivot), mid],
      [...station(b, pivot), mid],
      [...station(b, landing), high],
    );
  }
  walkBothWays(world.walls, route, levels[0]);
});

test("E7 red stair treads and return landings line up with every walkable flight", () => {
  const stair = buildings.find((building) => building.name === "PSE");
  const probe = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.25);
  probe.layers.enableAll();
  const check = ([x, z], y, label) => {
    probe.ray.origin.set(x, y + 0.2, z);
    const [hit] = probe.intersectObject(stair, true);
    assert.ok(
      hit && Math.abs(hit.point.y - y) < 0.015,
      `${label} expected height ${y}, got ${hit?.point.y}`,
    );
  };
  for (const [index, f] of redFlights.entries()) {
    const depth = (f.run - f.landing) / f.steps;
    const rise = (f.high - f.low) / f.steps;
    for (let i = 0; i < f.steps; i++) {
      const u = (i + 0.5) * depth + (i >= f.steps / 2 ? f.landing : 0);
      check(
        f.at(u, 0),
        f.surface(u) + rise / 2,
        `flight ${index + 1}, tread ${i + 1}`,
      );
    }
    if (f.landing)
      check(f.at(f.run / 2, 0), f.surface(f.run / 2), "pitch landing");
  }
  for (const { a, b, turn, end, mid, level } of redStairs) {
    check(
      station((a + b) / 2, (turn + end) / 2),
      mid,
      `return above level ${level}`,
    );
  }
});

test("Each folded red stair has a single underside across the plate and both bends", () => {
  const stair = buildings.find((building) => building.name === "PSE");
  const probe = new Raycaster(new Vector3(), new Vector3(0, 1, 0), 0, 0.058);
  probe.layers.enableAll();
  for (const { l, r, turn, end, mid, level } of redStairs) {
    const rear = end + Math.sign(turn - end) * 0.319;
    const side = turn * 0.584 + end * 0.416;
    for (const [u, v] of [
      [l + 0.357, side],
      [r - 0.381, side],
      [(l + r) / 2, rear],
      [l + 0.318, rear],
      [r - 0.348, rear],
    ]) {
      const [x, z] = station(u, v);
      probe.ray.origin.set(x, mid - 0.387, z);
      const hits = probe.intersectObject(stair, true);
      assert.equal(hits.length, 1, "Fold at level " + level + " on " + [u, v]);
      assert.ok(Math.abs(hits[0].point.y - mid + 0.338) < 0.004);
    }
  }
});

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
    // On four, 4437 runs to station 1226. The clear window faces
    // the passage at 1232. The old eye point is now in the classroom.
    view(station(742, n === 4 ? 1232 : 1201), station(742, 1261), y);
    if (n === 4) {
      for (const height of [1.255, 1.648]) {
        const hits = trace(station(742, 1201), station(742, 1261), y + height);
        assert.deepEqual(
          hits.map((h) => h.object.userData.surface),
          ["Snow white emulsion", "Snow white emulsion", vision],
        );
      }
    }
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
    // 1826 opens at 166. Check the first bay of quiet study glass
    // clear of the teal vertical blade, then the open door below.
    [984, 234, 1017, 234],
    [572, 115, 572, 91],
    [564, 993, 564, 1017],
  ])
    view(station(u, v), station(a, b), levels[0]);
  for (const h of [1.255, 1.648])
    assert.deepEqual(
      trace(station(984, 166), station(1017, 166), levels[0] + h),
      [],
    );
  for (const n of [2, 3, 4, 5, 6, 7]) {
    const y = levels[n - 1];
    if (n === 7) {
      // 7302 extends beyond the edge of the glazed recess. The study
      // space in 7301 is clear further along the same band of glazing.
      view(station(933, 615), station(1018, 615), y);
      for (const h of [1.255, 1.648])
        assert.deepEqual(
          trace(station(933, 579), station(1018, 579), y + h).map(
            (hit) => hit.object.userData.surface,
          ),
          ["Snow white emulsion", "Snow white emulsion", vision],
        );
      continue;
    }
    view(station(933, 579), station(1018, 579), y);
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
    [353, -37.91, -37.12, 2.51],
    [356.3, -37.021, -35.08, 3.86],
    [361.9, -37.14, -35.083, 5.76],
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

test("The engineering cladding stands clear of the structure after compression", () => {
  // Probe along the face normal. A zero gap lets both colours win the
  // same depth sample as the camera moves past the building.
  for (const [map, u, v, a, b, h, finish] of [
    [station, 444, -180, 428, -180, 3.51, "Black porcelain"],
    [station, 1011, 696, 1003, 696, 19.35, "Stainless returns"],
    [station, 1011, 553, 1003, 553, 17.52, "Stainless returns"],
    [station, 1011, 610, 1003, 610, 21.6, "Polished grey terrazzo"],
    [station, 290, 680, 290, 692, 7.78, "Pale composite"],
    [station, 443, 831, 429, 831, 8.45, "Black stair casing"],
    [station, 622, 467, 598, 467, 8.21, "Black porcelain"],
    [station, 605, 165, 605, 147, 6.13, "Black porcelain"],
    [station, 151, 1101, 151, 1092, 3.01, "Ceramic • frost"],
    [e6Point, 400, 3097, 430, 3097, 4.377, "Pewter flashing"],
    [e6Point, 400, 2900, 430, 2900, 19.77, "Reflective insulating glass"],
  ]) {
    const [front, next] = trace(map(u, v), map(a, b), engineeringDatum + h);
    const label = finish + " at " + [u, v, h].join(", ");
    assert.equal(front?.object.userData.surface, finish, label);
    if (next) assert.ok(next.distance - front.distance > 0.01, label);
  }
});

test("The E5 return flight has one tread at each riser", () => {
  for (let i = 0; i < 12; i++) {
    const z = 17.1 + (18.16 * (i + 1)) / 12;
    const x = foot(z) + 0.3;
    const y = engineeringDatum + returnRise * (1 - i / 12);
    const ray = new Raycaster(
      new Vector3(x, y + 0.05, z - 0.008),
      new Vector3(0, -1, 0),
      0.045,
      0.055,
    );
    ray.layers.enableAll();
    const tread = ray.intersectObject(world.group);
    assert.equal(tread.length, 1, "tread " + (i + 1));
    assert.equal(tread[0].object.material, textures.pebbled);
    const riser = trace([x, z + 0.06], [x, z - 0.06], y - returnRise / 24, [
      world.group,
    ]);
    assert.equal(riser.length, 1, "riser " + (i + 1));
    assert.ok(Math.abs(riser[0].distance - 0.06) < 0.001);
  }
});
