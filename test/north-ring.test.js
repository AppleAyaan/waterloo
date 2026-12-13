import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { northBays } from "../src/north-bays.js";
import { groundY } from "../src/motion.js";
import { clearRoad } from "../src/driving.js";
import { laneOffset, ringRoad, trafficPlan } from "../src/traffic.js";
import { fed } from "../src/federation-floor.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";

const { world, textures, doors } = await offlineWorld({
  withCars: true,
  withBuildings: ["LHI", "AHS", "BMH"],
});
world.group.updateMatrixWorld(true);
const surfaces = [textures.road, textures.path, textures.court];
const paved = world.group.children.filter(
  (m) => m.isMesh && !m.isInstancedMesh && surfaces.includes(m.material),
);
const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.34);
function check(x, z, want = "road") {
  const where = [x, z].map((v) => v.toFixed(3)).join(", ");
  const y = groundY(x, z);
  ray.ray.origin.set(x, y + 0.183, z);
  const hits = ray
    .intersectObjects(paved, false)
    .filter((hit) => Math.abs(hit.point.y - y) < 0.078);
  assert.equal(hits.length, 1, where);
  assert.equal(hits[0].object.material.id, textures[want].id, where);
  assert.ok(hits[0].face.normal.y > 0.921, where);
  return hits[0].point.y;
}
function drive(x, z, angle) {
  const car = { x, z, y: groundY(x, z), angle, length: 4.76 };
  assert.ok(clearRoad(car, world.walls), "obstruction at " + x + ", " + z);
  check(x, z);
}
test("Ring Road traffic and the outside wheels of both bus lanes stay on asphalt from Fed to Health", () => {
  const road = ringRoad();
  const start = road.locate(-175.8, -355.4).s,
    end = road.locate(-16, -374.54).s;
  assert.ok(end - start > 160 && end - start < 172);
  for (let u = start + 0.27; u < end; u += 1.67) {
    const { x, z, tx, tz } = road.point(u);
    for (const side of [-1, 1]) {
      const d = laneOffset * side;
      drive(x + d * tz, z - d * tx, Math.atan2(tx, tz));
      const e = (laneOffset + 1.182) * side;
      check(x + e * tz, z - e * tx);
    }
  }
});
test("Both sides of the permit reader and both visitor entrances admit a car", () => {
  for (const x of [-87.885, -83.829]) {
    for (let z = -413.24; z < -342.97; z += 1.019)
      drive(x, z, x < -85 ? 0 : Math.PI);
  }
  for (const [x, z, a] of [
    [-153.412, -298.646, 1.566],
    [-168.356, -298.742, 1.57],
    [-186.37, -298.036, 1.568],
    [-197.341, -292.192, 0.321],
    [-196.416, -288.242, 0.107],
    [-193.82, -282.216, 0.948],
    [-187.646, -280.151, 1.579],
    [-178.06, -283.915, 1.989],
    [-168.44, -284.101, 1.674],
    [-155.167, -287.233, 2.274],
    [-152.358, -291.175, 2.931],
  ])
    drive(x, z, a);
});
test("M, R, the western steps and the University Club meet the correct surfaces", () => {
  for (const [x, z, want] of [
    [-92.29, -298.455],
    [-77.42, -299.681],
    [-99.618, -316.79],
    [-125.433, -335.112],
    [-104.211, -408.246],
    [-48.66, -397.901],
    [-110.302, -392.124],
    [-170.41, -280.655],
    [-126.407, -324.728],
    [-139.528, -307.431],
    [-51.355, -308.952],
    [-152.551, -311.673],
    [-83.382, -391.507],
    [-60.362, -343.517, "path"],
    [-59.479, -355.645, "path"],
    [-60.126, -366.104, "path"],
    [-42.875, -368.779, "court"],
    [-25.45, -369.106, "court"],
    [-20.3, -367.51, "court"],
    [-182.343, -274.818, "court"],
    [-141.361, -278.95, "path"],
    [-151.415, -361.282, "court"],
    [-145.107, -375.429, "path"],
  ])
    check(x, z, want);
});
test("Fed ramp, Ring sidewalk, the Health forecourt and the west walk connect in both directions", () => {
  const route = [
    fed.point(43.436, -2.722),
    fed.point(46.13, -2.722),
    [-180.536, -357.348],
    [-174.097, -349.287],
    [-161.641, -356.329],
    [-151.256, -361.419],
    [-140.693, -365.105],
    [-130.885, -367.726],
    [-119.038, -369.456],
    [-104.942, -369.908],
    [-93.545, -369.866],
    [-84.914, -369.864],
    [-74.252, -369.814],
    [-60.876, -369.731],
    [-44.401, -369.597],
    [-22.101, -369.229],
    [-22.101, -362.681, 1.297],
  ];
  walkBothWays(world.walls, route, groundY(...route[0]));
  walkBothWays(world.walls, [
    [-59.297, -369.877],
    [-59.221, -363.682],
    [-59.221, -353.871],
    [-59.154, -344.812],
    [-59.22, -320.19],
  ]);
});
test("Physical separators match the parking island, fieldstones and sign posts", () => {
  for (const [x, z] of [
    [-85.853, -400.071],
    [-77.984, -392.132],
    [-94.389, -389.672],
    [-96.073, -365.531],
    [-56.541, -366.416],
    [-80.811, -366.362],
    [-53.672, -383.701],
  ]) {
    assert.ok(
      world.walls.blocked({ x, z, y: groundY(x, z) }, 0.315),
      [x, z].join(", "),
    );
  }
});
test("M, R and Club cars clear the paint and share the crossfall under all four wheels", () => {
  const bays = northBays().flat();
  const paint = world.group.children.filter(
    (m) =>
      m.isMesh && !m.isInstancedMesh && m.material.color?.getHex() === 0xe5e3da,
  );
  assert.ok(paint.length > 0);
  for (const [x, z, a, , , y, slope] of bays) {
    const car = world.fleet.cars.find((c) => c.x === x && c.z === z);
    assert.ok(car, "missing parked bay at " + x + ", " + z);
    const normal = new Vector3(0, 1, 0).transformDirection(slope);
    const s = Math.sin(a),
      c = Math.cos(a);
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        const dx = 0.786 * c * i + 1.35 * s * j,
          dz = -0.786 * s * i + 1.35 * c * j;
        const tread = y - (normal.x * dx + normal.z * dz) / normal.y - 0.018;
        assert.ok(
          Math.abs(check(x + dx, z + dz) - tread) < 0.006,
          "wheel contact at " + car.id,
        );
        // Probe each corner of the body envelope just above the asphalt.
        check(x + c * i + s * 2.25 * j, z - s * i + c * 2.25 * j);
        assert.equal(
          ray.intersectObjects(paint, false).length,
          0,
          "divider under " + car.id,
        );
      }
    }
  }
});
test("Both Health tee mouths have uninterrupted wheel tracks and no surviving curb or yellow line across a turn", () => {
  const curb = world.group.children.filter(
    (m) =>
      m.isMesh &&
      !m.isInstancedMesh &&
      (m.material === textures.stone ||
        m.material.color?.getHex() === 0xd5a546),
  );
  assert.ok(curb.length > 0);
  const road = ringRoad();
  const start = road.locate(-20.74, -374.89).s,
    end = road.locate(61.688, -374.173).s;
  assert.ok(end - start > 80 && end - start < 84);
  for (let u = start + 0.133; u < end; u += 0.854) {
    const { x, z, tx, tz } = road.point(u);
    for (const side of [-1, 1]) {
      const d = laneOffset * side;
      drive(x + d * tz, z - d * tx, Math.atan2(tx, tz));
      const e = (laneOffset + 1.182) * side;
      check(x + e * tz, z - e * tx);
    }
  }
  for (const x of [2.115, 3.079, 5.08, 6.52, 19.37, 22.43, 24.11, 26.778]) {
    for (let z = -372.016; z > -389.765; z -= 0.203) {
      check(x, z);
      assert.equal(
        ray.intersectObjects(curb, false).length,
        0,
        "curb or centre stripe at " + x + ", " + z,
      );
    }
  }
});
test("All five Hagey lanes and both directions of Columbia connect across the divided junction", () => {
  for (let z = -387.733; z > -443; z -= 1.085) {
    for (const x of [3.021, 6.337, 20.275, 23.417, 26.734])
      drive(x, z, x < 10 ? 0 : Math.PI);
  }
  for (let x = -45.3; x < 59.03; x += 1.213) {
    drive(x, -449.118, Math.PI / 2);
    drive(x, -463.497, -Math.PI / 2);
  }
  for (const [x, z, a] of [
    [3.212, -384.967, -0.135],
    [2.775, -382.542, -0.346],
    [0.59, -379.725, -0.912],
    [-2.449, -377.773, -1.304],
    [-6.569, -377.34, -1.541],
    [6.722, -384.786, 0.115],
    [7.262, -380.386, 0.437],
    [10.759, -375.861, 0.945],
    [14.607, -373.581, 1.358],
    [19.364, -372.326, 1.559],
    [26.827, -384.349, Math.PI],
    [28.849, -379.635, 2.32],
    [33.277, -377.069, 1.828],
  ])
    drive(x, z, a);
});
test("Columbia walks through the Health forecourt to 1801 and the 1816 landing are smooth in both directions", () => {
  for (const route of [
    [
      [-8.568, -438.671],
      [-8.442, -422.872],
      [-8.798, -403.579],
      [-9.196, -380.235],
      [-11.064, -369.246],
      [-16.219, -368.717],
      [-17.294, -362.918],
      [-17.395, -352.221, 1.071],
      [-17.288, -348.27, 1.031],
    ],
    [
      [38.725, -438.782],
      [38.372, -390.259],
      [38.638, -380.711],
      [38.368, -365.453],
      [35.107, -358.348],
      [34.689, -345.749],
      [34.609, -343.146, 0],
      [32.626, -341.009, 0],
    ],
  ])
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  for (const [x, z, want] of [
    [-8.405, -392.357, "court"],
    [38.718, -395.242, "court"],
    [-17.42, -368.714, "court"],
    [38.223, -365.611, "court"],
    [34.788, -357.607, "court"],
    [-12.814, -442.19, "path"],
    [41.024, -441.561, "path"],
  ])
    check(x, z, want);
});
test("B. C. Matthews Hall boarding has a clear curb, planting wells and a continuous way to the plaza", () => {
  const soil = world.group.children.filter(
    (m) => m.isMesh && !m.isInstancedMesh && m.material === textures.humus,
  );
  const bins = world.group.children.filter(
    (m) => m.isMesh && !m.isInstancedMesh && m.material === textures.pebbled,
  );
  for (const [x, z] of [
    [-4.421, -366.384],
    [5.119, -366.309],
    [14.064, -366.215],
  ]) {
    // Black soil is inset in the actual concrete rim. An untextured
    // instance accidentally tinted with a material turns solid white.
    ray.ray.origin.set(x + 0.018, 0.746, z + 0.093);
    assert.ok(
      Math.abs(ray.intersectObjects(soil, false)[0]?.point.y - 0.609) < 0.002,
    );
    ray.ray.origin.set(x - 0.072, 0.746, z - 0.396);
    const hit = ray.intersectObjects(bins, false)[0];
    assert.ok(
      Math.abs(hit?.point.y - 0.647) < 0.002 && hit.face.normal.y > 0.99,
    );
  }
  // A 12.2 m bus occupies the hatched shoulder. Preserve room for the
  // street-side wheels as well as a front and a rear boarding area.
  for (let x = -1.319; x <= 10.765; x += 0.373) {
    const z = -368.43 + 0.0063 * (x - 4.5);
    for (const offset of [-1.178, 1.178]) check(x, z + offset);
    assert.ok(!world.walls.blocked({ x, z, y: 0 }, 1.282));
  }
  for (const x of [1.543, 8.825]) {
    check(x, -366.524, "court");
    walkBothWays(world.walls, [
      [x, -366.358],
      [x, -364.423],
      [11.749, -364.124],
      [11.627, -360.591],
      [11.415, -358.231],
    ]);
  }
});
test("The median pylon, paired lamps and stop pole have matching colliders and leave the two walks open", () => {
  for (const [x, z] of [
    [13.413, -435.957],
    [14.537, -405.315],
    [13.236, -430.332],
    [12.949, -365.955],
  ]) {
    assert.ok(
      world.walls.blocked({ x, z, y: groundY(x, z) }, 0.312),
      "missing fixture at " + x + ", " + z,
    );
  }
  for (const z of [
    -436.884, -427.211, -420.779, -407.647, -397.662, -390.328,
  ]) {
    check(-8.416, z, "court");
    check(38.454, z, "court");
  }
});

