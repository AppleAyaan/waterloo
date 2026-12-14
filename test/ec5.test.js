import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { groundY, Player } from "../src/motion.js";
import { ec5Doors, ec5Levels, ec5Frame } from "../src/ec5-frame.js";
import { ec5Location } from "../src/ec5-floor.js";
import { byId, arrival } from "../src/places.js";
import { climbs, aisleSeats } from "../src/ec5-plan.js";
import { seatNear } from "../src/campus-seat.js";

const { world, doors, ec5Lift } = await offlineWorld({
  withBuildings: ["EC5"],
});
const clear = modelClearance(world, ["EC5"]);
const [main, second, third, fourth] = ec5Levels;
const { point, local } = ec5Frame;
function route(pts, level = main) {
  const path = pts.map(([u, v, h = level]) => [...point(u, v), h]);
  walkBothWays(world.walls, path, path[0][2], doors);
  clear(path, (x, z, h) => !!ec5Location(x, z, h));
}

test("EC5 · six exterior doors, map arrival and both glass vestibules", () => {
  const outside = ec5Doors.filter((d) => !d.internal);
  assert.equal(outside.length, 6);
  for (const { x, z, angle } of outside) {
    const at = (s) => {
      const X = x + Math.sin(angle) * s,
        Z = z + Math.cos(angle) * s;
      return [...local(X, Z), groundY(X, Z)];
    };
    route([at(9), at(1), at(0), at(-0.52)]);
  }
  const place = byId.EC5;
  const { x, z } = arrival(place);
  route([
    [...local(x, z), groundY(x, z)],
    [...local(place.x, place.z)],
    [...local(...place.walkIn)],
  ]);
  route([
    [8.33, 46.3],
    [9.82, 44.95],
    [11.609, 43.399],
    [12.849, 42.001],
    [13.733, 41.126],
    [20.992, 41.17],
    [32.786, 41.3],
    [32.783, 29.623],
    [32.8, 27.433],
    [31.321, 25.104],
    [32.573, 23.876],
  ]);
});

test("EC5 · courtyard planting stays outside the ground floor", async () => {
  const { ec5Planting } = await import("../src/ec5-court.js");
  for (const [x, z] of ec5Planting()) {
    assert.equal(ec5Location(x, z, main), undefined, `shrub at ${x}, ${z}`);
  }
});

test("EC5 · café orders and both sides of the angled training corridor", () => {
  const tim = world.actions.find((a) => a.building === "EC5");
  assert.equal(tim.store.name, "Tim Hortons");
  assert.equal(ec5Location(tim.x, tim.z, tim.y), "EC5 · Tim Hortons");
  route([[32.778, 33.81], local(tim.x, tim.z)]);
  route([
    [31.343, 41.411],
    [38.846, 42.029],
    [40.794, 42.041],
    [40.795, 40.786],
    [40.872, 37.001],
    [40.611, 32.358],
  ]);
  route([
    [40.807, 42.116],
    [43.047, 42.11],
    [48.875, 38.26],
    [50.139, 38.149],
    [50.139, 40.668],
    [50.143, 48.737],
  ]);
  route([
    [38.873, 42.069],
    [39.246, 43.605],
    [41.506, 43.609],
  ]);
  route([
    [50.921, 38.127],
    [50.909, 34.028],
    [50.906, 28.647],
    [50.967, 27.964],
  ]);
  route([
    [50.412, 37.482],
    [54.003, 37.416],
    [54.208, 38.902],
    [53.102, 39.372],
    [53.13, 40.689],
  ]);
  assert.equal(ec5Location(...point(46.5, 39.32), main), "East Campus 5");
});

test("EC5 1111 · both side aisles and the stage stair to corridor 1813", () => {
  route([
    [13.692, 41.093],
    [12.394, 38.625],
    [11.403, 38.606],
    [8.38, 38.593],
    [8.264, 36.025],
    [10.388, 35.966],
    [10.577, 36.639],
    [20.531, 36.623, 2.282],
    [21.201, 33.27, 2.282],
  ]);
  route([
    [5.806, 26.887],
    [5.806, 29.466],
    [10.349, 29.511],
    [10.733, 28.872],
    [21.761, 28.892, 2.282],
    [21.762, 32.658, 2.282],
  ]);
  route([
    [20.37, 36.048, 2.282],
    [24.049, 36.15, 2.282],
    [24.022, 34.15, 2.282],
    [23.776, 29.413],
    [23.77, 26.693],
  ]);
});

test("EC5 · Waterloo Studio, production rooms and the north exit", () => {
  route([
    [18.063, 0.46],
    [18.216, 2.199],
    [18.225, 4.836],
    [19.866, 5.124],
    [19.838, 26.735],
    [23.577, 26.747],
  ]);
  route([
    [18.216, 4.836],
    [10.233, 4.85],
    [10.288, 9.917],
    [10.019, 15.535],
    [11.833, 15.534],
    [11.833, 19.997],
    [11.809, 22.762],
  ]);
  route([
    [9.447, 17.674],
    [7.438, 19.138],
    [7.196, 25.005],
    [5.804, 26.433],
    [5.804, 29.323],
  ]);
  route([
    [28.244, 5.163],
    [19.799, 5.181],
  ]);
  route([
    [10.02, 11.976],
    [14.667, 11.935],
  ]);
  route([
    [19.894, 16.629],
    [22.524, 16.629],
    [22.531, 21.875],
    [24.547, 23.729],
  ]);
});

