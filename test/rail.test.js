import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { railLine, articulated, displacement, wheelbase } from "../src/rail.js";
const data = JSON.parse(
  fs.readFileSync(new URL("../public/campus.json", import.meta.url)),
);
test("ION keeps rigid sections and uniform speed through curved and joined track", () => {
  const line = railLine(data.rail, -6.5),
    solve = articulated(line);
  const previous = solve(0).map((v) => v.clone());
  let drift = 0,
    error = 0;
  for (let frame = 1; frame * 0.2 < line.length; frame++) {
    const a = solve(frame * 0.2);
    for (let i = 0; i < a.length; i++) {
      if (i)
        error = Math.max(
          error,
          Math.abs(a[i].distanceTo(a[i - 1]) - wheelbase),
        );
      drift = Math.max(drift, Math.abs(previous[i].distanceTo(a[i]) - 0.2));
      previous[i].copy(a[i]);
    }
  }
  assert.ok(error < 0.00001, "section length error " + error);
  assert.ok(drift < 0.0005, "motion error " + drift);
});
test("ION dwells without jumping on either side of the stop", () => {
  for (let i = -40; i <= 40; i++) assert.ok(displacement(i * 0.1) === 0);
  for (let i = -5000; i < 5000; i++) {
    const step = displacement((i + 1) / 60) - displacement(i / 60);
    assert.ok(step >= 0 && step < 0.195001);
  }
});