test("Columbia at Hagey carries ten lanterns and four paired pedestrian indicators on pattern one", async () => {
  const { gatewayPhase } = await import("../src/north-signals.js");
  const quads = (name) =>
    world.group.children.reduce(
      (n, m) =>
        n +
        (m.material?.name === "Columbia • " + name
          ? m.geometry.index.count / 6
          : 0),
      0,
    );
  assert.equal(quads("paint"), 18);
  assert.equal(quads("numbers"), 8);
  for (const [second, lamps, count = 0] of [
    [0, "RRRGGRSS"],
    [8.1, "RRRGARSS"],
    [11.1, "RRRGRRSS"],
    [12.1, "GRRGRRSS"],
    [20.2, "GRRARRSS"],
    [23.2, "GRRRRRSS"],
    [24.2, "GGRRRRWS"],
    [33.8, "GGRRRR S", 24],
    [34.2, "GGRRRRSS", 24],
    [57.75, "GGRRRR S", 1],
    [57.8, "AARRRRSS"],
    [61.5, "RRRRRRSS"],
    [64.9, "RRRRRGSS"],
    [73, "RRRRRASS"],
    [76, "RRRRRRSS"],
    [77, "RRGRRRSW"],
    [86, "RRGRRRSS", -14],
    [99.7, "RRGRRRS ", -1],
    [100, "RRGRRRSS"],
    [102.9, "RRARRRSS"],
    [106.2, "RRRRRRSS"],
    [110, "RRRGGRSS"],
  ])
    assert.deepEqual(
      gatewayPhase(second),
      { state: lamps, count },
      "phase at " + second,
    );
  for (let i = 0; i < 1100; i++) {
    const second = (i + 0.1) / 10;
    const { state, count } = gatewayPhase(second);
    const [e, w, h, el, wl, hl, crossE, crossH] = state;
    const columbia = [e, w, el, wl].some((s) => s !== "R");
    const hagey = h !== "R" || hl !== "R";
    assert.ok(!(columbia && hagey));
    if (el !== "R") assert.equal(w, "R");
    if (wl !== "R") assert.equal(e, "R");
    if (crossE === "W" || count > 0) assert.equal(state.slice(0, 6), "GGRRRR");
    if (crossH === "W" || count < 0) assert.equal(state.slice(0, 6), "RRGRRR");
  }
});

