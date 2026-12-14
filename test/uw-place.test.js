import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { seagramPoint } from "../src/seagram-east.js";
import { courtBays, courtRows } from "../src/uwp-parking.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  garden,
  millar,
  millarFloor,
  millarLevel,
  millarLocation,
} from "../src/cmh-floor.js";
import { byId } from "../src/places.js";

import { universityTile } from "../src/university-city.js";
import {
  towerFrame,
  towerLevel,
  towerLocation,
  towerDoors,
} from "../src/uwp-floor.js";
import { modelClearance } from "./model-clearance.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({
  withBuildings: [
    "UWPCourts",
    "UWPTowers",
    "CMH",
    "UniversityPlace",
    "SeagramLot",
    "GraniteClub",
  ],
});
const { waterloo, woolwich } = await import("../src/south-courts.js");

test("UW Place retains city map data and removes the old streamed blocks", () => {
  const source = JSON.parse(readFileSync("public/city/t/1_1.json"));
  const count = source.b.length;
  const tile = universityTile("1_1", source);
  assert.equal(tile.b.length, count - 2);
  assert.equal(source.b.length, count);
  assert.ok(
    source.r.some(([kind, x, z]) => kind === 5 && x === 2527 && z === 40),
  );
  assert.ok(!tile.r.some(([, x, z]) => x === 2527 && z === 40));
});

for (const [name, frame, outside, threshold, inside] of [
  [
    "Waterloo North",
    waterloo,
    [-19.38, -41],
    [-19.38, -38.83],
    [-19.38, -38.4],
  ],
  ["Waterloo South", waterloo, [23, 42], [23, 39.87], [23, 39.44]],
  ["Woolwich North", woolwich, [44, -21.31], [40.3, -21.31], [39.87, -21.31]],
  ["Woolwich South", woolwich, [-31, 33], [-31, 30.67], [-31, 30.24]],
]) {
  test(name + " has a closed entry flush with its approach", () => {
    walkBothWays(world.walls, [frame(...outside), frame(...threshold)]);
    const [x, z] = frame(...inside);
    assert.ok(world.walls.blocked({ x, z, y: 0 }, 0.26));
  });
}

// prettier-ignore
const gardens = [
  ["Waterloo", waterloo, [[37,-16.2],[17.83,-16.2],[6,-16.66],[3.75,-7.15],[3.48,8.47],[3.81,15.83],[-6.09,22.15],[-14.3,27.71],[-14.42,33]]],
  ["Woolwich", woolwich, [[-20.91,-36.31],[-20.71,-15.4],[-18.63,-7.56],[-13.1,.67],[-4.7,3.71],[6.2,4.41],[13.98,3.32],[19.12,-1.91],[26.76,-12.48],[26.76,-16]]],
];
for (const [name, frame, route] of gardens)
  test(name + " garden paths are continuous in both directions", () => {
    walkBothWays(
      world.walls,
      route.map(([u, v]) => frame(u, v)),
    );
  });

const clearTowers = modelClearance(world, ["UWPTowers"]);
const inside = (x, z) => towerLevel(x, z) !== undefined;
for (const door of towerDoors)
  test(door.name + " threshold and door clearance", () => {
    const route = [1.36, -1.36].map((t) => [
      door.x + t * Math.sin(door.angle),
      door.z + t * Math.cos(door.angle),
      door.y,
    ]);
    clearTowers(route, inside);
    walkBothWays(world.walls, route, 0, doors);
    assert.ok(towerLocation(...route[1]));
  });

test("Eby through Grand Commons to the Beck drop-off", () => {
  // prettier-ignore
  const route = [
    [-.094,-18],[-.094,1.53],[14,1.55],[16,1.57],[16.02,3.68],
    [26.28,3.87],[33.58,3.94],[38.34,4.34],[45.87,4.51],
    [45.8,9.58],[49.16,10.25],[49.24,18.98],[60.15,18.98],
    [60.13,26.45],[64.23,26.59],[64.23,45],
  ].map(([u,v])=>[...towerFrame.point(u,v),.055]);
  clearTowers(route, inside);
  walkBothWays(world.walls, route, 0, doors);
});

const clearHall = modelClearance(world, ["CMH"]);
const c = (u, v, y = millarFloor) => [...millar.point(u, v), y];
const e = (u, v, y = millarFloor) => [...garden.point(u, v), y];
const lobby = c(-2.11, -28.744),
  hall = c(9.43, -27.411),
  middle = c(9.57, 3.17),
  south = c(9.7, 22.53);
const east = e(-13.6, 14.17),
  passage = e(-7.78, 14.17),
  terrace = e(2.98, 14.17);
const side = (x, z) => millarLevel(x, z) !== undefined;

