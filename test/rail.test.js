import { stationDatum } from "../src/east-grade.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  railLine,
  articulated,
  displacement,
  campusDwell,
} from "../src/rail.js";
import { ionLengths } from "../src/ion-model.js";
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
          Math.abs(a[i].distanceTo(a[i - 1]) - ionLengths[i - 1]),
        );
      drift = Math.max(drift, Math.abs(previous[i].distanceTo(a[i]) - 0.2));
      previous[i].copy(a[i]);
    }
  }
  assert.ok(error < 0.00001, "section length error " + error);
  assert.ok(drift < 0.0005, "motion error " + drift);
});
test("ION dwells without jumping on either side of the stop", () => {
  for (let i = -5 * campusDwell; i <= 5 * campusDwell; i++)
    assert.ok(displacement(i * 0.1) === 0);
  for (let i = -5000; i < 5000; i++) {
    const step = displacement((i + 1) / 60) - displacement(i / 60);
    assert.ok(step >= 0 && step < 0.195001);
  }
});

import { location, point, length, deck, heightAt } from "../src/island.js";
import { groundY } from "../src/motion.js";
import { byId, arrival } from "../src/places.js";

test("both tracks maintain boarding clearance along one continuous island", () => {
  for (const offset of [-6.5, 0]) {
    const line = railLine(data.rail, offset);
    const side = offset < 0 ? -1 : 1;
    let count = 0;
    for (let d = line.station - 50; d < line.station + 60; d += 0.25) {
      const p = line.sample(d);
      const [s, r] = location(p.x, p.z);
      if (s < 0 || s > length) continue;
      assert.ok(Math.abs(side * r - 3.81) < 0.001);
      if (s >= 7.1 && s <= length - 5.5) {
        const gap = side * r - 1.392 - 2.3;
        assert.ok(gap > 0.08 && gap < 0.15);
        count++;
      }
    }
    assert.ok(count > 260);
  }
  const { x, z } = arrival(byId.ION);
  assert.equal(groundY(x, z), deck);
  for (const r of [-1, 1]) {
    let prior = stationDatum;
    for (let s = -1; s < length + 1; s += 0.05) {
      const height = groundY(...point(s, r));
      assert.ok(Math.abs(height - heightAt(s)) < 0.0001);
      assert.ok(Math.abs(height - prior) < 0.005);
      prior = height;
    }
  }
});

import {
  eastGrade,
  transects,
  ringSteps,
  shopDatum,
  engineeringDatum,
  plazaDatum,
} from "../src/east-grade.js";
import { columbiaEnd } from "../src/columbia-ties.js";
import { columbiaStart } from "../src/columbia-west-grade.js";
test("Davis, Ring Road, the pond, engineering and plaza keep their relative elevations", () => {
  for (const [x, z, y] of [
    [293.001, -32, 0],
    [ringSteps.toe, -32, ringSteps.low],
    [ringSteps.crest, -32, ringSteps.high],
    [316, -140, stationDatum],
    [302.17, 36, shopDatum],
    [336, -126, -1.126],
    [369, -34, engineeringDatum],
    [454, 67, plazaDatum],
    [454, 76, 3.29],
    [427.27, 82.34, 2.63],
    [430.949, 89.79, 2.48],
    [450, 84, 3.065],
    [417, 92, 2.47],
    [449.858, 147.624, 1.89],
    [439, 122, 2.17],
    [427, 114, 1.97],
  ]) {
    assert.ok(
      Math.abs(eastGrade(x, z) - y) < 0.05,
      "elevation at " + x + "," + z,
    );
  }
  for (const { z, points } of transects) {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i];
      assert.ok(x > points[i - 1][0]);
      if (z <= columbiaEnd && x >= columbiaStart) continue;
      const q = eastGrade(x, z);
      if (q !== undefined)
        assert.ok(Math.abs(y - q) < 1e-6, [x, z, y, q].join(" "));
    }
  }
});
test("both ION running lines stay on the sloping bed south of the platform", () => {
  for (const offset of [-6.5, 0]) {
    const line = railLine(data.rail, offset);
    let last;
    for (let d = line.station; d < line.station + 295; d += 0.25) {
      const p = line.sample(d);
      assert.ok(Math.abs(p.y - eastGrade(p.x, p.z)) < 0.003);
      if (last) assert.ok(Math.abs(p.y - last.y) < 0.011, JSON.stringify(p));
      last = p;
    }
  }
});