test("Both Columbia shelters sit level, keep a clear aisle and join the crossing", () => {
  for (const [x, z, s, u, v] of [
    [-17.671, -439.318, -1, -14.653, -444.242],
    [-35.47, -471.421, 1, -38.453, -468.173],
  ]) {
    for (const dx of [-2.266, -1.575, -0.246, 0, 1.59, 2.269]) {
      for (const dz of [-0.722, -0.411, 0.231, 0.722]) {
        assert.ok(Math.abs(check(x + dx, z + dz, "path") - 0.034) < 0.001);
      }
    }
    for (const [a, c] of [
      [x, z + s * 0.722],
      [x, z - s * 0.722],
      [x + s * 1.575, z - s * 0.41],
      [u, v],
    ]) {
      assert.ok(world.walls.blocked({ x: a, z: c, y: 0 }, 0.227), a + "," + c);
    }
    walkBothWays(world.walls, [
      [x - 1.721, z + s * 2.285],
      [x - 1.721, z + s * 0.282],
      [x + 1.559, z + s * 0.282],
      [x + 1.559, z + s * 2.292],
    ]);
  }
  walkBothWays(world.walls, [
    [-19, -442],
    [-11.35, -442.1],
    [-7.7, -442.7],
    [-7.7, -469],
    [-12.7, -469.3],
    [-24.7, -469.51],
    [-35.1, -469.51],
  ]);
  walkBothWays(world.walls, [
    [37.636, -441.41],
    [37.749, -470.371],
    [28.327, -470.353],
  ]);
});

