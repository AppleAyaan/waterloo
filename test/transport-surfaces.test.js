import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3, Raycaster } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { clearRoad } from "../src/driving.js";
import { groundY } from "../src/motion.js";
import { eastGrade, stationDatum } from "../src/east-grade.js";

const { world, textures: t } = await offlineWorld({ withCars: true });
world.group.updateMatrixWorld(true);
world.track(0, { x: 270, z: -180 }, () => {}, 0);
const materials = [t.road, t.path, t.court, t.herring, t.stone];
const surfaces = world.group.children.filter(
  (o) => o.isMesh && !o.isInstancedMesh && materials.includes(o.material),
);

// Clip one triangle to the other in the horizontal plane. All of the
// selected faces point up so an interior point is right of each edge.
function intersectionArea(p, q) {
  for (let i = 0; i < 3; i++) {
    const a = q[i],
      c = q[(i + 1) % 3];
    const side = (v) => (c.x - a.x) * (v.z - a.z) - (c.z - a.z) * (v.x - a.x);
    let start = p.at(-1),
      s = side(start);
    const out = [];
    for (const end of p) {
      const e = side(end);
      if (s * e < 0) out.push(start.clone().lerp(end, s / (s - e)));
      if (e <= 0) out.push(end);
      start = end;
      s = e;
    }
    if (out.length < 3) return 0;
    p = out;
  }
  let area = 0;
  for (let i = 1; i < p.length - 1; i++)
    area +=
      (p[i].x - p[0].x) * (p[i + 1].z - p[0].z) -
      (p[i].z - p[0].z) * (p[i + 1].x - p[0].x);
  return Math.abs(area) * 0.5;
}

// Compare projected triangles only within a shared interval. A centre
// ray misses sliver overlaps at corners and cannot tell a pitched kerb
// apart from genuinely duplicated pavement.
function checkSurface(region) {
  const faces = [];
  for (const { geometry: g } of surfaces) {
    const pos = g.attributes.position;
    for (let i = 0; i < g.index.count; i += 3) {
      const ia = g.index.getX(i);
      if (pos.getX(ia) < 214 || pos.getZ(ia) > 108 || pos.getY(ia) > 3.6)
        continue;
      const v = [ia, g.index.getX(i + 1), g.index.getX(i + 2)].map((k) =>
        new Vector3().fromBufferAttribute(pos, k),
      );
      const [a, b, c] = v;
      if (!region((a.x + b.x + c.x) / 3, (a.z + b.z + c.z) / 3)) continue;
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      if (n.y < 0.005 || n.normalize().y < 0.89) continue;
      faces.push({
        v,
        n,
        left: Math.min(a.x, b.x, c.x),
        right: Math.max(a.x, b.x, c.x),
        top: Math.min(a.z, b.z, c.z),
        bottom: Math.max(a.z, b.z, c.z),
      });
    }
  }
  faces.sort((a, b) => a.left - b.left);
  for (let i = 0; i < faces.length; i++) {
    const a = faces[i];
    for (let j = i + 1; j < faces.length && faces[j].left < a.right; j++) {
      const b = faces[j];
      if (
        a.top >= b.bottom ||
        a.bottom <= b.top ||
        a.n.distanceToSquared(b.n) > 0.000001
      )
        continue;
      if (Math.abs(a.n.dot(a.v[0]) - a.n.dot(b.v[0])) > 0.00016) continue;
      const area = intersectionArea(a.v, b.v);
      assert.ok(
        area < 0.0025,
        `Overlapping pavement near ${a.left.toFixed(2)}, ${a.top.toFixed(2)} (${area.toFixed(4)} m²)`,
      );
    }
  }
  return faces.length;
}

test("William Tutte Way, the terminal and Laurel Trail have no duplicate paving", () => {
  const count = checkSurface(
    (x, z) =>
      (x > 232 && x < 309 && z > -235 && z < -168) ||
      (x > 315 && x < 580 && z > -196 && z < -166) ||
      (z >= -168 && z < 66 && Math.abs(x - (308 + 0.188 * (z + 80))) < 9),
  );
  assert.ok(count > 500);
});

