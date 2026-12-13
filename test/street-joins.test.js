import { test } from "node:test";
import assert from "node:assert/strict";
import { strip, joinStreets } from "../src/street-joins.js";
import { gatewayCurbCuts } from "../src/paving.js";
function road(a, b, w = 7, asphalt = true) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz);
  const d = [dx / l, dz / l];
  return strip(a, b, d, d, w, w >= 7, asphalt);
}
function layout(ribbons, curbCuts) {
  const bed = [],
    paths = [],
    curbs = [],
    marks = [];
  joinStreets(ribbons, {
    curbCuts,
    surface: (ring, asphalt) => (asphalt ? bed : paths).push(ring),
    curb: (edge) => curbs.push(edge),
    paint: (edge) => marks.push(edge),
  });
  return { bed, paths, curbs, marks };
}
test("Legacy curbs stop at the surveyed SCH corner and diagonal University edge", () => {
  // A single run can enter and leave the replacement, with neither
  // endpoint in it. The kerbs travel in opposite directions.
  for (const [z, west, east] of [
    [340, 107.36, () => 260.47],
    [370, 77.64, () => 300.11],
    [514, -9.37, (v) => (656 - v) / 0.925],
  ]) {
    const { curbs } = layout([road([-40, z], [350, z], 8)], gatewayCurbCuts);
    assert.equal(curbs.length, 4);
    for (const [[x, v], [u, w]] of curbs) {
      assert.equal(v, w);
      const a = Math.min(x, u), b = Math.max(x, u);
      if (a === -40) assert.ok(Math.abs(b - west) < 1e-6);
      else {
        assert.ok(Math.abs(a - east(v)) < 1e-6);
        assert.equal(b, 350);
      }
    }
  }
});
function along(edges, check) {
  for (const line of edges)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        dx = line[i][0] - x,
        dz = line[i][1] - z;
      const n = Math.ceil(Math.hypot(dx, dz) * 12);
      assert.ok(n > 0);
      for (let k = 0; k <= n; k++) check(x + (dx * k) / n, z + (dz * k) / n);
    }
}
function contains(p, x, z) {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, c] = p[i],
      [b, d] = p[j];
    if (c > z !== d > z && x < a + ((b - a) * (z - c)) / (d - c))
      inside = !inside;
  }
  return inside;
}
test("The two Health approaches leave the eastbound and westbound lanes open", () => {
  // The old road traces from the screenshot, before the surveyed gateway
  // replaces them. A second cross street should not close up the first one.
  const a = [5.08, -373.55],
    b = [24.11, -373.84];
  const traces = [
    [[-10, -373.71], a],
    [a, b],
    [b, [44.79, -374.37]],
    [[4.93, -387.65], a],
    [b, [24.4, -441.08]],
  ];
  const { bed, curbs, marks } = layout(traces.map(([p, q]) => road(p, q)));
  along(curbs, (x, z) => {
    for (const [[u, v], [m, n]] of traces) {
      const dx = m - u,
        dz = n - v,
        len = Math.hypot(dx, dz);
      const station = ((x - u) * dx + (z - v) * dz) / len;
      if (station < 0 || station > len) continue;
      const lateral = Math.abs((x - u) * dz - (z - v) * dx) / len;
      assert.ok(lateral >= 3.47, `curb across road at ${x},${z}`);
    }
  });
  along(marks, (x, z) => {
    for (const [u, v] of [a, b]) assert.ok(Math.hypot(x - u, z - v) > 3.4);
  });
  for (let x = -8.123; x < 42; x += 0.193)
    for (const z of [-375.36, -371.97])
      assert.equal(
        bed.filter((r) => contains(r, x, z)).length,
        1,
        `road coverage at ${x},${z}`,
      );
  assert.ok(
    curbs.some((r) => r.length >= 7),
    "turning radii are joined to both straight runs",
  );
});
test("Four-way crossings trim paint even at exactly coincident endpoints", () => {
  const { curbs, marks, bed } = layout([
    road([-20, 0], [0, 0]),
    road([0, 0], [20, 0]),
    road([0, -20], [0, 0]),
    road([0, 0], [0, 20]),
  ]);
  along([...curbs, ...marks], (x, z) =>
    assert.ok(Math.max(Math.abs(x), Math.abs(z)) >= 3.49),
  );
  assert.equal(bed.filter((r) => contains(r, 0.861, -0.72)).length, 1);
});
test("Skew junction and unmarked driveway keep the continuous opposite curb", () => {
  const { curbs, marks, bed, paths } = layout([
    road([-46, 0], [58, 0], 8),
    road([-2, -32], [9, 0], 5),
    road([28.61, -32], [29, 5], 2.45, false),
  ]);
  assert.ok(curbs.some((r) => r[0][1] === 4 && r.at(-1)[1] === 4));
  along(curbs, (x, z) => {
    assert.ok(z > 0 || Math.abs(x - (9 + (z * 11) / 32)) >= 2.49);
    assert.ok(Math.abs(x - (29 + ((z - 5) * 0.39) / 37)) > 1.216);
  });
  along(marks, (_, z) => assert.equal(z, 0));
  for (const z of [-5.3, -3.99, -0.317, 3.94, 4.17]) {
    const x = 28.863;
    assert.equal([...paths, ...bed].filter((r) => contains(r, x, z)).length, 1);
  }
});
test("A footpath meeting a second path has one paved surface through the middle", () => {
  const { paths } = layout([
    road([-5, 0], [5, 0], 2.45, false),
    road([0, -8], [0, 8], 2.45, false),
  ]);
  for (const p of paths)
    assert.ok(p.length >= 3 && p.every((q) => q.every(Number.isFinite)));
  assert.equal(paths.filter((p) => contains(p, 0.4, 0.6)).length, 1);
});