test("2518 has two shelter openings, a flush centre pad and a clear boarding shoulder", async () => {
  const { clubPoint: point } = await import("../src/north-boarding.js");
  for (const [u, v] of [
    [-3.719, 10.115],
    [-4.748, 11.677],
    [-5.527, 10.92],
    [-0.597, 10.223],
  ]) {
    const [x, z] = point(u, v);
    assert.ok(
      world.walls.blocked({ x, z, y: groundY(x, z) }, 0.118),
      "missing obstruction at " + u + "," + v,
    );
  }
  for (let u = -12.12; u < 0.12; u += 0.337) {
    const [x, z] = point(u, 5.18);
    for (const r of [-1.22, 1.22]) check(...point(u, 5.18 + r));
    assert.ok(
      !world.walls.blocked({ x, z, y: groundY(x, z) }, 1.27),
      "shoulder " + u,
    );
    const p = point(u, 8.174);
    const y = check(...p, "path");
    assert.ok(
      Math.abs(y - 0.111) < 0.001 &&
        Math.abs(y - groundY(...p) - 0.034) < 0.002,
    );
  }
  for (const [u, v] of [
    [-2.711, 10.861],
    [-4.995, 10.877],
    [-3.514, 9.934],
  ]) {
    const p = point(u, v);
    assert.ok(Math.abs(check(...p, "path") - 0.111) < 0.001);
  }
  walkBothWays(world.walls, [
    point(-1.25, 5.171),
    point(-1.25, 8.407),
    point(-2.711, 9.418),
    point(-2.711, 10.87),
    point(-4.995, 10.883),
    point(-4.995, 8.451),
    point(-16.275, 8.831),
    point(-18.421, 9.645),
    [-205.54, -300.82],
    [-209.423, -297.024],
  ]);
  walkBothWays(
    world.walls,
    [
      point(-10.5, 8.49),
      point(1.124, 8.1),
      point(8.411, 7.11),
      point(15.21, 8.019),
      point(24.37, 10.981),
      [-174.927, -348.617],
    ],
    0.077,
  );
});
test("Both wheel tracks on Ring Road between the club corner and Federation remain clear of the stop", () => {
  const road = ringRoad(),
    start = road.locate(-221.88, -293.87).s,
    end = road.locate(-178.77, -353.71).s;
  assert.ok(end - start > 70 && end - start < 80);
  for (let u = start + 0.96; u < end; u += 0.911) {
    const { x, z, tx, tz } = road.point(u);
    for (const side of [-1, 1]) {
      const d = laneOffset * side;
      drive(x + d * tz, z - d * tx, Math.atan2(tx, tz));
      const e = (laneOffset + 1.175) * side;
      check(x + e * tz, z - e * tx);
    }
  }
});
test("Both lanes from the Club and Health to the bend at General Services keep all wheels on the surveyed roadway", () => {
  const road = ringRoad(),
    start = road.locate(63.31, -374.24).s;
  assert.ok(road.length - start > 295 && road.length - start < 320);
  for (let s = start + 0.2; s < road.length; s += 2.59) {
    const { x, z, tx, tz } = road.point(s);
    for (const k of [-1, 1]) {
      const d = k * laneOffset,
        edge = k * (laneOffset + 1.175);
      drive(x + d * tz, z - d * tx, Math.atan2(tx, tz));
      check(x + edge * tz, z - edge * tx);
    }
  }
});
test("Lot N and L readers clear both lanes. The south parking row and COM loading docks stay open to cars", () => {
  for (const [x, z0, z1] of [
    [93.138, -412.11, -381.02],
    [97.075, -412.25, -381.02],
    [199.95, -367.25, -346.34],
    [204.073, -367.25, -346.34],
    [91.473, -364.251, -324.32],
    [94.432, -364.251, -324.32],
  ]) {
    for (let z = z0; z < z1; z += 2.241) drive(x, z, 0);
  }
  for (const [x, z] of [
    [79.384, -395.832],
    [173.086, -415.579],
    [232.08, -394.24],
    [199.82, -394.81],
    [180.51, -352.16],
    [152.81, -333.91],
    [167.55, -316.17],
    [251.21, -305.36],
    [225.579, -305.14],
    [252.784, -248.541],
  ])
    drive(x, z, Math.PI / 2);
  assert.ok(groundY(156, -420) - groundY(156, -374) > 0.662);
  assert.ok(groundY(156, -374) - groundY(156, -317) > 0.639);
});
test("The Laurel fork, diagonal crosswalk, inner sidewalk, COM and gate openings are walkable in both directions", () => {
  for (const route of [
    [
      [66.02, -365.738],
      [69.981, -366.07],
      [77.868, -368.763],
      [89.821, -366.427],
      [103.412, -366.247],
      [178.362, -365.786],
      [199.182, -366.077],
      [208.398, -365.766],
      [221.184, -363.573],
      [235.601, -357.726],
      [244.436, -351.596],
      [254.771, -339.732],
      [261.76, -326.187],
      [266.127, -314.687],
      [266.698, -293.485],
      [266.723, -276.511],
      [267.722, -251.578],
      [267.921, -242.207],
      [268.134, -219.886],
    ],
    [
      [206.991, -322.31],
      [220.77, -322.893],
      [244.054, -350.997],
      [249.696, -358.09],
      [260.28, -371.827],
      [276.088, -391.381],
      [289.69, -407.216],
      [290.994, -401.723],
      [293.358, -365.264],
      [289.711, -319.775],
      [287.913, -265.544],
      [288.567, -235.038],
    ],
    [
      [116.63, -386.957],
      [117.085, -379.266],
      [117.134, -374.606],
      [109.243, -371.531],
      [108.946, -359.884],
      [108.978, -354.363],
    ],
  ])
    walkBothWays(world.walls, route, groundY(...route[0]));
  for (const [x, z, m] of [
    [109.023, -368.818, "court"],
    [117.357, -383.251, "court"],
    [200.072, -373.059, "road"],
    [203.689, -373.297, "road"],
    [217.558, -323.085, "road"],
    [249.697, -358.026, "road"],
    [261.651, -372.319, "road"],
    [272.308, -305.623, "road"],
    [254.962, -305.018, "road"],
    [266.293, -274.046, "court"],
    [269.437, -249.33, "road"],
  ])
    check(x, z, m);
});

