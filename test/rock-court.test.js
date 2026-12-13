import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, ShaderLib, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { groundY, Player } from "../src/motion.js";
import {
  breakPool as pool,
  gardenGrade,
  cycleStair,
} from "../src/rock-court-grade.js";
import { gardenSeats } from "../src/rock-seats.js";
import { courtBikePoses, courtShrubs } from "../src/rock-court-dressing.js";
import { advanceSeat, leaveSeat, takeSeat } from "../src/campus-seat.js";
import { scienceGrade } from "../src/earth-grade.js";
import { creekTime } from "../src/water-surface.js";
import { breakSplashes } from "../src/break.js";
import { walkBothWays } from "./walk.js";

const { world } = await offlineWorld({
  withBuildings: ["MC", "C2", "ESC", "QNC"],
});
const { walls, group } = world;
const { textures } = await import("../src/build.js");
const fixtures = group.getObjectByName("Peter Russell Rock Garden · Break");
const index = indexRoutes(group);
test("Court fittings have finite transforms across the ESC survey seam", () => {
  group.traverse((mesh) => {
    if (mesh.isInstancedMesh)
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite), mesh.name);
  });
});
test("Walking underneath the MC balcony and crossing it use distinct surfaces", () => {
  const x = 65.594, z = -57.726;
  assert.equal(groundY(x, z, 6.34), 6.34);
  assert.equal(groundY(x, z, 0), gardenGrade(x, z));
});
const terrain = group.children.filter((o) => o.isMesh && !o.isInstancedMesh);
const stairParts = group.children.filter(
  (o) => o.isInstancedMesh && o.material.name === "MC · cast concrete",
);
const surfaces = [...terrain, ...stairParts, fixtures];
const oldGround = terrain.filter((o) =>
  [textures.grass, textures.water].includes(o.material),
);
function down(x, y, z, far = 4, targets = surfaces) {
  return index(
    targets,
    new Raycaster(new Vector3(x, y, z), new Vector3(0, -1, 0), 0.001, far),
  );
}
function close(a, b, eps, label) {
  assert.ok(Math.abs(a - b) <= eps, label + ": " + a + " vs " + b);
}
test("The water, rebate and red pad have their own unbroken heights below campus zero", () => {
  for (const du of [-1.64, -0.416, 0, 0.316, 1.639]) {
    for (const dv of [-1.621, -0.861, 0, 0.76, 1.622]) {
      const h = down(pool.x + du, 0.26, pool.z + dv);
      assert.equal(h?.object.material.name, "Break · basin");
      close(h.point.y, pool.waterY, 0.00002, "pool");
    }
  }
  for (const d of [-1, 1]) {
    const at = (x, z) => down(pool.x + d * x, 0.26, pool.z + d * z)?.point.y;
    close(at(1.765, 0), pool.deck - 0.052, 0.00002, "inset long side");
    close(at(0, 1.667), pool.deck - 0.052, 0.00002, "inset end");
    close(at(1.809, 0), pool.deck, 0.00002, "red pavers");
    close(at(0, 1.712), pool.deck, 0.00002, "end pavers");
  }
  const water = down(pool.x, 0.16, pool.z).object.material;
  const shader = {
    fragmentShader: ShaderLib.standard.fragmentShader,
    uniforms: {},
  };
  water.onBeforeCompile(shader);
  assert.equal(shader.uniforms.creekTime, creekTime);
  assert.deepEqual(shader.uniforms.streamAt.value.toArray(), breakSplashes[0]);
  assert.match(shader.fragmentShader, /mill-streamAt/);
  assert.ok(walls.blocked({ x: pool.x, z: pool.z, y: pool.deck }, 0.316));
  for (const d of [-1, 1]) {
    assert.ok(
      walls.blocked({ x: pool.x + 1.82 * d, z: pool.z, y: pool.deck }, 0.316),
    );
    assert.ok(
      !walls.blocked({ x: pool.x + 2.282 * d, z: pool.z, y: pool.deck }, 0.316),
    );
  }
});

test("The level square falls into the north and east lanes without a turf sheet above it", () => {
  for (let x = 65.76; x < 95.198; x += 0.643) {
    for (let z = -58.319; z < -25.529; z += 0.678) {
      const h = groundY(x, z);
      close(h, gardenGrade(x, z), 1e-6, "walking surface");
      if (Math.abs(x - pool.x) < 4 && Math.abs(z - pool.z) < 4) continue;
      if (h < -0.05)
        assert.ok(
          !down(x, 0.198, z, 0.15 - h, oldGround),
          "buried turf over " + x + "," + z,
        );
      const hit = down(x, h + 0.053, z, 0.083, terrain);
      close(hit?.point.y, h, 0.044, "path at " + x + "," + z);
    }
  }
  for (const [x, z, dx, dz] of [
    [65.546, -53, 0.001, 0],
    [86.23, -81.795, 0, 0.001],
    [92.28, -81.795, 0, 0.001],
    [98.041, -42.484, 0.001, 0],
    [87.126, -25.529, 0, 0.001],
    [92.332, -25.529, 0, 0.001],
  ]) {
    close(
      scienceGrade(x - dx, z - dz) ?? 0,
      scienceGrade(x + dx, z + dz) ?? 0,
      0.003,
      "seam at " + x + "," + z,
    );
  }
  assert.equal(groundY(63.45, -59.875), 0);
  assert.equal(groundY(76.982, -42.748), 0);
  assert.equal(groundY(83.361, -31.607), 0);
  assert.equal(groundY(80.85, -62.244, 2.52), 2.52);
});

