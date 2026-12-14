import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { groundY, Player } from "../src/motion.js";
import { ec4Doors, ec4Levels, ec4Frame } from "../src/ec4-frame.js";
import { ec4Location } from "../src/ec4-floor.js";
import { byId, arrival } from "../src/places.js";
import { climbs, aisleSeats } from "../src/ec4-plan.js";
import { seatNear } from "../src/campus-seat.js";
const { world, doors, ec4Lift } = await offlineWorld({
  withBuildings: ["EC4"],
});
const clear = modelClearance(world, ["EC4"]);
const [main, second] = ec4Levels;
const { point, local } = ec4Frame;
function route(pts, level = main) {
  const path = pts.map(([u, v, h = level]) => [...point(u, v), h]);
  walkBothWays(world.walls, path, path[0][2], doors);
  clear(path, (x, z, h) => !!ec4Location(x, z, h));
}
const ground = (u, v) => [u, v, groundY(...point(u, v))];

test("EC4 · map arrival to lobby, vestibule and lift", () => {
  assert.equal(ec4Doors.filter((d) => !d.internal).length, 6);
  const place = byId.EC4;
  const { x, z } = arrival(place);
  route([
    ground(...local(x, z)),
    local(place.x, place.z),
    local(...place.walkIn),
    [38.89, 9.78],
  ]);
});

test("EC4 · east walk and the door to the open workspaces", () => {
  route([
    ground(84.903, 11.77),
    [78.26, 11.757],
    [77.236, 12.721],
    [76.681, 13.313],
    [72.871, 13.532],
    [72.741, 15.79],
    [70.48, 15.79],
    [61.858, 15.562],
  ]);
});
test("EC4 · west walk to 1816", () => {
  route([
    ground(-0.067, 22.34),
    [-0.067, 19.549],
    [0.37, 18.5795],
    [1.201, 17.849],
    [4.885, 17.763],
    [4.92, 15.51],
    [7.144, 15.511],
    [17.429, 15.974],
  ]);
});
test("EC4 · terminal side double doors, service room and 1047 lab", () => {
  route([ground(29.077, 35.102), [33.033, 35.124], [37.743, 35.124]]);
  route([
    [34.6565, 35.172],
    [34.6565, 31.148],
    [34.423, 29.089],
    [30.021, 29.089],
    [25.436, 28.774],
    [25.367, 25.031],
    [17.389, 24.862],
    [17.401, 18.757],
    [17.424, 15.817],
  ]);
});
test("EC4 · south corridor to 1104 through 1834", () => {
  route([
    ground(41.837, 37.234),
    [41.838, 34.041],
    [41.803, 31.481],
    [41.839, 25.97],
    [54.12, 25.982],
    [54.12, 24.471],
    [50.606, 24.475],
    [50.558, 17.58],
    [49.879, 17.147],
    [49.875, 15.722],
  ]);
});

test("EC4 · lobby, 1824 and the seminar rooms", () => {
  route([
    [38.803, 7.469],
    [42.631, 9.701],
    [42.653, 15.619],
    [55.508, 15.703],
    [55.506, 17.637],
  ]);
  route([
    [35.106, 14.621],
    [35.178, 15.593],
    [35.18, 17.029],
  ]);
  route([
    [41.328, 15.697],
    [41.329, 17.001],
  ]);
  route([
    [35.235, 14.647],
    [35.231, 15.664],
    [24.085, 15.618],
  ]);
});
test("EC4 · 1806 and the west lab floor", () => {
  route([
    [37.732, 8.652],
    [35.792, 9.555],
    [34.879, 8.781],
    [34.497, 8.62],
    [31.045, 9.023],
    [23.152, 9.9],
    [23.159, 12.315],
  ]);
  route([
    [23.168, 10.369],
    [17.814, 10.356],
    [17.533, 16.37],
  ]);
});
test("EC4 · 1821 and the east stair", () => {
  route([
    [42.664, 9.09],
    [46.688, 9.214],
    [49.765, 9.223],
    [49.804, 15.457],
    [71.285, 15.638],
  ]);
});

