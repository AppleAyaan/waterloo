import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Group, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { groundY } from "../src/motion.js";
import {
  railLine,
  articulated,
  displacement,
  halfLength,
} from "../src/rail.js";
import { headway } from "../src/ion.js";
import { armTravel, crossingTimes } from "../src/track-gates.js";
import { crossingFrame } from "../src/track-crossings.js";
import {
  trackBed,
  trackSpans,
  freightOffset,
  trackBallast,
} from "../src/track-bed.js";
import {
  crossings,
  eastGrade,
  rampCrossing,
  tutteCrossing,
} from "../src/east-grade.js";

const data = JSON.parse(
  readFileSync(new URL("../public/campus.json", import.meta.url)),
);
const lines = [railLine(data.rail, -6.5), railLine(data.rail, 0)];

test("rail heads stay within one centimetre of the train path throughout both bends", () => {
  let triangles = 0;
  for (const [side, line] of lines.entries()) {
    const d = trackSpans(line);
    for (let i = 1; i < d.length; i++) {
      const p = line.sample(d[i - 1]),
        q = line.sample(d[i]);
      for (let j = 0; j <= 24; j++) {
        const t = j / 24;
        const actual = line.sample(d[i - 1] * (1 - t) + d[i] * t);
        assert.ok(p.clone().lerp(q, t).distanceTo(actual) < 0.01);
      }
    }
    const group = new Group();
    trackBed({ group, box() {} }, line, side === 0);
    for (const mesh of group.children) {
      const g = mesh.geometry;
      triangles += g.index.count / 3;
      assert.ok(g.attributes.normal.array.every(Number.isFinite));
      for (let i = 0; i < g.index.count; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) =>
          new Vector3().fromBufferAttribute(
            g.attributes.position,
            g.index.getX(i + k),
          ),
        );
        assert.ok(
          c.sub(a).cross(b.sub(a)).length() > 1e-7,
          "collapsed running rail",
        );
      }
    }
  }
  assert.ok(triangles < 16000, triangles + " rail profile triangles");
  assert.equal(freightOffset(-13), 0);
  assert.equal(freightOffset(23), -0.39);
  assert.equal(freightOffset(97), 0);
});

test("one continuous ballast bed keeps the grass below both running rails", () => {
  const faces = [];
  trackBallast(
    {
      face(p) {
        if (p[2][0] - p[1][0] > 1) faces.push(p);
      },
    },
    lines,
  );
  for (const line of lines) {
    let i = 0;
    for (let d = 3; d < line.length - 3; d += 0.23) {
      const p = line.sample(d);
      if (p.z < -281 || p.z > 226) continue;
      while (i < faces.length - 1 && faces[i][1][2] < p.z) i++;
      const [a, b, c, e] = faces[i];
      const u = (p.z - a[2]) / (b[2] - a[2]);
      const l = (1 - u) * a[0] + u * b[0],
        r = (1 - u) * e[0] + u * c[0];
      const h = (1 - u) * a[1] + u * b[1];
      for (const dx of [-0.84, 0, 0.84]) {
        const x = p.x + dx;
        const y = h + ((x - l) / (r - l)) * ((1 - u) * e[1] + u * c[1] - h);
        assert.ok(l < x && x < r);
        assert.ok(y > (eastGrade(x, p.z) ?? 0) - 0.018);
        assert.ok(y < p.y + 0.03);
      }
    }
  }
});

test("the shared train clock closes gates over both ends of each moving consist", () => {
  const line = lines[0],
    solve = articulated(line);
  for (const site of crossings) {
    const times = crossingTimes(site, line);
    const { local } = crossingFrame(site);
    assert.equal(armTravel(times[0] - 8, times), 0);
    assert.equal(armTravel(times[1] + 6, times), 0);
    let seen = 0;
    for (let i = -2100; i <= 2100; i++) {
      const t = i / 60;
      const axles = solve(line.station + halfLength + displacement(t));
      const [head, tail] = [axles[0], axles.at(-1)].map(
        (p) => local(p.x, p.z)[1],
      );
      if (head > -site[3] / 2 && tail < site[3] / 2) {
        assert.equal(armTravel(t, times), 1);
        seen++;
      }
    }
    assert.ok(seen > 130);
  }
});

test("all four walk surfaces meet the paths, raised gates clear them and lowered arms allow exit", async () => {
  const { world } = await offlineWorld();
  for (const site of crossings) {
    const { at } = crossingFrame(site);
    const outside = { x: 280, z: -20 };
    function blocked(u, v) {
      const [x, z] = at(u, v);
      return world.walls.resolve({ x, z, y: groundY(x, z) }, 0.31);
    }
    world.track(0, outside, () => {}, 0);
    for (const v of [-1, 0, 1]) {
      let prior;
      for (let u = -site[4] / 2 - 1.5; u <= site[4] / 2 + 1.5; u += 0.02) {
        const y = groundY(...at(u, v));
        if (prior !== undefined)
          assert.ok(
            Math.abs(y - prior) < 0.007,
            [site[0], u, v, y, prior].join(" "),
          );
        prior = y;
        assert.equal(
          blocked(u, v),
          false,
          "raised crossing " + [site[0], u, v],
        );
      }
    }
    const [first, last] = crossingTimes(site, lines[0]);
    const clock = headway + (first + last) / 2;
    world.track(0, outside, () => {}, clock);
    const approach = site[4] / 2 - 0.771;
    if (site !== rampCrossing) {
      const v = site === tutteCrossing ? 1 : 0;
      for (const side of [-1, 1]) assert.ok(blocked(side * approach, side * v));
      for (const radius of [0.31, 0.44]) {
        for (const side of [-1, 1]) {
          function step(u) {
            const [x, z] = at(side * u, side * v);
            const p = { x, z, y: groundY(x, z) };
            world.track(0, p, () => {}, clock);
            return world.walls.resolve(p, radius);
          }
          for (let u = 0; u < site[4] / 2 + 1; u += 0.025)
            assert.equal(
              step(u),
              false,
              "exit blocked " + [site[0], side, radius, u],
            );
          let stopped = false;
          for (let u = site[4] / 2 + 1; u > 0; u -= 0.025) {
            if (step(u)) {
              stopped = true;
              break;
            }
          }
          assert.ok(stopped, "re-entry unblocked " + [site[0], side, radius]);
        }
      }
    }
  }
});
