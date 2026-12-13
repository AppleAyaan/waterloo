import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { upperLabel, mathUpperHeight } from "../src/math-link.js";
import { fourth, fifth, mcGrid } from "../src/mc-grid.js";
import { fifthClasses, fifthDoors, tutte } from "../src/mc-seminars.js";
import { mcSeatNear, roomSeats } from "../src/mc-classrooms.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC"] });
const { walls } = world;
const groups = [
  "MC",
  "MC 04",
  "MC bridge",
  "MC 05",
  "MC Fifth court",
  ...fifthClasses.map((r) => "MC " + r.number),
].map((name) => world.group.getObjectByName(name));
const index = indexRoutes(world.group);
function unobstructed(a, b, label, opaque = groups) {
  const vector = b.clone().sub(a),
    distance = vector.length();
  const hit = index(
    opaque,
    new Raycaster(a, vector.normalize(), 0.003, distance - 0.005),
  );
  assert.ok(!hit, label + " blocked at " + hit?.point.toArray().join(","));
}
const plan = (...coords) => coords.map(([u, v]) => mcGrid.point(u, v));
const point = (u, v, y) => {
  const [x, z] = mcGrid.point(u, v);
  return new Vector3(x, y, z);
};
test("MC 04 landing clears the brick return and continues to 5801", () => {
  const middle = (fourth + fifth) / 2;
  walkBothWays(
    walls,
    [
      [37.498, -81.373, fourth],
      [37.498, -79.439],
      [37.624, -76.627],
      [35.71, -76.627],
      [32.95, -76.627],
      [31.638, -76.627, middle],
      [31.638, -79.081, middle],
      [35.84, -79.081, fifth],
      [37.131, -79.081],
      [37.131, -81.404, fifth],
    ],
    fourth,
    doors,
  );
  for (const h of [0.297, 1.334, 1.961]) {
    for (const z of [-76.627, -79.081]) {
      unobstructed(
        new Vector3(38.846, fourth + h, z),
        new Vector3(35.863, fourth + h, z),
        "4101 landing",
      );
      const y = z === -76.627 ? fourth : fifth;
      unobstructed(
        new Vector3(35.71, y + h, z),
        new Vector3(32.99, middle + h, z),
        "flight",
      );
    }
  }
});

test("MC 05 two bank passage to the lifts at each end of 5821", () => {
  walkBothWays(
    walls,
    plan(
      [18.44, 31.68],
      [18.44, 30.166],
      [20.391, 30.166],
      [20.391, 16.74],
      [23.87, 16.74],
      [23.87, -15.895],
      [-30.219, -15.895],
      [-30.219, -31.191],
    ),
    fifth,
    doors,
  );
});

test("MC 05 5826 and 5824 meet either end of William Tutte Way", () => {
  walkBothWays(
    walls,
    plan(
      [20.379, 21.42],
      [20.379, 16.856],
      [-14.92, 16.856],
      [-14.92, -15.881],
      [-37.673, -15.881],
      [-37.673, 16.856],
      [-14.92, 16.856],
    ),
    fifth,
    doors,
  );
});

test("MC 05 outer corridors, 5828 and 5822", () => {
  walkBothWays(
    walls,
    plan(
      [20.411, 23.48],
      [20.411, 25.059],
      [-27.101, 25.059],
      [-27.101, 16.719],
      [-37.562, 16.719],
      [-37.562, -15.848],
      [-29.776, -15.848],
      [-29.776, -24.552],
      [17.282, -24.552],
      [17.282, -15.967],
      [23.779, -15.967],
    ),
    fifth,
    doors,
  );
});

test("MC 05 5814 and 5816 cross the short 5817 wing, then 5201A reaches the back of 5201", () => {
  walkBothWays(
    walls,
    plan(
      [23.85, -10.447],
      [37.873, -10.447],
      [37.873, 3.714],
      [23.85, 3.714],
      [23.85, 19.53],
      [29.502, 19.53],
      [29.502, 17.451],
      [30.139, 17.451],
      [30.139, 14.519],
    ),
    fifth,
    doors,
  );
});

