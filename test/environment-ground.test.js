import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import {
  environmentCut,
  environmentGrade,
  deckY,
  ringAt,
  lower,
} from "../src/environment-grade.js";
import { environmentPines, environmentTrees } from "../src/environment-planting.js";
import { environmentSeatNear, greenSeats } from "../src/environment-seats.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["EV1", "EV2", "EV3"],
});
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((o) => !o.name.startsWith("Doors · ")),
);
const ray = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const at = (x, y, z, dir, d) =>
  ray([fixed], new Raycaster(new Vector3(x, y, z), dir, 0.001, d));

const routes = [
  [
    "2516 to the two leaves at 1801",
    [
      [-128.701, 333.604],
      [-126.522, 331.526],
      [-120.388, 331.357],
      [-117.727, 331.357, lower],
      [-113.339, 331.112],
    ],
  ],
  [
    "Ring Road through EV3 to the service court",
    [
      [-122.497, 301.485],
      [-117.969, 303.006],
      [-106.828, 303.79, lower],
      [-104.31, 303.769],
      [-101.33, 303.73],
      [-85.08, 303.754],
      [-78.62, 303.745],
      [-76.592, 303.748],
      [-74.229, 303.66],
      [-66.434, 303.605],
    ],
  ],
  [
    "café crossing from Laurel Creek",
    [
      [-123.755, 268.046],
      [-114.015, 269.876],
      [-108.86, 272.038],
      [-103.441, 276.147],
      [-97.237, 277.712],
      [-97.237, 282.901],
      [-97.237, 285.957, lower],
    ],
  ],
  [
    "east court to 1806A",
    [
      [-65.785, 303.112],
      [-70.531, 314.44],
      [-73.82, 316.447],
      [-78.227, 316.47, lower],
    ],
  ],
  [
    "east court to EV1 via 1808A",
    [
      [-64.958, 304.638],
      [-62.16, 323.12, lower],
      [-62.16, 326.244],
      [-57.319, 326.306, lower],
    ],
  ],
  [
    "through 271 and 270 to 2801",
    [
      [-20.619, 291.55],
      [-20.619, 299.712],
      [-20.619, 302.927],
      [-20.619, 320.106, 1.246],
      [-20.619, 337.062],
      [-20.619, 341.746],
      [-20.619, 343.652],
      [-62.718, 343.593, 1.246],
      [-64.013, 339.12],
      [-64.013, 335.475],
      [-64.013, 331.835],
      [-67.613, 331.835, 1.246],
    ],
  ],
  [
    "high ramp to the PAS return",
    [
      [-64.54, 337.182, 1.246],
      [-64.54, 345.051, 1.246],
      [-65.424, 361.208, 2.4],
      [-65.424, 364.253, 2.4],
    ],
  ],
  [
    "through lane under the high ramp",
    [
      [-87.841, 363.84],
      [-83.452, 362.087],
      [-79.991, 361.974],
      [-74.909, 361.431],
      [-63.161, 361.23],
      [-56.178, 361.357],
      [-46.493, 355.888],
    ],
  ],
  [
    "approach to the south escape stair",
    [
      [-87.624, 363.356],
      [-84.445, 362.17],
      [-80.967, 361.379],
      [-78.813, 357.678],
      [-78.615, 354.844],
      [-75.819, 354.844, lower],
    ],
  ],
  [
    "school drive to the EV1 forecourt",
    [
      [-108.522, 278.933],
      [-69.11, 278.672],
      [-64.211, 282.94],
      [-61.033, 287.036],
      [-51.996, 289.43],
      [-29.937, 289.8],
      [-20.61, 291.493],
    ],
  ],
  [
    "paver bridge and outdoor classroom",
    [
      [-130.814, 350.712],
      [-127.44, 355.002],
      [-123.891, 358.647],
      [-120.361, 362.116],
      [-116.0, 364.53],
      [-116.2, 361.753],
      [-115.001, 360.663],
      [-113.146, 359.344],
      [-108.477, 358.978],
      [-104.139, 359.94],
      [-101.024, 363.1],
      [-100.691, 364.531],
      [-99.839, 366.208],
      [-93.38, 365.067],
    ],
  ],
  [
    "ML return and the Arts steps",
    [
      [-18.21, 277.114],
      [-18.21, 281.427],
      [-18.21, 286.481],
      [-18.21, 291.478],
    ],
  ],
  [
    "both south approaches to EV1",
    [
      [18.113, 346.72],
      [12.633, 346.448],
      [8.532, 345.911],
      // Bend around the EV1 stair housing and cross over the HH passage.
      [7.644, 347.629],
      [2.595, 347.629],
      [0.925, 345.579],
      [-17.902, 344.195],
      [-20.728, 344.094],
      [-20.728, 349.87],
    ],
  ],
];
for (const [label, route] of routes) {
  test("Environment · " + label, () => {
    const [[a, c, base], ...tail] = route;
    let x = a,
      z = c,
      y = base ?? groundY(x, z);
    for (const [u, v] of tail) {
      const count = Math.ceil(Math.hypot(u - x, v - z) / 0.131);
      for (let i = 0; i <= count; i++) {
        const r = x + ((u - x) * i) / count,
          s = z + ((v - z) * i) / count,
          h = groundY(r, s, y);
        const id = [r, h, s].map((q) => q.toFixed(3)).join(", ");
        assert.ok(Math.abs(h - y) < 0.166, "drop " + id + " from " + y);
        assert.ok(at(r, h + 0.239, s, down, 0.451), "unsupported at " + id);
        assert.ok(!at(r, h + 0.234, s, up, 1.675), "clipped at " + id);
        y = h;
      }
      x = u;
      z = v;
    }
    walkBothWays(world.walls, route, base ?? groundY(a, c), doors);
  });
}