for (const side of [0, 1]) {
  test("EC4 · both flights to " + (side ? "2832" : "2822"), () => {
    const p = (u, v, h) => (side ? [77.606 - u, 31.3 - v, h] : [u, v, h]);
    const mid = climbs[side * 2][1][1];
    route([
      p(6.715, 15.519),
      p(4.924, 15.505),
      p(4.873, 16.425),
      p(4.149, 16.425),
      p(0.715, 16.423, mid),
      p(0.716, 14.893, mid),
      p(4.876, 14.894, second),
      p(4.913, 15.514, second),
      p(6.717, 15.51, second),
    ]);
  });
}
test("EC4 · central stair around the elevator shaft", () => {
  route([
    [36.623, 10.811],
    [36.623, 13.942, climbs[4][1][1]],
    [41.101, 13.942, climbs[5][1][1]],
    [41.101, 9.82, second],
  ]);
});
test("EC4 · 2802 to the boardroom through 2101", () => {
  route(
    [
      [38.777, 9.675],
      [41.779, 9.876],
      [42.413, 10.067],
      [43.686, 9.111],
      [43.743, 7.237],
      [45.673, 7.235],
      [45.734, 5.101],
      [50.617, 5.079],
    ],
    second,
  );
  assert.match(ec4Location(...point(47.113, 7.642), second), /2101A/);
});
test("EC4 · north offices, centre passage and both upper wings", () => {
  route(
    [
      [38.739, 9.678],
      [36.147, 9.619],
      [35.416, 10.144],
      [34.337, 9.227],
      [33.875, 8.918],
      [27.982, 8.871],
      [28.229, 15.514],
      [6.729, 15.07],
    ],
    second,
  );
  route(
    [
      [28.017, 15.513],
      [31.804, 15.58],
      [35.134, 15.571],
      [35.099, 14.166],
      [35.085, 11.055],
    ],
    second,
  );
  route(
    [
      [42.528, 10.961],
      [42.559, 15.613],
      [43.979, 15.626],
      [43.99, 21.573],
      [36.347, 21.514],
      [36.348, 24.31],
    ],
    second,
  );
  route(
    [
      [40.527, 21.191],
      [40.513, 24.212],
    ],
    second,
  );
  route(
    [
      [51.388, 15.621],
      [53.105, 15.737],
    ],
    second,
  );
  route(
    [
      [61.937, 15.101],
      [65.34, 15.111],
      [71.168, 15.802],
    ],
    second,
  );
  route(
    [
      [43.983, 21.53],
      [45.58, 21.535],
      [45.618, 23.918],
      [54.746, 23.916],
      [54.748, 21.641],
    ],
    second,
  );
});
test("EC4 · doors open from either side", () => {
  for (const { name, x, z, y, angle, internal } of ec4Doors) {
    if (!internal) continue;
    const end = (d) => local(x + Math.sin(angle) * d, z + Math.cos(angle) * d);
    try {
      route([end(0.489), end(-0.489)], y);
    } catch (error) {
      throw new Error(name + " " + error.message);
    }
  }
});
test("EC4 · aisle chairs have a clear approach", () => {
  const found = new Set();
  for (const [u, v, top, a, right] of aisleSeats) {
    const [sx, sz] = point(u, v);

    for (let d = 0.545; d < 1.081; d += 0.04) {
      const o = d * (right ? 1 : -1);
      const [x, z] = point(u + Math.cos(a) * o, v - Math.sin(a) * o);
      const sample = { x, z, y: groundY(x, z, top - 0.47) };
      const seat = seatNear(sample);
      if (seat?.x !== sx || seat?.z !== sz || world.walls.blocked(sample, 0.32))
        continue;
      found.add(seat.id);

      break;
    }
  }
  assert.equal(found.size, 64);
});
test("EC4 · lift 1803 opens to both landings", () => {
  const p = new Player();
  p.place(...point(38.89, 9.891), 0, main);
  for (const i of [1, 0]) {
    const buttons = [];
    assert.ok(ec4Lift.at(p));
    ec4Lift.call(
      p,
      () => {},
      (s, f) => buttons.push([s, f]),
      () => {},
      () => {},
    );
    buttons.find(([s]) => s.startsWith(i + 1 + " ·"))[1]();
    for (let t = 0; t < 1200 && ec4Lift.moving; t++) ec4Lift.advance(p, 1 / 90);
    assert.equal(groundY(p.x, p.z, p.y), ec4Levels[i]);
    assert.ok(!world.walls.blocked(p, 0.31));
  }
});