test("From the SLC and PAC crossing to the Village road both traffic lanes stay on the curved asphalt", () => {
  const road = ringRoad(),
    start = road.locate(-74.34, -43.7).s,
    end = road.locate(-221.88, -293.87).s;
  assert.ok(end - start > 306 && end - start < 316);
  for (let s = start + 0.46; s < end - 0.03; s += 1.64) {
    const { x, z, tx, tz } = road.point(s);
    for (const side of [-1, 1]) {
      const d = laneOffset * side,
        e = (laneOffset + 1.175) * side;
      drive(x + tz * d, z - tx * d, Math.atan2(tx, tz));
      check(x + tz * e, z - tx * e);
    }
  }
});

test("The Village berm, PAC crossing, SLC landing and Strauss Lake bridge connect in both directions", () => {
  for (const route of [
    [
      [-232.5, -289.43],
      [-233.92, -282.65],
      [-243.23, -282.85],
      [-243.39, -237],
      [-243.48, -222.54],
      [-236.17, -202.21],
      [-215.78, -178.1],
    ],
    [
      [-207.51, -170.1],
      [-194.36, -153.81],
      [-189.38, -158.74],
      [-185.17, -163.1],
      [-176.74, -159.74],
      [-170.69, -154.88],
    ],
    [
      [-98.58, -37.17],
      [-99.39, -45.19],
      [-98.66, -56.11],
      [-93.91, -63.66],
      [-89.64, -67.64],
      [-83.05, -74.24],
    ],
    [
      [-198.25, -179.36],
      [-192.9, -182.54],
      [-182.71, -187.6],
      [-167.13, -196.9],
    ],
  ])
    walkBothWays(world.walls, route, groundY(...route[0]));
  assert.ok(groundY(-243.38, -237) > 0.77);
  assert.ok(groundY(-240.03, -199.53) < -0.126);
  check(-232.14, -288.63);
  check(-238.5, -282.41, "court");
  check(-243.38, -237.136, "path");
  check(-189.38, -158.74);
  check(-98.44, -51.31, "path");
  check(-86.04, -71.29, "court");
});