// prettier-ignore
const visits=[
 ["the north stair and gallery to the south walk",[c(-2.136,-37.32,0),lobby,hall,middle,south,east,c(14.661,32.331),c(17.391,37.414),c(17.391,43.47,0)]],
 ["the entry ramp to reception",[c(13.93,-33.83,0),c(-2.1,-33.83),lobby,hall,c(9.427,-15.614),c(7.64,-15.614)]],
 ["west stair to games room",[c(-8.71,-32.203,0),c(-2.11,-32.203),lobby,hall,c(9.52,-9.511),c(.38,-9.479)]],
 ["The Market and the east ramp",[c(18.012,7.84),c(18.15,2.97),middle,south,east,passage,terrace,e(3.618,7.46),e(17.846,7.46,0)]],
 ["study and terrace seating",[e(-7.723,11.798),passage,terrace,e(6.071,14.17),e(18.809,20.016,0)]],
 ["group study",[middle,south,c(9.66,25.17),c(3.463,25.776)]],
 ["fitness",[south,c(9.542,36.04),c(2.486,35.69)]],
 ["laundry",[south,c(9.458,29.11),c(-2.419,29.113),c(-2.861,35.53)]],
 ["the dining hall",[hall,c(9.521,-15.29),c(13.74,-15.357),c(13.68,-13.342),c(32.24,-13.336)]],
];
for (const [name, route] of visits)
  test("CMH · " + name, () => {
    clearHall(route, side);
    walkBothWays(world.walls, route, route[0][2], doors);
  });

test("CMH shortcuts arrive at the public lobby and The Market", () => {
  assert.deepEqual([...byId.CMH.walkIn, byId.CMH.walkHeight], lobby);
  const market = world.actions.find((a) => a.building === "CMH" && a.store);
  assert.equal(market.store.name, "The Market");
  const x = market.x + 1.32 * Math.sin(market.face),
    z = market.z + 1.32 * Math.cos(market.face);
  assert.equal(millarLocation(x, z, market.y), "CMH · The Market");
  assert.ok(!world.walls.blocked({ x, z, y: market.y }, 0.33));
});

test("The three UW Place drives meet Seagram with continuous asphalt", () => {
  world.group.updateMatrixWorld(true);
  const ray = new Raycaster();
  ray.layers.enableAll();
  const down = new Vector3(0, -1, 0);
  for (const [u, seams] of [
    [0, [-4.13, -13.75]],
    [73.15, [-10.716, -9.18, -8.23, -24.641]],
    [222.3, [-9.224, -8.328, -17.683]],
  ])
    for (const v of seams)
      for (const du of [-1.3, 0, 1.3]) {
        const [x, z] = seagramPoint(u + du, v);
        ray.set(new Vector3(x, 1.25, z), down);
        const hits = ray.intersectObjects(world.group.children, true);
        assert.ok(
          hits.some(({ object, face, point }) => {
            const m = Array.isArray(object.material)
              ? object.material[face.materialIndex]
              : object.material;
            return point.y > 0 && m.map?.name?.includes("asphalt_02");
          }),
          `No pavement at ${x}, ${z}`,
        );
      }
});

test("UW Place uses a sparse set of cars on the occupied rows", () => {
  const count = Object.values(courtRows).reduce((sum, row) => sum + row[4], 0);
  assert.equal(count, 299);
  const cars = courtBays().flat();
  assert.equal(cars.length, 48);
  assert.equal(new Set(cars.map(([x, z]) => x + "," + z)).size, cars.length);
});

test("Residence windows and decorative doors are opaque and flush with the wall", () => {
  world.group.updateMatrixWorld(true);
  const ray = new Raycaster();
  ray.layers.enableAll();
  const a = 0.20965;
  const fronts = [
    [555.1686, 218.1656, 4.9, a + Math.PI],
    [523.6593, 306.4361, 1.45, a],
    [594.6615, 222.0945, 5.57, a + Math.PI],
    [654.629, 289.6739, 3.65, a],
    [...waterloo(-19.38, -38.4), 1.26, a + Math.PI],
    [...waterloo(23, 39.44), 1.26, a],
    [...woolwich(39.87, -21.31), 1.26, a + Math.PI / 2],
    [...woolwich(-31.05, 30.24), 1.26, a],
  ];
  const sample = (x, z, y, angle, u, finish) => {
    const s = Math.sin(angle),
      c = Math.cos(angle);
    ray.set(
      new Vector3(x + 0.38 * s + u * c, y, z + 0.38 * c - u * s),
      new Vector3(-s, 0, -c),
    );
    const hit = ray.intersectObjects(world.group.children, true)[0];
    assert.ok(
      hit && Math.abs(hit.distance - 0.38) < 0.004,
      `Missing or offset facade at ${x}, ${y}, ${z}`,
    );
    const material = hit.object.material;
    assert.ok(!material.transparent);
    if (finish) assert.equal(material.name, finish);
  };
  for (const [x, z, y, angle] of fronts) {
    for (const u of [-1.72, -0.73, 0, 0.73, 1.72])
      sample(
        x,
        z,
        y,
        angle,
        u,
        Math.abs(u) < 1.5 ? "Residence enamel" : undefined,
      );
  }
  for (const [x, z, y, angle, finish] of [
    [...waterloo(2.825, -49.53), 2.82, a + Math.PI, "Apartment sash"],
    [...towerFrame.point(-0.094, -12.917), 4.88, a + Math.PI, "Apartment sash"],
    [
      ...millar.point(-0.07, -33.48),
      7.42,
      millar.angle + Math.PI,
      "Millar high sash",
    ],
    [
      508 + 1.22 * Math.cos(a) - 1.37 * Math.sin(a),
      224 - 1.22 * Math.sin(a) - 1.37 * Math.cos(a),
      5.15,
      a + Math.PI,
      "Apartment sash",
    ],
  ])
    sample(x, z, y, angle, 0, finish);
});
