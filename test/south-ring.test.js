import test from "node:test";
import assert from "node:assert/strict";
import { Matrix4 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { modelClearance } from "./model-clearance.js";
import { walkBothWays } from "./walk.js";
import { clearRoad } from "../src/driving.js";
import { advanceSeat, leaveSeat, takeSeat } from "../src/campus-seat.js";
import { platformPoint } from "../src/south-benches.js";
import { Player, groundY } from "../src/motion.js";
import { axlePlane } from "../src/parking-grade.js";
import {
  southBanks,
  southGrade,
  southParkStations,
} from "../src/south-grade.js";
import { hageyStations } from "../src/hagey-stations.js";
import { hStations } from "../src/h-stations.js";
import { stopStations } from "../src/sch-stop.js";
import { hPoint, hAngle } from "../src/h-grade.js";
import { installHGates } from "../src/h-gates.js";
import { installSeagram, seagramPhase } from "../src/seagram.js";
import { southTrees } from "../src/south-trees.js";
import { receivingBays, southBays } from "../src/south-parking.js";

const { world, doors } = await offlineWorld({
  withCars: true,
  withBuildings: ["SouthRing", "LotH", "SCH"],
});
// The offline world omits forest rendering. Include its new trunk
// colliders in the same walking and driving sweeps as the GLBs.
const data = { trees: [] };
southTrees(data);
for (const [x, z] of data.trees) {
  const base = southGrade(x, z);
  world.walls.between(base - 0.42, base + 4.092).add([x, z], [x, z], 0.18);
}
const check = modelClearance(world, ["SouthRing", "LotH", "SCH"]);
const ground = (x, z) => [x, z, groundY(x, z)];
function walk(route) {
  const path = route.map(([u, v]) => ground(...hPoint(u, v)));
  walkBothWays(world.walls, path, path[0][2]);
  check(path);
}

test("The five Tatham aprons have a continuous bed for the 23 mm paving", () => {
  for (const [x, z, u, v] of [
    [110.6, 311.87, 110.6, 315],
    [90.04, 293.12, 92.5, 293.12],
    [90.982, 319.06, 90.982, 320.77],
    [90.982, 338.27, 90.982, 339.97],
    [96.81, 254.388, 98.53, 254.388],
  ]) {
    for (let j = 0; j <= 12; j++) {
      const y = southGrade(x + ((u - x) * j) / 12, z + ((v - z) * j) / 12);
      assert.ok(Math.abs(y + 0.023 - 1.553) < 0.001);
    }
  }
});

test("The Lot A survey reaches the park at every shared sample", () => {
  for (const [x, y] of southParkStations)
    assert.ok(Math.abs(southGrade(x, 635) - y) < 0.001);
  assert.ok(Math.abs(southGrade(254.5, 635) + 6.629) < 0.01);
});

for (const [name, stations] of [
  ["Lot H", hStations],
  ["Route 30 platform", stopStations],
]) {
  test(name + " joins Ring without a step in the original survey", () => {
    const [us, north] = stations[1];
    const lo = us[0],
      hi = us.at(-1);
    const top = north[0][0],
      bottom = stations[2][1].at(-1)[0];
    for (const [a, b] of [
      [
        [lo, top],
        [hi, top],
      ],
      [
        [lo, bottom],
        [hi, bottom],
      ],
      [
        [lo, top],
        [lo, bottom],
      ],
      [
        [hi, top],
        [hi, bottom],
      ],
    ]) {
      for (let k = 0; k <= 1400; k++) {
        const [x, z] = hPoint(
          a[0] + ((b[0] - a[0]) * k) / 1400,
          a[1] + ((b[1] - a[1]) * k) / 1400,
        );
        const before = southBanks[0].height(x, z) ?? southBanks[1].height(x, z);
        assert.ok(Math.abs(southGrade(x, z) - before) < 0.001);
      }
    }
  });
}

test("Both seats in 2515 leave the glass and centre of the boarding pad clear", () => {
  for (const [i, a] of [0.189, 0.977].entries()) {
    const [x, z] = hPoint(52.449 + a, -9.723);
    const p = new Player();
    p.place(x, z, 0, groundY(x, z));
    assert.ok(!world.walls.blocked(p, 0.291));
    assert.ok(takeSeat(p));
    assert.equal(p.seated.target.id, "GRT/2515/" + i);
    for (let k = 0; k < 110; k++) advanceSeat(p, 1 / 90, { x: 0, y: 0 });
    assert.ok(Math.abs(p.y + 2.351) < 0.001);
    leaveSeat(p);
    for (let k = 0; k < 110 && p.seated; k++)
      advanceSeat(p, 1 / 90, { x: 0, y: 0 });
    assert.equal(p.seated, null);
    assert.ok(Math.hypot(x - p.x, z - p.z) < 0.002);
  }
  walk([
    [51.358, -10.551],
    [51.35, -8.241],
    [47.4, -8.191],
    [47.4, -6.662],
  ]);
  walk([
    [47.4, -6.662],
    [47.4, -8.26],
    [65.122, -8.353],
    [72.847, -5.911],
    [73.748, -3.567],
  ]);
  const [x, z] = hPoint(52.16, -4.832);
  assert.ok(Math.abs(groundY(x, z) + 2.978) < 0.001);
});

test("The long path from SCH turns back uphill to the Tatham lot", () => {
  walk([
    [72.216, -6.19],
    [69.163, -10.891],
    [64.182, -13.613],
    [57.499, -14.94],
    [45.995, -15.22],
    [37.375, -15.343],
    [33.681, -15.969],
    [30.953, -17.633],
    [28.958, -20.125],
    [27.74, -23.788],
    [27.622, -26.614],
    [28.327, -30.406],
    [30.659, -33.679],
    [33.846, -35.534],
    [37.972, -36.416],
    [45.08, -36.432],
    [48.002, -37.121],
    [57.919, -37.174],
  ]);
});

test("The three short flights at H have solid treads and clear approaches between handrails", () => {
  for (const u of [-114.474, -113.148, -24.852, -23.489])
    walk([
      [u, 0.32],
      [u, 4.813],
      [u, 9.496],
      [u, 17.761],
    ]);
  walk([
    [8.728, 5.534],
    [7.208, 6.404],
    [6.754, 8.583],
    [6.754, 16.931],
    [12.946, 18.934],
  ]);
});
test("The ticket lanes, cross aisles and exit islands take a full-size SUV", () => {
  const courses = [
    [
      [-157.81, 3.86],
      [-157.81, 33.711],
    ],
    [
      [-154.005, 3.82],
      [-154.005, 34.63],
    ],
    [
      [-154, 34.64],
      [-141.586, 34.874],
      [-28.11, 35.717],
      [-0.848, 35.834],
      [12.384, 36.213],
      [52.771, 36.212],
    ],
    [
      [-145.331, 17.814],
      [-110.645, 17.989],
      [-28.729, 18.464],
      [-12.427, 18.69],
    ],
    [
      [-142.107, 18.343],
      [-142.107, 35.394],
    ],
    [
      [-13.33, 18.39],
      [-13.33, 34.95],
    ],
    [
      [-1.032, 34.292],
      [-1.032, 1.584],
    ],
    [
      [3.064, 34.292],
      [3.064, 1.584],
    ],
    [
      [14.107, 34.929],
      [14.449, 19.527],
      [52.983, 19.527],
      [52.983, 36.209],
    ],
  ];
  for (const course of courses) {
    for (let i = 1; i < course.length; i++) {
      const [u, v] = course[i - 1],
        [a, b] = course[i];
      const [x0, z0] = hPoint(u, v);
      const [x1, z1] = hPoint(a, b);
      const angle = Math.atan2(x1 - x0, z1 - z0);
      const n = Math.ceil(Math.hypot(a - u, b - v) * 4);
      for (let j = 0; j <= n; j++) {
        const [x, z] = hPoint(u + ((a - u) * j) / n, v + ((b - v) * j) / n);
        const y = groundY(x, z);
        assert.ok(
          clearRoad({ x, z, y, angle, length: 4.66 }, world.walls),
          "blocked at " + [x, z],
        );
        assert.ok(
          axlePlane(x, z, angle, southGrade).grade < 0.118,
          "grade at " + [x, z],
        );
      }
    }
  }
});
test("Parked tyres meet the sloping surface at both axles", () => {
  const bays = [...southBays(), ...receivingBays()].flat();
  assert.ok(bays.length >= 70);
  for (const [x, z, a, , , y] of bays) {
    const { height, grade, warp } = axlePlane(x, z, a, southGrade);
    assert.ok(
      Math.abs(y - height - 0.032) < 1e-6 && grade < 0.068 && warp < 0.021,
      [x, z],
    );
  }
});
test("Lot H lifts one arm per lane for a nearby local or remote driver, then settles", () => {
  const update = installHGates(world);
  const mesh = world.group.getObjectByName("Lot H • gate arms");
  const matrix = new Matrix4();
  function lift(i) {
    mesh.getMatrixAt(i, matrix);
    return matrix.elements[1];
  }
  const player = (u, v) => {
    const [x, z] = hPoint(u, v);
    return { x, z, state: "drive", angle: hAngle, speed: 4, zone: "world" };
  };
  const near = player(-1.32, 17.67);
  const away = player(14, 15);
  for (let i = 0; i < 90; i++) update(near, 1 / 90);
  assert.ok(lift(0) > 2.9 && !lift(1));
  const peers = new Map([[1, player(2.899, 16.79)]]);
  for (let i = 0; i < 360; i++) update(away, 1 / 90, peers);
  assert.ok(!lift(0) && lift(1) > 3);
  peers.clear();
  for (let i = 0; i < 315; i++) update(away, 1 / 90, peers);
  assert.ok(!lift(1));
});

test("Both bus platforms have six usable places and clear routes to the crossing", () => {
  for (const east of [true, false])
    for (const u of [-2.832, -2.044, -0.662, 0.126, 1.534, 2.322]) {
      const [x, z] = platformPoint(u, 0.705, east);
      const p = new Player();
      p.place(x, z, 0, groundY(x, z));
      assert.ok(!world.walls.blocked(p, 0.291));
      assert.ok(takeSeat(p));
      for (let i = 0; i < 110; i++) advanceSeat(p, 1 / 90, { x: 0, y: 0 });
      assert.ok(Math.abs(p.y - (east ? -4.476 : -4.815)) < 0.0001);
      leaveSeat(p);
      for (let i = 0; i < 110 && p.seated; i++)
        advanceSeat(p, 1 / 90, { x: 0, y: 0 });
      assert.equal(p.seated, null);
      assert.ok(Math.hypot(x - p.x, z - p.z) < 0.002);
    }
  walk([
    [127.72, 92.039],
    [127.65, 90.164],
    [110.317, 89.719],
    [106.122, 89.639],
  ]);
  walk([
    [49.139, 59.282],
    [49.15, 60.998],
    [73.92, 61.422],
    [75.077, 61.415],
  ]);
});
test("Both marked crossings reach the gate walks", () => {
  walk([
    [73.225, 5.547],
    [73.415, 17.854],
    [73.579, 33.211],
    [73.457, 46.077],
    [73.596, 60.296],
  ]);
  walk([
    [112.391, 20.271],
    [112.194, 27.436],
    [110.391, 41.333],
    [108.943, 54.798],
    [108.69, 60.871],
    [107.417, 62.121],
  ]);
});
test("The two faces of each entrance sign stay attached outside the H survey", () => {
  const panels = world.group.children.filter(
    (o) =>
      o.isMesh &&
      o.userData.range === 127 &&
      o.geometry.parameters?.width === 1.526,
  );
  assert.equal(panels.length, 6);
  for (const {
    position: { x, y, z },
  } of panels) {
    const height = y - southGrade(x, z);
    assert.ok(height > 2.2 && height < 2.5);
  }
});

test("All four Seagram crossings clear the signal masts and connect the ramps", () => {
  walk([
    [109.104, 55.552],
    [108.817, 58.063],
    [106.694, 60.389],
    [106.385, 64.298],
    [105.986, 88.598],
    [105.275, 90.246],
  ]);
  walk([
    [104.822, 89.364],
    [94.68, 88.742],
    [77.728, 88.108],
    [76.142, 88.961],
  ]);
  walk([
    [76.114, 89.057],
    [75.967, 86.835],
    [76.51, 63.451],
    [76.462, 61.898],
  ]);
  walk([
    [76.39, 62.033],
    [78.635, 62.183],
    [104.168, 63.041],
    [106.243, 62.366],
  ]);
  walk([
    [107.38, 62.09],
    [108.769, 60.846],
    [111.473, 62.887],
  ]);
});

test("The Seagram signals share a clock with two red clearances and no geometry rebuild", () => {
  let lens;
  const update = installSeagram({
    group: {
      add: (mesh) => {
        lens = mesh;
      },
    },
  });
  const p = { x: 255, z: 398 };
  const geometry = lens.geometry;
  const ranges = new Set();
  for (let t = 0; t < 80; t += 0.25) {
    update(p, t);
    const phase = seagramPhase(t);
    const { start, count } = geometry.drawRange;
    assert.equal(seagramPhase(t + 80), phase);
    assert.ok(count > 0 && start + count <= geometry.index.count);
    if ((t >= 41 && t < 43) || t >= 78) assert.equal(phase, 4);
    assert.equal(lens.geometry, geometry);
    ranges.add(start);
  }
  assert.equal(ranges.size, 9);
  update({ x: 780, z: 885 }, 48);
  assert.equal(lens.visible, false);
  update(p, 0);
  assert.equal(lens.visible, true);
  assert.equal(geometry.drawRange.start, 0);
});

test("Every rise and landing across from Lot H links back into the surveyed grade", () => {
  for (const [x, z, s, c, w, margin, levels] of hageyStations) {
    const bank = x < 77.64 ? southBanks[1] : southBanks[0];
    const end = levels.at(-1)[0];
    const p = (u, v) => [x + c * u + s * v, z - s * u + c * v];
    for (const u of [-w * 0.238, w * 0.238]) {
      const points = [-0.231, ...levels.map((r) => r[0]), end + 0.231].map(
        (v) => ground(...p(u, v)),
      );
      walkBothWays(world.walls, points, points[0][2]);
      check(points);
      for (const v of [0, end]) {
        const pt = p(u, v);
        assert.ok(Math.abs(southGrade(...pt) - bank.height(...pt)) < 0.00001);
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 60; i++) {
        const pt = p(side * (w * 0.5 + margin), (end * i) / 60);
        assert.ok(Math.abs(southGrade(...pt) - bank.height(...pt)) < 0.00001);
      }
    }
  }
});

test("The service roads from Ring are clear at both axles", () => {
  for (const course of [
    // SCH receiving loop and the two directions through the DWE court.
    [
      [238.72, 325.12],
      [238.907, 304.47],
      [239.47, 299.667],
      [242.319, 297.112],
      [251.263, 296.082],
      [256.445, 294.973],
      [260.312, 291.915],
      [261.005, 285.821],
      [259.312, 280.425],
      [254.613, 277.927],
      [231.208, 277.394],
      [226.39, 279.233],
      [224.119, 282.036],
      [223.017, 287.342],
      [224.117, 292.155],
      [228.535, 295.527],
      [233.754, 296.788],
      [237.551, 299.041],
      [238.3, 304.493],
    ],
    [
      [234.632, 296.889],
      [221.302, 296.832],
      [205.482, 296.539],
      [199.944, 296.128],
    ],
    [
      [117.92, 407],
      [118.25, 360],
      [118.29, 339],
      [126.31, 339],
    ],
    [
      [117.4, 411.33],
      [110.31, 406.33],
      [103.42, 405.37],
      [96.21, 405.82],
      [82.612, 411.174],
      [74.61, 415.58],
      [57.506, 429.17],
      [41.56, 437.869],
      [34.8, 439.38],
      [24.64, 449.29],
      [19, 453.848],
      [13.2, 453.317],
      [10.443, 447.763],
      [10.231, 439.23],
      [15.67, 436.529],
      [31, 436.824],
      [42, 438.21],
    ],
    [
      [-8.8, 453],
      [-5.5, 458],
      [-4.1, 464],
      [-2, 472],
      [0.3, 481],
      [4, 490],
      [10, 498],
      [17.8, 506],
    ],
  ]) {
    for (let k = 1; k < course.length; k++) {
      const [x0, z0] = course[k - 1],
        [u, v] = course[k];
      const angle = Math.atan2(u - x0, v - z0);
      const n = Math.ceil(Math.hypot(u - x0, v - z0) * 4);
      for (let j = 0; j <= n; j++) {
        const x = x0 + ((u - x0) * j) / n,
          z = z0 + ((v - z0) * j) / n;
        const y = groundY(x, z);
        assert.ok(
          clearRoad({ x, z, y, angle, length: 4.66 }, world.walls),
          "blocked at " + [x, z],
        );
        const { grade } = axlePlane(x, z, angle, southGrade);
        assert.ok(grade < 0.118, "grade at " + [x, z, grade]);
      }
    }
  }
});