test("EC5 · three stairwells from ground to fourth and back", () => {
  route([
    [13.743, 41.207],
    [17.79, 41.192],
    [17.477, 42.446],
    [16.369, 42.848],
    [15.676, 43.632],
    [13.022, 46.841, 6.242],
  ]);
  for (let k = 0; k < 3; k++) {
    const pts = [];
    for (const [a, b] of climbs.slice(k * 6, k * 6 + 6)) {
      // Turn on the landing half a metre past the nosing.
      const l = Math.hypot(a[0] - b[0], a[2] - b[2]);
      for (const [p, q] of [
        [a, b],
        [b, a],
      ])
        pts.push([
          p[0] + (0.538 * (p[0] - q[0])) / l,
          p[2] + (0.538 * (p[2] - q[2])) / l,
          p[1],
        ]);
    }
    route(pts);
  }
});

test("EC5 · upper floor routes between stair cores and elevator landings", () => {
  for (const level of [second, third, fourth]) {
    route(
      [
        [19.101, 41.418],
        [17.384, 43.763],
      ],
      level,
    );
    route(
      [
        [18.989, 43.221],
        [19.814, 43.971],
        [52.125, 43.956],
        [52.153, 36.141],
        [50.905, 36.184],
        [50.905, 34.556],
      ],
      level,
    );
  }
  route(
    [
      [18.222, 3.158],
      [18.224, 4.634],
      [20.891, 7.214],
      [20.891, 11.89],
      [13.51, 11.973],
      [8.433, 11.993],
      [8.444, 28.258],
      [8.786, 35.796],
      [12.513, 36.418],
      [14.411, 38.57],
      [15.318, 38.76],
      [15.453, 40.8],
      [18.72, 40.94],
    ],
    second,
  );
  route(
    [
      [18.222, 3.158],
      [18.224, 4.634],
      [17.85, 7.342],
      [17.691, 30.862],
      [15.71, 31.119],
      [15.526, 38.5],
      [16.042, 40.103],
      [18.721, 40.94],
    ],
    third,
  );
  route(
    [
      [18.222, 3.158],
      [18.224, 4.634],
      [17.614, 7.552],
      [17.614, 22.095],
      [15.428, 22.484],
      [15.357, 39.002],
      [15.599, 40.334],
      [18.5, 40.94],
    ],
    fourth,
  );
});

test("EC5 · seminar, multipurpose and meeting rooms", () => {
  route(
    [
      [21.001, 40.993],
      [15.136, 41.074],
      [15.107, 30.973],
      [21.507, 31.039],
      [21.532, 28.663],
    ],
    second,
  );
  route(
    [
      [15.04, 31.053],
      [15.021, 29.184],
      [14.946, 26.843],
    ],
    second,
  );
  route(
    [
      [21.001, 40.995],
      [15.702, 40.859],
      [15.629, 31.057],
      [27.3, 30.847],
      [27.27, 28.856],
      [27.729, 26.544],
    ],
    third,
  );
  route(
    [
      [20.915, 41.012],
      [15.142, 40.942],
      [15.157, 31.087],
      [22.974, 31.088],
      [22.973, 26.663],
    ],
    fourth,
  );
  route(
    [
      [15.446, 31.093],
      [15.459, 25.03],
      [18.833, 24.991],
    ],
    fourth,
  );
});

test("EC5 · each end seat can be taken from a clear spot on its own aisle", () => {
  const found = new Set();
  for (const [u, v, top, a, right] of aisleSeats) {
    const [sx, sz] = point(u, v);
    for (let d = 0.54; d < 1.06; d += 0.04) {
      const offset = d * (right ? 1 : -1);
      const [x, z] = point(u + Math.cos(a) * offset, v - Math.sin(a) * offset);
      const sample = { x, z, y: groundY(x, z, top - 0.47) };
      const seat = seatNear(sample);
      if (seat?.x !== sx || seat?.z !== sz || world.walls.blocked(sample, 0.32))
        continue;
      found.add(seat.id);
      break;
    }
  }
  assert.equal(found.size, 73);
  assert.equal(
    [...found].filter((id) => id.startsWith("EC5/1111/")).length,
    16,
  );
});

test("EC5 · both elevator cars serve all four landings", () => {
  for (const u of [20.649, 23.16]) {
    const p = new Player();
    const [x, z] = point(u, 40.927);
    p.place(x, z, 0, main);
    for (const i of [3, 2, 1, 0]) {
      const buttons = [];
      assert.ok(ec5Lift.at(p));
      ec5Lift.call(
        p,
        () => {},
        (s, f) => buttons.push([s, f]),
        () => {},
        () => {},
      );
      buttons.find(([s]) => s.startsWith(i + 1 + " ·"))[1]();
      for (let t = 0; t < 1200 && ec5Lift.moving; t++)
        ec5Lift.advance(p, 1 / 90);
      assert.equal(groundY(p.x, p.z, p.y), ec5Levels[i]);
      assert.ok(!world.walls.blocked(p, 0.31));
    }
  }
});
