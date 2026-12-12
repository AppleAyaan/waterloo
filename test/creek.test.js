import { test } from "node:test";
import assert from "node:assert/strict";
import { ShapeUtils, Vector2 } from "three";
import { readFileSync } from "node:fs";
import {
  crossings,
  isCreekSpan,
  isLake,
  isPond,
  shoreline,
  shoreWalls,
} from "../src/creek-floor.js";
import { groundY, Walls } from "../src/motion.js";
import { onPlan } from "../src/plan.js";
import { rampFrame } from "../src/science-court-floor.js";
const { water, paths } = JSON.parse(
  readFileSync(new URL("../public/campus.json", import.meta.url)),
);
const ring = shoreline(water.find(isLake), water.find(isPond));
test("Laurel Creek forms a continuous cut in the ground without crossing itself", () => {
  const p = ring.map((q) => new Vector2(...q));
  assert.equal(ShapeUtils.triangulateShape(p, []).length, p.length - 2);
  assert.equal(
    paths.filter(([, path]) =>
      path.some((b, i) => i && isCreekSpan(path[i - 1], b)),
    ).length,
    3,
  );
  for (const p of [
    [-140, -55],
    [-99.72, -38.28],
    [-81.47, 25.89],
    [-88.41, 50.75],
    [-144.13, 226.14],
    [-190.5, 275.24],
    [-210, 344],
  ])
    assert.ok(onPlan(...p, ring), p.join());
  for (const p of [
    [-47, 47],
    [-70, 64],
    [-81.16, -20.44],
    [-112, 8],
  ])
    assert.ok(!onPlan(...p, ring), p.join());
});
const walls = new Walls();
shoreWalls(walls, ring);
for (const bridge of crossings) {
  test(
    bridge.name +
      " deck is clear on both sides with continuous height and solid rails",
    () => {
      for (const v of [-bridge.half + 0.51, 0, bridge.half - 0.51]) {
        let last = 0;
        for (let u = -0.65; u <= bridge.length + 0.6; u += 0.045) {
          const [x, z] = bridge.point(u, v),
            y = groundY(x, z);
          assert.ok(Math.abs(y - last) < 0.042, "height at " + u);
          assert.equal(
            walls.resolve({ x, y, z }, 0.36),
            false,
            "collision at " + u + ", " + v,
          );
          last = y;
        }
      }
      for (const side of [-1, 1]) {
        for (const u of [0.18, bridge.length / 2, bridge.length - 0.18]) {
          const [x, z] = bridge.point(u, side * (bridge.half - 0.12));
          assert.equal(walls.resolve({ x, z, y: bridge.y(u) }, 0.36), true);
        }
      }
      assert.ok(groundY(...bridge.point(bridge.length / 2, 0)) > 0.365);
    },
  );
}
test("The stepped west court meets the depressed sidewalks, lane and Ring Road", () => {
  const y = (u, v) => groundY(...rampFrame.point(u, v));
  assert.equal(y(1, -1), 0.047);
  assert.ok(Math.abs(y(1, 1.34) + 0.414) < 0.003);
  assert.ok(Math.abs(y(1, 2.43) + 0.473) < 0.001);
  assert.equal(y(1, 6.39), -0.58);
  assert.ok(Math.abs(y(1, 15.02) + 0.37) < 0.009);
  assert.ok(Math.abs(y(-15.95, 6.39)) < 0.01);
  for (let u = -16; u <= 11.6; u += 0.08)
    for (let v = -0.1; v <= 16.92; v += 0.1)
      assert.ok(
        Math.abs(y(u, v) - y(u, v - 0.1)) < 0.06,
        "abrupt grade at " + u + ", " + v,
      );
});
