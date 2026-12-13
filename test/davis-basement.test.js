import assert from "node:assert/strict";
import test from "node:test";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { davisLocation, decks } from "../src/davis-floor.js";
import {
  basement,
  lowerFlights,
  studyRoomDoor,
  basementLamps,
  davisCuts,
} from "../src/davis-basement-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld();
const upper = decks[0];
const walk = (path) => walkBothWays(world.walls, path, path[0][2], doors);

test("The west entrance of the library reaches 0815 on the same walking surface", () =>
  walk([
    [218.436, -111.25, upper],
    [218.436, -97.48],
    [202.91, -97.48],
    [195.9, -97.48, basement],
  ]));
test("The east aisle beside 0816 stays clear at the column and in the former printer footprint", () =>
  walk([
    [223.438, -111.25, upper],
    [223.438, -97.48],
    [229.49, -97.48],
    [236.45, -97.48, basement],
    [236.45, -100.291],
    [234.23, -100.291],
    [234.23, -106.917],
    [232.61, -106.91],
    [232.61, -107.871],
    [231.103, -107.859, basement],
    [231.153, -107.048, basement],
    [231.66, -107.048, basement],
    [231.66, -106.683, basement],
  ]));
test("The two public flights connect via the south aisle", () =>
  walk([
    [202.982, -97.48, upper],
    [195.923, -97.48, basement],
    [195.923, -94.162],
    [236.519, -94.162],
    [236.519, -97.48],
    [229.49, -97.48, upper],
  ]));
test("Aisle 0822 reaches both sides of the 0505 door", () => {
  walk([
    [195.923, -97.48, basement],
    [195.923, -99.643],
    [197.229, -99.643],
    [197.229, -106.999],
    [202.846, -106.999],
    [202.846, studyRoomDoor.z],
    [200.132, studyRoomDoor.z, basement],
  ]);
  assert.match(
    davisLocation(200.132, studyRoomDoor.z, basement),
    /Study room O/,
  );
  assert.doesNotMatch(
    davisLocation(200.132, studyRoomDoor.z, upper),
    /Study room O/,
  );
});
test("The journal aisles are walkable between ranges and long study tables", () =>
  walk([
    [213.477, -94.001, basement],
    [212.96, -94.135],
    [212.96, -107.014],
    [219.739, -107.014],
  ]));
test("The 0819 landing is clear of the collection and carrels", () =>
  walk([
    [225.284, -92.34, basement],
    [225.284, -94.096],
    [236.48, -94.096],
    [236.48, -97.48],
  ]));
test("At the upper ends of both stairs there is headroom below the flight", () => {
  for (const x of [201.288, 231.178])
    walk([
      [x, -95.066, basement],
      [x, -98.92, basement],
    ]);
  for (const f of lowerFlights) {
    const [x, z] = f.at(3.5, 0);
    assert.match(davisLocation(x, z, f.surface(3.5)), /Stair/);
    const p = { x: f.at(2, 0)[0], z: z + 0.61, y: f.surface(2) };
    assert.equal(world.walls.resolve(p, 0.31), true);
    assert.ok(p.z < z + 0.391);
  }
});
test("No recessed light crosses a floor opening", () => {
  for (const [x, , z] of basementLamps)
    for (const [[l, n], , [r, s]] of davisCuts)
      assert.ok(
        x + 0.647 <= l || x - 0.647 >= r || z + 0.177 <= n || z - 0.177 >= s,
      );
});