test("Both lanes stay on asphalt past Quantum, Needles Hall and Modern Languages", () => {
  const road = ringRoad(),
    start = road.locate(-104.608, 241).s,
    end = road.locate(-74.34, -43.7).s;
  assert.ok(end - start > 294 && end - start < 300);
  for (let s = start + 0.48; s < end - 0.03; s += 1.89) {
    const { x, z, tx, tz } = road.point(s);
    for (const side of [-1, 1]) {
      const d = laneOffset * side,
        e = (laneOffset + 1.175) * side;
      drive(x + tz * d, z - tx * d, Math.atan2(tx, tz));
      check(x + tz * e, z - tx * e);
    }
  }
});

test("Route 30 at Quantum keeps the front and rear corners clear, with level boarding for both doors", () => {
  const plan = trafficPlan({ cars: 0, buses: 1 }),
    bus = plan.vehicles[0],
    stop = plan.stops.find((s) => s.id === 2530);
  for (let q = -23; q <= 25; q += 0.62) {
    bus.u = stop.u + q;
    const { x, z, angle } = plan.pose(bus),
      s = Math.sin(angle),
      c = Math.cos(angle);
    for (const n of [-6.05, -2.715, 3.4826, 6.05])
      check(x + s * n - c * 1.294, z + c * n + s * 1.294);
  }
  bus.u = stop.u;
  const { x, z, angle } = plan.pose(bus),
    s = Math.sin(angle),
    c = Math.cos(angle);
  for (const n of [4.904, -1.873]) {
    const X = x + s * n - c * 2.17,
      Z = z + c * n + s * 2.17;
    assert.ok(Math.abs(groundY(X, Z) - 0.047) < 0.004, groundY(X, Z));
    assert.ok(!world.walls.blocked({ x: X, z: Z, y: 0 }, 0.31));
  }
});

test("Footways cross the Needles junction and meet the lower Modern Languages approach", () => {
  for (const route of [
    [
      [-81, 53.2],
      [-69.1, 55.2],
      [-67, 45.3],
      [-57, 45.97],
      [-50.1, 45.1],
    ],
    [
      [-69.6, 59.2],
      [-69.8, 65.82],
      [-60.8, 66.45],
      [-55, 67.2],
    ],
  ])
    walkBothWays(world.walls, route, groundY(...route[0]));
  assert.ok(Math.abs(groundY(-67.51, 210) + 2.4) < 0.033, groundY(-67.51, 210));
});