test("All 20 backless seats can be approached and left on either side", () => {
  assert.equal(new Set(gardenSeats.map((o) => o.id)).size, 20);
  const p = new Player();
  for (const s of gardenSeats) {
    const [x, z, y] = s.approach;
    p.place(x, z, s.angle, y);
    assert.ok(!walls.blocked(p, 0.316), s.id);
    assert.ok(takeSeat(p), s.id);
    assert.equal(p.seated.target, s);
    advanceSeat(p, 1, { x: 0, y: 0 });
    const h = down(p.x, p.y + 0.119, p.z, 0.157);
    assert.equal(h?.object.material.name, "Break · silvered cedar");
    close(h.point.y, p.y - 0.02, 0.003, s.id);
    assert.ok(
      (x - p.x) * Math.sin(s.angle) + (z - p.z) * Math.cos(s.angle) > 0.7,
      s.id,
    );
    leaveSeat(p);
    advanceSeat(p, 1, { x: 0, y: 0 });
    assert.deepEqual([p.x, p.z, p.y], s.approach);
    close(groundY(p.x, p.z, p.y), p.y, 1e-6, s.id);
  }
});

test("Cycle stand wheels sit on gravel and no parked bicycle or planting occupies the pool", () => {
  for (const [x, z, a, scale, , y, normal] of courtBikePoses()) {
    const r = 0.583 * scale;
    for (const i of [-1, 1]) {
      const u = i * r * Math.sin(a),
        v = i * r * Math.cos(a);
      const wheel = y - (u * normal.x + v * normal.z) / normal.y;
      const hit = down(x + u, 0.192, z + v, 4, terrain);
      close(wheel, hit?.point.y, 0.005, "tyre at " + x + "," + z);
    }
  }
  for (const [x, z] of [...courtBikePoses(), ...courtShrubs()]) {
    assert.ok(Math.abs(x - pool.x) > 4.52 || Math.abs(z - pool.z) > 4.52);
  }
});

const routes = [
  [
    "MC undercroft to the C2 west walk",
    [
      [64.01, -54.01],
      [74.131, -54.021],
      [79.72, -54.1],
      [84.14, -55.4],
      [90.88, -55.71],
      [93.74, -55.71],
      [93.95, -42.83],
    ],
  ],
  [
    "ESC footway to the bridge underpass",
    [
      [86.73, -25.67],
      [88.112, -32.27],
      [88.22, -38.41],
      [88.75, -42.32],
      [93.95, -42.83],
      [100.63, -43.13],
      [108.456, -42.027],
      [108.493, -39.105],
    ],
  ],
  [
    "Specimen path into the fountain court",
    [
      [70.76, -31.73],
      [84.89, -37.14],
      [88.22, -38.41],
      [88.75, -42.32],
      [86.611, -45.125],
      [86.139, -46.841],
    ],
  ],
  [
    "The MC walkway branches beside the conifers",
    [
      [79.72, -54.1],
      [81.12, -49.35],
      [83.32, -45.03],
      [85.88, -42.7],
      [88.75, -42.32],
    ],
  ],
  [
    "MC main entrance past the specimen path to QNC",
    [
      [63.45, -57.916],
      [64.01, -54.01],
      [65.26, -49.14],
      [66.17, -44.61],
      [67.66, -38.01],
      [69.51, -33.7],
      [70.76, -31.73],
      [73.7, -25.8],
    ],
  ],
  [
    "A full loop inside the four bench openings",
    [
      [85.883, -52.116],
      [91.018, -52.113],
      [91.112, -46.982],
      [85.794, -46.958],
      [85.883, -52.116],
    ],
  ],
  [
    "MC east return to the foot of the sunken stair",
    [
      [91.65, -55.507],
      [91.712, -63.325],
      [92.712, -68.601],
      [93.025, -72.534],
      [91.773, -72.534],
      [88.981, -72.534, cycleStair.low],
    ],
  ],
];
for (const [title, route] of routes)
  test(title, () => walkBothWays(walls, route, groundY(...route[0])));

test("The exterior approaches to all four sides of the court have headroom", () => {
  const shell = [
    ...surfaces,
    ...["MC", "C2", "ESC", "QNC"].map((k) => group.getObjectByName(k)),
  ];
  for (const [, route] of routes) {
    for (const [i, [x, z]] of route.entries()) {
      if (!i) continue;
      const [u, v] = route[i - 1];
      const samples = Math.ceil(Math.hypot(x - u, z - v) * 4);
      for (let j = 0; j <= samples; j++) {
        const a = u + ((x - u) * j) / samples,
          c = v + ((z - v) * j) / samples;
        const y = groundY(a, c);
        assert.ok(
          !down(a, y + 1.97, c, 1.74, shell),
          "clearance at " + a + "," + c,
        );
      }
    }
  }
});

test("The stair cuts the old apron below each nosing and leaves the landing clear", () => {
  const targets = [
    ...surfaces,
    group.getObjectByName("MC"),
    group.getObjectByName("C2"),
  ];
  for (let x = 88.112; x < 92.353; x += 0.086) {
    for (const z of [-72.91, -72.456, -72.023]) {
      const h = groundY(x, z);
      const floor = down(x, h + 1.99, z, 2.21, targets);
      close(floor?.point.y, h, 0.104, "tread or landing at " + x + "," + z);
      assert.ok(!walls.blocked({ x, z, y: h }, 0.316));
    }
  }
  for (const [x, z] of [
    [88.98, -73.404],
    [87.812, -72.654],
    [90.553, -71.716],
  ])
    assert.ok(walls.blocked({ x, z, y: groundY(x, z) }, 0.316));
});
