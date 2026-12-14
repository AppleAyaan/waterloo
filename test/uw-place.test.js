import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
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
  withBuildings: ["UWPCourts", "UWPTowers"],
});
const { waterloo, woolwich } = await import("../src/south-courts.js");

test("UW Place retains city map data and removes the old streamed blocks", () => {
  const source = JSON.parse(readFileSync("public/city/t/1_1.json"));
  const count = source.b.length;
  const tile = universityTile("1_1", source);
  assert.equal(tile.b.length, count - 2);
  assert.equal(source.b.length, count);
  assert.ok(
    tile.r.some(([kind, x, z]) => kind === 5 && x === 2527 && z === 40),
  );
  assert.ok(
    !tile.r.some(([kind, x, z]) => kind === 7 && x === 2527 && z === 40),
  );
});

for (const [name, frame, outside, threshold, inside] of [
  [
    "Waterloo North",
    waterloo,
    [-19.38, -41],
    [-19.38, -38.45],
    [-19.38, -37.9],
  ],
  ["Waterloo South", waterloo, [23, 42], [23, 39.5], [23, 38.94]],
  ["Woolwich North", woolwich, [44, -21.31], [39.94, -21.31], [39.36, -21.31]],
  ["Woolwich South", woolwich, [-31, 33], [-31, 30.3], [-31, 29.73]],
]) {
  test(name + " has a recessed door at the approach", () => {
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
