import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { groundY } from "../src/motion.js";
import { clearRoad } from "../src/driving.js";
import { crossingFrame } from "../src/track-crossings.js";
import { crossingTimes } from "../src/track-gates.js";
import { halfLength } from "../src/rail.js";
import { headway, northArrival } from "../src/ion.js";
import {
  plazaSouth,
  university,
  railFences,
  railPoint,
  universitySites,
} from "../src/university-rail.js";
import { walkBothWays } from "./walk.js";
import { trafficPlan } from "../src/traffic.js";
import { readFileSync } from "node:fs";

const { world } = await offlineWorld();
const { track, walls } = world;
const { trailPlanting } = await import("../src/laurel-south.js");
const data = JSON.parse(
  readFileSync(new URL("../public/campus.json", import.meta.url)),
);
trailPlanting(data);
for (const [x, z] of data.trees) {
  if (x < 310 || x > 522 || z < 45 || z > 290) continue;
  const y = groundY(x, z);
  walls.between(y - 0.42, y + 4.092).add([x, z], [x, z], 0.18);
}
const away = { x: 290, z: 9, y: 0 };
function sample(x, z) {
  return { x, z, y: groundY(x, z) };
}
const blocked = (pos, r = 0.31) => walls.blocked(sample(...pos), r);

test("The chains on both sides reach the south Plaza walk and continue to University", () => {
  for (const fence of railFences) {
    for (let i = 1; i < fence.length; i++) {
      const [x, z] = fence[i - 1],
        [a, b] = fence[i];
      const n = Math.ceil(Math.hypot(x - a, z - b) / 0.16);
      for (let j = 0; j <= n; j++) {
        const p = [x + ((a - x) * j) / n, z + ((b - z) * j) / n];
        assert.ok(blocked(p, 0.12), "gap at " + p);
      }
    }
  }
  for (const [x, z] of [
    [356.743, 76.747],
    [368.787, 74.762],
  ])
    assert.ok(blocked([x, z]));
});

test("The Plaza walk and all four University sidewalk gates wait for the entire train on both lines", () => {
  for (const site of universitySites) {
    const { at } = crossingFrame(site);
    const crossings =
      site === plazaSouth
        ? [
            [-6.293, 0],
            [6.396, 0],
          ]
        : [
            [-6.657, -12.36],
            [6.457, -12.36],
            [-6.995, 12.45],
            [7.438, 12.45],
            [-7.934, 4.91],
            [7.932, -4.91],
          ];
    for (const [i, line] of track.lines.entries()) {
      const [first, last] = crossingTimes(site, line);
      // Test the actual simulation clock including University at the
      // half-headway discontinuity, in three consecutive service cycles.
      for (const cycle of [-1, 0, 1]) {
        for (let phase = first; phase <= last + 0.001; phase += 0.093) {
          const t = cycle * headway + (i ? northArrival - phase : phase);
          track(0, away, null, t);
          for (const [u, v] of crossings)
            assert.ok(blocked(at(u, v)), `${i} gate open at ${t} (${u},${v})`);
        }
      }
    }
    track(0, away, null, -13);
    for (const [u, v] of crossings)
      assert.ok(!blocked(at(u, v)), "arm still down at " + [u, v]);
  }
});

test("Both south crossings allow a player already on the rails to walk out", () => {
  for (const site of universitySites) {
    const { at } = crossingFrame(site);
    const [a, b] = crossingTimes(site, track.lines[0]);
    for (const direction of [-1, 1]) {
      for (const v of site === plazaSouth ? [0] : [-12.274, 12.343]) {
        for (let u = 0; u < 10; u += 0.04) {
          const [x, z] = at(direction * u, v);
          track(0, sample(x, z), null, (a + b) / 2);
          assert.ok(!blocked([x, z], 0.44), "blocked exit at " + [x, z]);
        }
      }
    }
  }
});
test("The pedestrian decks meet both paths without a step or an obstruction", () => {
  track(0, away, null, -13);
  for (const site of universitySites) {
    const { at } = crossingFrame(site);
    for (const v of site === plazaSouth
      ? [-0.91, 0, 0.91]
      : [-12.72, -11.619, 11.616, 12.762]) {
      let prior;
      for (let u = -10; u <= 10; u += 0.035) {
        const pos = at(u, v);
        const y = groundY(...pos);
        assert.ok(!blocked(pos), "blocked " + [u, v] + " near " + pos);
        if (prior !== undefined)
          assert.ok(
            Math.abs(y - prior) < 0.013,
            "step " + [u, v] + " near " + pos,
          );
        prior = y;
      }
    }
  }
});

test("Each University approach takes a full car, then stops it when the boom drops", () => {
  const { at } = crossingFrame(university);
  const [a, b] = crossingTimes(university, track.lines[0]);
  for (const side of [-1, 1]) {
    for (const lane of [3.129, 6.411]) {
      function clear(u) {
        const pos = sample(...at(u, lane * side));
        return clearRoad(
          {
            ...pos,
            length: 5.036,
            angle: university[2] + Math.PI / 2 + Math.atan(-university[6]),
          },
          walls,
        );
      }
      track(0, away, null, -13);
      for (let u = -22; u <= 22; u += 0.1)
        assert.ok(clear(u), "blocked lane " + [u, lane * side]);
      track(0, away, null, (a + b) / 2);
      assert.ok(!clear(-9.7 * side));
    }
  }
});