for (const d of fifthDoors) {
  const at = (n) => [d.x + Math.sin(d.angle) * n, d.z + Math.cos(d.angle) * n];
  const p = [at(0.938), at(0), at(-0.801)];
  test("MC " + d.name + " passage and headroom", () => {
    walkBothWays(walls, p, d.y, doors);
    for (const h of [0.286, 1.082, 1.969]) {
      const pos = ([x, z]) => new Vector3(x, d.y + h, z);
      unobstructed(pos(p[0]), pos(p[2]), d.name);
    }
  });
}

const counts = {
  5201: 18,
  5403: 22,
  5413: 24,
  5417: 30,
  5479: 30,
  5501: 66,
  5437: 8,
  5459: 8,
};
for (const r of fifthClasses) {
  test("MC " + r.number + " inventory including usable aisle positions", () => {
    const seats = roomSeats(r);
    assert.equal(seats.length, counts[r.number]);
    assert.equal(upperLabel(...r.frame.point(0, 1.117), r.y), "MC " + r.number);
    if (r.annex) {
      const [l, h, n, s] = r.annex;
      assert.equal(
        upperLabel(...r.frame.point((l + h) / 2, (n + s) / 2), r.y),
        "MC " + r.number,
      );
    }
    assert.ok(seats.some((p) => p.approach));
    if (r === tutte) assert.equal(seats.filter((s) => s.bench).length, 12);
    for (const s of seats) {
      const from = new Vector3(s.x, s.y + 0.136, s.z);
      const pan = index(
        groups,
        new Raycaster(from, new Vector3(0, -1, 0), 0, 0.207),
      );
      assert.ok(pan, s.id + " missing cushion");
      if (r.runs || r === tutte) {
        const [x, z] = r.frame.point(0.169 * s.u, 0.297);
        unobstructed(
          new Vector3(s.x, s.y + 0.759, s.z),
          new Vector3(x, r.y + 2.014, z),
          s.id + " view",
        );
      }
      if (!s.approach) continue;
      const [x, z, y] = s.approach;
      assert.equal(walls.blocked({ x, z, y }, 0.311), false, s.id + " aisle");
      assert.equal(mathUpperHeight(x, z, y), y, s.id + " grade");
      assert.equal(mcSeatNear(x, z, y)?.id, s.id);
      assert.notEqual(mcSeatNear(x, z, y - 3.82)?.id, s.id);
    }
  });
}

test("MC 05 courtyard opens through the roof with a solid overhang at the sides", () => {
  for (const u of [-0.433, 5.247, 9.18, 14.962])
    for (const v of [-6.894, 0.364, 7.527]) {
      unobstructed(
        point(u, v, fifth + 3.832),
        point(u, v, 28.84),
        "sky " + u + "," + v,
      );
    }
  for (const [u, v] of [
    [-2.616, -2.47],
    [5.342, -9.135],
    [16.898, 1.173],
  ]) {
    const hit = index(
      groups,
      new Raycaster(point(u, v, fifth + 1.523), new Vector3(0, 1, 0), 0, 9.82),
    );
    assert.ok(hit, "missing overhang " + u + "," + v);
  }
});
test("MC 5417 and 5479 look out to the fifth-floor court with its two closed portals", () => {
  const glass = world.group.getObjectByName("MC Fifth court");
  const fixed = groups.filter((g) => g !== glass);
  const screens = [];
  glass.traverse((o) => {
    if (o.isMesh && o.material.transparent) screens.push(o);
  });
  for (const v of [-9.416, -7.908, -6.499, 7.203, 8.541, 10.087]) {
    const a = point(-4.684, v, fifth + 1.53),
      b = point(6.103, v, fifth + 1.529);
    unobstructed(a, b, "5417/5479 " + v, fixed);
    assert.ok(
      index(screens, new Raycaster(a, b.clone().sub(a).normalize(), 0, 2.24)),
      "missing pane " + v,
    );
  }
  for (const v of [-10.154, 10.897]) {
    const [x, z] = mcGrid.point(16.96, v);
    assert.ok(
      walls.blocked({ x, z, y: fifth }, 0.311),
      "closed courtyard portals",
    );
  }
});