function through(points, vehicle = false) {
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.284);
  for (let i = 1; i < points.length; i++) {
    const [X, Z] = points[i - 1],
      dx = points[i][0] - X,
      dz = points[i][1] - Z;
    const yaw = Math.atan2(dx, dz),
      steps = Math.ceil(Math.hypot(dx, dz) / 0.68);
    for (let j = 0; j < steps; j++) {
      for (const side of vehicle ? [-1.572, 1.572] : [0]) {
        const x = X + (dx * (j + 0.381)) / steps + side * Math.cos(yaw);
        const z = Z + (dz * (j + 0.381)) / steps - side * Math.sin(yaw);
        const y = groundY(x, z),
          p = { x, z, y };
        const where = [x, z].map((k) => k.toFixed(3)).join(", ");
        if (vehicle)
          assert.ok(
            clearRoad(
              { ...p, length: 4.76, angle: yaw + (side > 0 ? Math.PI : 0) },
              world.walls,
            ),
            "vehicle blocked at " + where,
          );
        else
          assert.equal(
            world.walls.blocked(p, 0.44),
            false,
            "walk blocked at " + where,
          );
        // The crossing-deck suite checks the rail panels and bevels.
        if (x > 298 && x < 318.1 && z < -169) continue;
        ray.ray.origin.set(x, y + 0.186, z);
        const hits = ray.intersectObjects(surfaces, false);
        assert.ok(hits.length, "bare patch at " + where);
        assert.ok(Math.abs(hits[0].point.y - y) < 0.085, "grade at " + where);
      }
    }
  }
}

test("The bus route crosses Ring Road and the open ION table in both directions", () => {
  through(
    [
      [232.651, -179.792],
      [264.636, -179.771],
      [278.095, -179.561],
      [291.956, -178.993],
      [307.93, -179.34],
      [320.077, -179.862],
      [411.943, -182.572],
      [434.083, -182.755],
      [456.62, -183.55],
      [540.861, -185.622],
      [582.682, -185.991],
    ],
    true,
  );
});
test("The full Laurel Trail and the four station approaches stay clear", () => {
  through([
    [290.315, -211.623],
    [292.164, -196.632],
    [290.906, -193.417],
    [285.141, -186.684],
    [284.931, -174.271],
    [286.812, -171.692],
    [293.742, -166.218],
    [294.795, -163.36],
    [296.637, -151.188],
    [296.532, -137.686],
    [298.093, -122.46],
    [300.446, -109.484],
    [302.501, -99.585],
    [308.029, -79.185],
    [312.266, -57.894],
    [317.111, -35.158],
    [318.223, -28.214],
    [324.405, 0.477],
    [328.599, 17.59],
    [332.724, 30.963],
    [336.221, 41.837],
    [339.62, 52.16],
    [346.174, 68.343],
  ]);
  through([
    [308.568, -78.288],
    [314.564, -78.213],
  ]);
  through([
    [315.888, -31.957],
    [322.662, -31.781],
  ]);
  through([
    [325.512, 30.38],
    [330.144, 29.371],
    [334.561, 36.814],
    [339.667, 37.831],
  ]);
  through([
    [285.588, -172.735],
    [291.067, -172.457],
    [297.966, -172.794],
  ]);
});
test("The ramp past the stormwater pond reaches platform 4 without dropping below the platform", () => {
  through([
    [318.124, -173.121],
    [340.773, -174.047],
    [349.722, -168.592],
    [353.97, -168.352],
    [410.893, -169.408],
    [424.345, -169.959],
    [430.994, -170.297],
    [443.286, -170.749],
    [458.194, -170.323],
    [538.487, -172.537],
  ]);
  through([
    [317.946, -184.482],
    [321.445, -184.83],
    [328.551, -193.675],
    [409.394, -195.79],
    [433.974, -194.511],
    [457.678, -196.988],
    [539.736, -198.916],
  ]);
  for (const x of [319.9, 324.7, 334.3, 341.9])
    assert.ok(Math.abs(eastGrade(x, -171.282) - stationDatum) < 0.003);
  assert.ok(eastGrade(331.681, -152.125) < -1);
});