test("Both crosswalks connect Ring, the trail, the shops and the University refuge", () => {
  track(0, away, null, -13);
  for (const route of [
    [
      [-31.693, -9.228],
      [-20.004, -9.14],
      [-14.31, -8.57],
      [-11.498, -7.113],
      [-10.694, -1.984],
      [-9.693, 1.477],
      [11.25, 1.477],
      [15.237, 2.016],
      [18.906, 5.131],
      [24.04, 8.68],
      [40.814, 16.449],
    ],
    [
      [-11.497, -120.96],
      [-12.093, -80.76],
      [-11.848, -36.52],
      [-11.385, -10.416],
      [-10.614, 2.12],
      [-10.677, 22.181],
      [-10.552, 37.021],
      [-11.288, 42.25],
      [-15.608, 47.571],
      [-22.653, 51.317],
    ],
    [
      [-47.072, 37.932],
      [-37.582, 43.12],
      [-27.518, 49.594],
      [-23.96, 51.395],
      [-19.543, 63.971],
      [-15.966, 77.214],
      [-13.805, 80.514],
      [-12.809, 98.727],
    ],
  ]) {
    const path = route.map(([u, v]) => railPoint(u, v));
    walkBothWays(walls, path, groundY(...path[0]));
  }
});

test("The 12.19 m bus body, mirrors and folded bike rack clear the railings around the Ring turn", () => {
  const { pose, lanes, road } = trafficPlan();
  const start = road.locate(338, 77).s,
    end = road.locate(366, 261).s;
  assert.ok(end - start > 180);
  const front = 12.19 / 2 - 2.6;
  for (const lane of lanes) {
    for (let d = start; d < end; d += 0.28) {
      const { x, z, angle } = pose({
        u: lane.param(d),
        kind: "bus",
        lane,
        front,
        rear: front - 6.198,
      });
      const dx = Math.sin(angle),
        dz = Math.cos(angle);
      const axle = (along, side) => [
        x + along * dx + side * dz,
        z + along * dz - side * dx,
      ];
      for (const side of [-1, 1]) {
        for (let j = -6.095; j < 6.11; j += 0.252) {
          const point = axle(j, side * 1.216);
          assert.ok(!blocked(point, 0.145), "body at " + point);
        }
        const mirror = axle(5.92, side * 1.502);
        assert.ok(!blocked(mirror, 0.088), "mirror at " + mirror);
      }
      for (const y of [-0.91, -0.48, 0, 0.48, 0.91]) {
        const rack = axle(6.249, y);
        assert.ok(!blocked(rack, 0.227), "bike rack at " + rack);
      }
    }
  }
});

test("The booms protect the entire rendered train on both routes across the clock wrap", () => {
  const visits = new Map(universitySites.map((site) => [site, new Set()]));
  for (let i = 0; i < 2 * headway * 15; i++) {
    track(0, away, null, i / 15);
    for (const trip of track.trips) {
      if (Math.abs(trip.position.z - 202) > 62) continue;
      const joints = trip.solve(trip.distance + halfLength);
      for (const site of universitySites) {
        const { local, at } = crossingFrame(site);
        const [nose, tail] = [joints[0], joints.at(-1)].map(
          (p) => local(p.x, p.z)[1],
        );
        if (nose < -site[3] / 2 || tail > site[3] / 2) continue;
        visits.get(site).add(trip);
        for (const dir of [-1, 1]) {
          const [u, v] =
            site === university
              ? [dir * 7.932, -dir * 4.481]
              : [dir === 1 ? 6.396 : -6.293, 0];
          assert.ok(
            blocked(at(u, v)),
            "train on open deck at " + [site[0], i / 15, trip.direction],
          );
        }
      }
    }
  }
  for (const trips of visits.values()) assert.equal(trips.size, 4);
});

test("The Nova bus clears both curves from the ION deck to Lester and can pull alongside the UW Place stops", () => {
  // Measured outside lane centres, with the pull-ins against each bus platform.
  // prettier-ignore
  const routes = [
    [[462.4,217],[477,210.1],[492,202],[510,194.8],[528,188.51],[544,184.6],
     [558,182.86],[578,181.65],[596,181.57],[625,181.56],[635,181.67],
     [643,182.67],[650,183.38],[660,183.39],[667,182.55],[680,181.67],
     [720,181.8],[765,181.96],[812,182],[858,182.1],[910,182.2]],
    [[910,171.92],[856,171.9],[808,171.86],[750,171.05],[705,169.61],
     [688,168.31],[673,167.78],[659,167.56],[641,168.39],[611,168.52],
     [591,168.69],[568,169.45],[545,171.3],[517,177.82],[492,187.64],
     [470,196.74],[457,203.6]],
  ];
  const front = 12.19 / 2 - 2.6;
  for (const route of routes) {
    let rear;
    for (let i = 1; i < route.length; i++) {
      const [x, z] = route[i - 1],
        dx = route[i][0] - x,
        dz = route[i][1] - z;
      const length = Math.hypot(dx, dz);
      rear ??= [x - (6.198 * dx) / length, z - (6.198 * dz) / length];
      for (let d = 0; d < length; d += 0.6) {
        const u = x + (d * dx) / length,
          v = z + (d * dz) / length;
        const a = Math.atan2(v - rear[1], u - rear[0]);
        const at = (s, w) => [
          u + s * Math.cos(a) - w * Math.sin(a),
          v + s * Math.sin(a) + w * Math.cos(a),
        ];
        rear = at(-6.198, 0);
        for (const side of [-1, 1]) {
          for (const [s, w] of [
            [2.6, 1.575],
            [-front, 1.295],
            [-front - 6.095, 1.295],
            [2.93, 0.84],
          ]) {
            const corner = at(s, side * w);
            assert.ok(!blocked(corner, 0.08), "Bus clearance at " + corner);
          }
        }
      }
    }
  }
});
