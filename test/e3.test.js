import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { e3Doors, e3Location } from "../src/e3-floor.js";
import { engineeringLocation, engineeringOutside } from "../src/engineering.js";
import { rooms, aisleSeats } from "../src/e3-plan.js";
import { checkChairs } from "./aisle-seats.js";
import { modelClearance } from "./model-clearance.js";
import { Group, Mesh, MeshStandardMaterial, Raycaster, Vector3 } from "three";
import { bounce } from "../src/bounce.js";
import { creekTime, ripples, waterSurface } from "../src/water-surface.js";

const { world, doors, textures } = await offlineWorld({
  withBuildings: ["E2", "E3"],
});
const checkModel = modelClearance(world, ["E2", "E3"]);
const low = 1.148,
  mid = 3.5965,
  high = 6.045;
test("The Ring Road bend labels E3 without triggering the indoor camera", () => {
  const x = 333.214,
    z = 70.045;
  assert.equal(engineeringOutside(x, z), "Ring Road · Engineering 3");
  assert.ok(!engineeringLocation(x, z, 1.07));
  assert.equal(
    engineeringOutside(278.32, 101.68),
    "Engineering 2 · WEEF court",
  );
  assert.equal(engineeringOutside(353, 70), undefined);
  assert.equal(engineeringOutside(337.32, 113.64), undefined);
});
test("A streamed flume shares the creek clock and gets one light sampler", () => {
  const scene = new Group();
  const source = new MeshStandardMaterial();
  source.onBeforeCompile = ripples;
  scene.add(new Mesh(undefined, source));
  const lighting = bounce(scene);
  const flume = waterSurface(source);
  scene.add(new Mesh(undefined, flume));
  lighting.register(scene);
  const shader = {
    uniforms: {},
    fragmentShader:
      "#include <normal_fragment_maps>\n#include <lights_fragment_end>",
  };
  flume.onBeforeCompile(shader);
  assert.equal(shader.uniforms.creekTime, creekTime);
  assert.equal(shader.fragmentShader.match(/vec4 sampleRoom\(/g)?.length, 1);
  assert.equal(
    shader.fragmentShader.match(/uniform float creekTime/g)?.length,
    1,
  );
});
function route(path) {
  walkBothWays(world.walls, path, path[0][2], doors);
  checkModel(path);
}
test("E3 end seats have real cushions and a clear return to the aisle", () => {
  assert.ok(aisleSeats.length >= 81);
  checkChairs(world, "E3", rooms, aisleSeats);
});

for (const d of e3Doors) {
  test(
    d.name + " door at " + d.x + ", " + d.z + " works in both directions",
    () => {
      const at = (q) => [
        d.x + Math.sin(d.angle) * q,
        d.z + Math.cos(d.angle) * q,
        d.y,
      ];
      route([at(0.886), at(-0.892)]);
      if (d.room) {
        const name = e3Location(...at(-0.451));
        assert.ok(name?.startsWith("E3 " + d.room), name);
      }
    },
  );
}

test("From 2159 to the structures lab and the recessed loading shutter", () => {
  route([
    [260.923, 91.238, low],
    [260.922, 73.382, low],
    [256.423, 73.382, low],
    [252.441, 74.45, low],
    [228.119, 74.45, low],
  ]);
});
test("Stair 2147 turns at the west landing and reaches gallery 3120", () => {
  route([
    [260.988, 70.103, low],
    [258.61, 70.103, low],
    [256.564, 70.343, low],
    [251.563, 70.343, mid],
    [251.563, 68.837, mid],
    [256.905, 68.837, high],
    [256.905, 67.085, high],
    [249.621, 67.085, high],
    [249.619, 70.246, high],
    [231.061, 70.246, high],
    [230.94, 81.137, high],
  ]);
});
test("Through 2101, 2141 and corridor 2137E to west stair 3133 and the robotics lab", () => {
  route([
    [260.981, 88.754, low],
    [244.643, 88.754, low],
    [244.652, 89.258, low],
    [234.291, 89.258, low],
    [231.487, 88.957, low],
    [231.517, 94.425, low],
    [212.49, 94.421, low],
    [212.393, 95.115, low],
    [206.634, 95.115, mid],
    [206.634, 93.567, mid],
    [211.523, 93.567, high],
    [211.179, 95.204, high],
    [211.175, 98.281, high],
  ]);
});
test("Ring Road stair to the Davis and E2 corridor along 2127", () => {
  route([
    [300.073, 39.791, low],
    [291.465, 39.786, low],
    [288.08, 39.766, low],
    [288.09, 42.61, low],
    [260.78, 42.589, low],
  ]);
});

test("2132 circles the hydraulics hall to 2158 and the Lever stair", () => {
  route([
    [288.084, 42.695, low],
    [288.113, 45.996, low],
    [288.022, 83.091, low],
    [288.041, 90.72, low],
    [265.299, 90.746, low],
    [264.391, 88.841, low],
    [261.011, 88.821, low],
    [261.011, 93.728, low],
  ]);
});

const court = -1.68,
  south = 4.788;
test("WEEF lab to 1101 under both glazed links", () => {
  route([
    [291.845, 110.569, court],
    [288.846, 110.569, court],
    [288.819, 105.419, court],
    [288.043, 104.977, court],
    [288.035, 98.622, court],
    [288.463, 98.512, court],
    [288.47, 95.551, court],
    [291.542, 95.569, court],
  ]);
});
test("WEEF stair 1846 serves both 2123 and 3125", () => {
  route([
    [288.811, 109.47, court],
    [288.814, 106.322, court],
    [292.514, 106.339, (court + low) * 0.5],
    [292.506, 104.937, (court + low) * 0.5],
    [288.356, 104.922, low],
    [288.037, 100.252, low],
    [288.022, 106.335, low],
    [292.514, 106.339, (low + south) * 0.5],
    [292.506, 104.937, (low + south) * 0.5],
    [288.03, 104.922, south],
    [288.037, 100.252, south],
  ]);
});

test("2152 climbs from service level to the bypass and gallery 3124", () => {
  route([
    [297.973, 89.633, court],
    [297.983, 86.997, court],
    [290.832, 86.946, low],
    [290.795, 85.459, low],
    [299.296, 85.479, low],
    [297.772, 85.467, low],
    [297.772, 86.969, low],
    [291.075, 86.953, south],
    [291.085, 88.488, south],
    [299.274, 88.436, south],
    [299.288, 98.83, south],
    [287.991, 98.837, south],
    [287.994, 104.792, south],
  ]);
});
test("From the WEEF walk to the 2111 offices, 2132 and the hydraulics lab", () => {
  route([
    [288.046, 106.42, low],
    [288.013, 99.048, low],
    [299.373, 99.081, low],
    [299.36, 88.467, low],
    [288.183, 88.448, low],
    [288.13, 90.669, low],
    [279.602, 90.642, low],
    [279.605, 88.235, low],
  ]);
});

test("2129E opens under the Ring Road canopy into the east workshop", () => {
  route([
    [313.489, 52.537, 1.094],
    [310.15, 52.537, low],
    [310.15, 51.644, low],
    [303.932, 51.636, low],
    [303.936, 54.144, low],
    [297.216, 54.14, low],
    [297.216, 51.789, low],
    [288.211, 51.785, low],
  ]);
});

test("2162 and the service stair 2149 reach 3130", () => {
  route([
    [313.366, 60.165, 1.094],
    [309.784, 60.165, low],
    [309.786, 74.358, low],
    [309.239, 75.654, low],
    [309.227, 83.446, high],
    [312.197, 83.426, high],
  ]);
});

test("The Ring Road steps reach 2134 through both the side and service doors", () => {
  route([
    [327.612, 79.302, 0.886],
    [323.534, 79.311, low],
    [323.586, 82.531, low],
    [323.594, 88.685, low],
    [334.21, 88.709, 0.705],
  ]);
});
test("2133C, 2135D and 2161 link to the workshop through the return below stair 2149", () => {
  route([
    [309.747, 71.11, low],
    [309.653, 73.346, low],
    [313.079, 73.359, low],
    [313.936, 71.684, low],
    [317.543, 71.666, low],
    [317.548, 75.261, low],
    [323.423, 75.254, low],
    [323.425, 79.939, low],
    [318.091, 79.965, low],
    [318.071, 80.486, low],
    [314.369, 80.464, low],
    [314.337, 83.472, low],
    [306.301, 83.472, low],
  ]);
});

test("The short stair in 2133C leads to the wind tunnel platform", () => {
  route([
    [310.122, 73.345, low],
    [312.341, 73.346, low],
    [312.351, 68.97, 2.734],
    [313.631, 68.97, 2.734],
  ]);
});

test("Passing under the E5 skywalk to the loading door of 2169", () => {
  walkBothWays(
    world.walls,
    [
      [314.543, 24.792, 1.094],
      [314.543, 36.287, 1.094],
      [305.842, 36.287, 1.094],
      [305.842, 34.174, low],
    ],
    1.094,
    doors,
  );
  route([
    [305.842, 34.174, low],
    [305.842, 18.21, low],
    [302.515, 18.21, low],
    [299.371, 18.059, low],
    [292.351, 18.062, low],
    [292.351, 23.387, low],
    [282.652, 23.387, low],
    [282.652, 37.567, low],
    [279.819, 37.567, low],
    [270.878, 37.465, low],
  ]);
});

test("2121C opens off the machine shop hall into the diffraction and SEM rooms", () => {
  route([
    [260.971, 26.318, low],
    [265.081, 26.318, low],
    [265.081, 31.039, low],
  ]);
  route([
    [264.887, 26.318, low],
    [268.003, 26.318, low],
    [268.003, 29.501, low],
    [274.134, 29.501, low],
    [277.963, 29.501, low],
    [277.963, 26.091, low],
    [276.009, 26.091, low],
  ]);
});

test("Level 03 links Davis, the Fred Church labs and the E5 landing", () => {
  route([
    [256.632, 14.954, high],
    [260.131, 14.954, high],
    [260.131, 14.872, high],
    [267.746, 14.872, high],
    [267.746, 39.731, high],
    [278.412, 39.731, high],
    [292.137, 39.755, high],
    [293.315, 39.777, high],
    [300.302, 39.769, high],
  ]);
  route([
    [267.746, 26.896, high],
    [270.933, 26.894, high],
    [279.454, 26.894, high],
    [279.454, 24.742, high],
    [282.582, 24.699, high],
    [282.582, 14.777, high],
    [293.724, 14.777, high],
    [293.724, 24.828, high],
    [290.119, 24.791, high],
  ]);
  route([
    [279.754, 34.587, high],
    [279.754, 39.764, high],
    [278.503, 39.764, high],
    [278.503, 42.238, high],
  ]);
});

test("Robotics and mechatronics have independent approaches off 3185", () => {
  for (const x of [279.728, 282.552])
    route([
      [267.746, 14.872, high],
      [x, 14.872, high],
      [x, 19.031, high],
    ]);
});

test("The E3 taxi level cuts through the bank and keeps the east sidewalk", () => {
  const terrain = [];
  const ground = new Set([
    textures.road,
    textures.grass,
    textures.path,
    textures.herring,
  ]);
  world.group.traverse((o) => {
    if (o.isMesh && ground.has(o.material)) terrain.push(o);
  });
  const at = (x, z) => {
    const ray = new Raycaster(
      new Vector3(x, 1.55, z),
      new Vector3(0, -1, 0),
      0,
      2.018,
    );
    ray.layers.enableAll();
    return ray.intersectObjects(terrain, false);
  };
  for (const [x, z] of [
    [264.155, 6.44],
    [268.6, -8.14],
    [290.33, -9.72],
    [294.4, -6.679],
    [298.912, -5.663],
    [293.78, 3.35],
    [298.792, 6.676],
    [277.408, 7.534],
  ])
    assert.equal(at(x, z).length, 0, "terrain inside " + x + ", " + z);
  for (const [x, z] of [
    [295.401, -6.885],
    [298.967, -6.981],
    [299.867, -2.025],
    [299.971, 5.911],
    [301.153, 5.901],
    [304.403, 7.955],
  ])
    assert.ok(at(x, z).length, "gap outside " + x + ", " + z);
});

const taxi = -0.466,
  top = 10.125;
test("Taxi stand through stair 1155 and 3181 to G2N 04", () => {
  route([
    [261.794, -8.907, taxi],
    [261.794, -7.227, taxi],
    [263.873, -7.227, taxi],
    [263.873, -4.579, taxi],
    [265.008, -4.579, taxi],
    [265.008, -6.196, taxi],
    [265.008, -9.421, 1.162],
    [266.178, -9.421, 1.162],
    [266.178, -5.605, 2.79],
    [265.008, -5.605, 2.79],
    [265.008, -9.421, 4.417],
    [266.178, -9.421, 4.417],
    [266.178, -5.599, high],
    [265.008, -5.599, high],
    [265.008, -9.421, 8.085],
    [266.178, -9.421, 8.085],
    [266.178, -5.495, top],
    [268.518, -5.487, top],
  ]);
});

test("Steps down from E3 2128 through 1162 to the taxi level and east exit", () => {
  route([
    [282.566, 11.813, low],
    [282.566, 7.001, low],
    [284.251, 7.001, low],
    [287.078, 7.001, taxi],
    [293.918, 7.001, taxi],
    [293.918, 5.573, taxi],
    [294.718, 5.573, taxi],
    [298.539, 5.573, 0.756],
    [298.539, 5.936, 0.756],
    [300.337, 5.936, 0.756],
  ]);
});

test("The east stair has a street landing and separate stops on 03 and 04", () => {
  route([
    [298.719, 5.939, 0.756],
    [298.719, 7.018, 0.756],
    [293.939, 7.018, 2.529],
    [293.939, 5.597, 2.529],
    [298.534, 5.597, 4.289],
    [298.534, 7.018, 4.289],
    [293.756, 7.018, high],
    [293.756, 5.597, high],
    [298.534, 5.597, 8.085],
    [298.534, 7.018, 8.085],
    [293.756, 7.018, top],
  ]);
});

test("From the taxi entrance through 1157, the observation corridor and back to 2128", () => {
  route([
    [261.79, -7.227, taxi],
    [263.868, -7.227, taxi],
    [263.868, -4.428, taxi],
    [270.969, -4.428, taxi],
    [270.969, 0.069, taxi],
    [276.153, 0.069, taxi],
    [276.153, -2.233, taxi],
    [277.624, -2.233, taxi],
    [277.624, -9.277, taxi],
    [289.971, -9.277, taxi],
    [289.971, -2.151, taxi],
    [288.521, -2.151, taxi],
    [288.521, 0.046, taxi],
    [288.261, 4.259, taxi],
    [288.261, 6.998, taxi],
    [287.042, 6.998, taxi],
    [284.241, 6.998, low],
    [282.564, 6.998, low],
    [282.564, 12.05, low],
  ]);
});

test("G2N 03 through 3181 and the survey rooms ends back at 3185", () => {
  route([
    [260.291, 14.88, high],
    [260.291, -5.112, high],
    [280.111, -5.112, high],
    [282.529, -5.112, high],
    [282.529, 2.35, high],
    [286.658, 2.35, high],
  ]);
  route([
    [260.291, -5.088, high],
    [282.523, -5.088, high],
    [282.523, 14.934, high],
    [293.736, 14.934, high],
    [293.736, 6.957, high],
  ]);
});

test("Level 04 crosses 4151 from the west stairs to the seminar room and 4155", () => {
  route([
    [266.177, -6.19, top],
    [266.177, -5.087, top],
    [293.838, -5.087, top],
    [293.838, -3.047, top],
    [296.262, -3.047, top],
  ]);
  route([
    [266.177, -5.075, top],
    [293.839, -5.075, top],
    [293.839, 7.023, top],
    [294.732, 7.023, top],
  ]);
});

test("E3 west service stair meets a recessed steel panel beneath the high shop windows", () => {
  world.group.updateMatrixWorld(true);
  const workshop = world.group.getObjectByName("E3");
  const scan = (z, y) => {
    const ray = new Raycaster(
      new Vector3(205.913, y, z),
      new Vector3(1, 0, 0),
      0.001,
      0.776,
    );
    ray.layers.enableAll();
    return ray.intersectObject(workshop, true);
  };
  for (const [z, y, finish, x] of [
    [32.503, 2.063, "Buff masonry", 206.334],
    [32.687, 2.014, "Anodized bronze", 206.38],
    [33.2, 0.812, "Aluminium", 206.277],
    [33.119, 1.032, "Shop steel", 206.449],
    [33.298, 2.306, "Shop steel", 206.449],
    [34.328, 3.543, "Blackened steel", 206.048],
  ]) {
    const [hit] = scan(z, y);
    assert.equal(hit?.object.userData.surface, finish);
    assert.ok(Math.abs(hit.point.x - x) < 0.004);
  }
  for (const z of [26.519, 32.841, 35.647, 41.033, 43.8]) {
    const hits = scan(z, 4.533);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].object.userData.surface, "Porter clear lights");
    assert.ok(hits[0].object.material.transparent);
  }
});