test("Environment pines keep their roots on the slope when the crowns are raised", () => {
  for (const [x, z, , , , clearance] of environmentPines) {
    const tree = environmentTrees.find(([u, v]) => x === u && z === v);
    const grade = environmentGrade(x, z);
    assert.ok(clearance > 0 && Number.isFinite(grade));
    assert.equal(tree[5] ?? grade, grade);
    assert.ok(at(x, grade + 0.19, z, down, 0.28), "ground below " + [x, z]);
  }
});

test("The EV2–PAS ramp carries a separate low crossing below the deck", () => {
  for (const x of [-67.68, -65.44, -63.091])
    for (const z of [356.46, 359.19, 360.81]) {
      const deck = deckY(z),
        lane = groundY(x, z, -1.09);
      assert.ok(deck - lane > 2.66);
      assert.equal(groundY(x, z, deck), deck);
      assert.ok(at(x, deck + 0.046, z, down, 0.109));
      assert.ok(at(x, lane + 0.039, z, down, 0.126));
      assert.ok(!at(x, lane + 0.071, z, up, 2.004));
    }
});

test("Both Ring ties and the entire exterior perimeter meet their neighbours", () => {
  for (let k = 0; k < environmentCut.length; k++) {
    const [x, z] = environmentCut[k],
      [u, v] = environmentCut[(k + 1) % environmentCut.length];
    for (let j = 0; j <= 100; j++) {
      const a = x + ((u - x) * j) / 100,
        c = z + ((v - z) * j) / 100;
      const h = environmentGrade(a, c, -1);
      assert.ok(Math.abs(h ?? 0) < 0.003, "edge " + [a, c, h].join(", "));
    }
  }
  for (let z = 241; z <= 389; z += 0.42) {
    for (const x of [ringAt(z, 1), ringAt(z, 2) + 0.62, ringAt(z, 3) - 0.62]) {
      const h = groundY(x, z);
      const p = [x, h, z].join(", ");
      assert.ok(at(x, h + 0.075, z, down, 0.129), "asphalt " + p);
      assert.ok(!at(x, h + 0.164, z, up, 2.36), "obstruction " + p);
    }
  }
});

test("Log circle, octagonal tables and benches have clear standing returns", () => {
  const errors = [];
  for (const seat of greenSeats) {
    const [x, z, y] = seat.approach;
    const id = seat.id + " " + [x, z].map((v) => v.toFixed(3)).join(", ");
    if (!Number.isFinite(y) || Math.abs(y - groundY(x, z, y)) > 0.026)
      errors.push(id + " grade");
    if (!at(seat.x, seat.y + 0.037, seat.z, down, 0.089))
      errors.push(id + " pan");
    if (at(seat.x, seat.y + 0.06, seat.z, up, 1.21))
      errors.push(id + " overhead");
    if (at(x, y + 0.16, z, up, 1.755)) errors.push(id + " return");
    if (world.walls.blocked({ x, y, z }, 0.241)) errors.push(id + " blocked");
    if (environmentSeatNear(x, z, y)?.id !== seat.id)
      errors.push(id + " selector");
  }
  assert.equal(
    greenSeats.filter((s) => s.id.startsWith("Environment/log/")).length,
    25,
  );
  assert.deepEqual(errors, []);
});

test("All three map locations and both café orders stay in the connected world", async () => {
  const { arrival, byId, entries } = await import("../src/places.js");
  function open(x, z, y = groundY(x, z)) {
    assert.ok(Number.isFinite(y));
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.02);
    assert.ok(!world.walls.blocked({ x, y, z }, 0.33));
  }
  for (const id of ["EV1", "EV2", "EV3"]) {
    const place = byId[id];
    assert.ok(!entries.includes(place));
    const { x, z } = arrival(place);
    open(x, z);
    open(...place.walkIn, place.walkHeight);
    if (id === "EV2") continue;
    const counter = world.actions.find((a) => a.building === id && a.store);
    assert.ok(counter);
    open(
      counter.x + 1.32 * Math.sin(counter.face),
      counter.z + 1.32 * Math.cos(counter.face),
      counter.y,
    );
  }
});
