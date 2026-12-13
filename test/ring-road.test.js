import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { clearRoad } from "../src/driving.js";
import { groundY } from "../src/motion.js";

const { world, textures } = await offlineWorld({ withCars: true });
world.group.updateMatrixWorld(true);
const pavement = [
  textures.road,
  textures.path,
  textures.court,
  textures.herring,
];
const ground = world.group.children.filter(
  (o) => o.isMesh && !o.isInstancedMesh && pavement.includes(o.material),
);
const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.41);
function surfaces(x, z) {
  const h = groundY(x, z);
  ray.ray.origin.set(x, h + 0.26, z);
  return ray
    .intersectObjects(ground, false)
    .filter((hit) => Math.abs(hit.point.y - h) < 0.085);
}

test("Both lanes of Ring Road are driveable on one surface through Davis and the E3 bridge", () => {
  // Hand-picked centres either side of the stripe at each change of
  // direction. Sample between stations as well as on the bends.
  const route = [
    [280.31, -161.815],
    [282.416, -141.184],
    [284.377, -123.297],
    [289.018, -95.111],
    [293.113, -72.799],
    [300.577, -40.011],
    [306.068, -17.552],
    [311.127, 0.706],
    [316.753, 19.794],
    [320.799, 31.303],
    [326.001, 45.117],
    [331.409, 59.617],
  ];
  for (let i = 1; i < route.length; i++) {
    const [X, Z] = route[i - 1],
      dx = route[i][0] - X,
      dz = route[i][1] - Z;
    const yaw = Math.atan2(dx, dz);
    for (let j = 0; j < 16; j++) {
      for (const side of [-1, 1]) {
        const x = X + (dx * (j + 0.343)) / 16 + side * 2 * Math.cos(yaw),
          z = Z + (dz * (j + 0.343)) / 16 - side * 2 * Math.sin(yaw);
        const where = [x, z].map((v) => v.toFixed(3)).join(", ");
        const car = {
          x,
          z,
          y: groundY(x, z),
          angle: yaw + (side > 0 ? Math.PI : 0),
          length: 4.76,
        };
        assert.ok(clearRoad(car, world.walls), where);
        const hits = surfaces(x, z);
        assert.equal(hits.length, 1, where);
        assert.equal(hits[0].object.material.id, textures.road.id, where);
        assert.ok(hits[0].face.normal.y > 0.96, where);
      }
    }
  }
});

test("Davis forecourt, lay-by, bus stop and both ends of the service junction meet their walks", () => {
  for (const [x, z, material] of [
    [245.431, -108.996, "court"],
    [262.108, -109.628, "court"],
    [277.55, -108.717, "court"],
    [275.224, -146.164, "road"],
    [278.822, -119.913, "road"],
    [287.167, -77.133, "road"],
    [285.516, -63.932, "court"],
    [291.871, -39.638, "court"],
    [295.942, -31.07, "court"],
    [293.423, -21.937, "road"],
    [308.871, -33.244, "path"],
    [313.978, -18.136, "path"],
    [310.281, 16.492, "court"],
    [313.618, 29.206, "path"],
  ]) {
    const hits = surfaces(x, z);
    assert.equal(hits.length, 1, [x, z].join(", "));
    assert.equal(
      hits[0].object.material.id,
      textures[material].id,
      [x, z].join(", "),
    );
  }
  const occupied = world.fleet.cars.filter(
    ({ x, z }) => x > 269 && x < 291 && z > -166 && z < -40,
  );
  assert.equal(occupied.length, 3);
  assert.ok(occupied.every(({ z }) => z < -127));
});

test("The Davis rail has open pedestrian connections at the E5 corner", () => {
  for (const [x, z] of [
    [291.459, -109.47],
    [300.881, -59.416],
    [316.562, 1.09],
  ])
    assert.ok(
      world.walls.blocked({ x, z, y: groundY(x, z) }, 0.41),
      [x, z].join(", "),
    );
  for (const [a, c] of [
    [
      [256.21, -108.945],
      [281.4, -108.943],
    ],
    [
      [296.512, -30.699],
      [307.025, -33.152],
    ],
    [
      [307.025, -33.152],
      [311.624, -33.579],
    ],
    [
      [300.344, -15.025],
      [312.547, -17.347],
    ],
  ]) {
    for (let i = 0; i <= 45; i++) {
      const x = a[0] + ((c[0] - a[0]) * i) / 45,
        z = a[1] + ((c[1] - a[1]) * i) / 45;
      assert.ok(
        !world.walls.blocked({ x, z, y: groundY(x, z) }, 0.44),
        [x, z].join(", "),
      );
    }
  }
});
