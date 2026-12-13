import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  gates,
  levels,
  libraryLocation,
  studyRooms,
  stairEntries,
  towerStudyDoors,
} from "../src/library-floor.js";
import { reading } from "../src/porter-reading.js";
import { axes } from "../src/plan.js";
import { walkBothWays } from "./walk.js";

const { world, doors, textures } = await offlineWorld({
  withBuildings: ["LIB"],
});
world.group.updateMatrixWorld(true);
function through(eye, direction, length, expected) {
  const ray = new Raycaster(
    new Vector3(...eye),
    new Vector3(...direction),
    0.001,
    length,
  );
  ray.layers.enableAll();
  const surfaces = ray
    .intersectObject(world.group, true)
    .map(({ object: o }) =>
      o.material === textures.insideGlass
        ? "pane"
        : (o.userData.surface ?? o.parent.name),
    );
  assert.deepEqual(
    surfaces,
    expected,
    "From " + eye.join(", ") + " through " + surfaces.join(", "),
  );
}

test("The four DP door pairs sit behind the arch and face the Arts Quad", () => {
  const sets = gates.filter((d) => d.kind === "slide");
  assert.equal(sets.length, 4);
  for (const d of sets) {
    assert.ok(d.vestibule === 0);
    assert.equal(d.internal, d.z < 208);
  }
  assert.equal(libraryLocation(61, 209, levels[2]), undefined);
  for (const x of [60.071, 60.7, 62.49, 63.55, 64.249])
    through([x, 2.882, 201.832], [0, 0, 1], 10.9, ["pane", "pane"]);
});
test("Each group study room has its own corridor light and unblocked west window", () => {
  assert.equal(studyRooms.length, 6);
  const slots = [166.9886, 182.0762, 184.8194, 187.5626, 190.3058, 193.049];
  for (const [i, [id, x, n, s, at]] of studyRooms.entries()) {
    assert.ok(slots[i] > n && slots[i] < s, id);
    through([39.679, 7.271, slots[i]], [-1, 0, 0], 2.633, [
      "Porter clear lights",
    ]);
    through([x + 0.196, 7.271, at - 1.17], [-1, 0, 0], 0.415, ["pane"]);
  }
});
for (const [id, x, , , z] of studyRooms) {
  test(
    "DP " + id + " opens into the room and can be used from either side",
    () => {
      const d = gates.find((d) => d.name === id);
      assert.ok(d.single && d.hinge === -1 && d.swing === -1);
      walkBothWays(
        world.walls,
        [
          [43.037, z],
          [x - 0.842, z, levels[3]],
        ],
        levels[3],
        doors,
      );
      assert.equal(
        libraryLocation(x - 0.842, z, levels[3]),
        "DP · Study room " + id,
      );
    },
  );
}

test("DP sensors open one sliding bank at a time as shown in the Arts tour", () => {
  const p = new Vector3(60.34, levels[2], 209.145);
  const wait = (z, count = 180) => {
    p.z = z;
    for (let i = 0; i < count; i++) doors.step(p, 1 / 90);
    doors.flush(p);
    world.group.updateMatrixWorld(true);
  };
  const check = (x, z, expected) =>
    through([x, 2.882, z - 0.386], [0, 0, 1], 0.7, expected);
  wait(209.145);
  assert.equal(doors.use(p), undefined);
  check(60.07, 208.117, []);
  check(60.07, 205.371, ["pane"]);
  check(63.55, 208.117, ["pane"]);
  wait(206.544);
  check(60.07, 208.117, []);
  check(60.07, 205.371, []);
  wait(202, 430);
  check(60.07, 208.117, ["pane"]);
  check(60.07, 205.371, ["pane"]);
});

for (const d of stairEntries) {
  test(
    "DP stair " +
      d.well +
      " / " +
      d.storey +
      " / " +
      d.side +
      " has a two-way landing",
    () => {
      const x = Math.sin(d.angle),
        z = Math.cos(d.angle);
      const at = (v) => [d.x + v * x, d.z + v * z, d.y];
      // On ten the public study tables flank both exterior sides.
      const outer = d.well === 0 ? d.side === -1 : d.side === 1;
      walkBothWays(
        world.walls,
        [at(outer && d.storey === 10 ? 0.426 : 1.009), at(-1.122)],
        d.y,
        doors,
      );
    },
  );
}

test("A visitor can ring the archive bell without entering the closed room", () => {
  const point = world.actions.find((a) => a.name === "Consult the archives");
  assert.ok(point.z < 204.911);
  assert.equal(
    libraryLocation(point.x, point.z, point.y),
    "DP · Special Collections & Archives",
  );
  for (const x of [63.093, 63.914])
    through([x, levels[1] + 1.673, 204.42], [0, 0, 1], 0.971, ["pane"]);
});

test("The James & Elise Devitt Study Room opens onto the west aisle", () => {
  walkBothWays(
    world.walls,
    [
      [56.493, 187.221],
      [56.493, 185.018],
      [58.025, 185.018],
    ],
    levels[6],
    doors,
  );
  assert.equal(
    libraryLocation(58.025, 185.018, levels[6]),
    "DP · James & Elise Devitt Study Room",
  );
  through([59.51, levels[6] + 1.636, 185.35], [0, 0, 1], 2.12, ["pane"]);
});
for (const d of towerStudyDoors) {
  test("DP " + d.name + " is accessible from its own aisle", () => {
    const at = (v) => [
      d.x + Math.sin(d.angle) * v,
      d.z + Math.cos(d.angle) * v,
      d.y,
    ];
    walkBothWays(world.walls, [at(1.384), at(-0.787)], d.y, doors);
    assert.equal(libraryLocation(...at(-0.787)), "DP · Study room " + d.name);
  });
}

test("The two intervening office levels keep their stair landings passable and doors shut", () => {
  for (const n of [4, 5]) {
    assert.ok(!stairEntries.some((d) => d.storey === n));
    const y = levels[n],
      z = 187.343;
    for (const x of [49.646, n === 4 ? 56.164 : 53.802, 70.518, 74.674])
      assert.ok(world.walls.blocked({ x, y, z }, 0.14), n + " / " + x);
    for (const x of [50.709, 52.739, 71.581, 73.611])
      assert.equal(world.walls.blocked({ x, y, z }, 0.31), false);
  }
  walkBothWays(
    world.walls,
    [
      [52.739, 187.48],
      [55.529, 187.48],
    ],
    levels[4],
    doors,
  );
});

test("The two 10B glass elevations and the short light into 10A have one pane each", () => {
  const y = levels[10] + 1.481;
  for (const x of [60.683, 61.425, 62.37, 63.38, 64.558])
    through([x, y, 187.382], [0, 0, -1], 0.665, ["pane"]);
  through([65.54, y, 186.334], [-1, 0, 0], 0.61, ["pane"]);
  through([59.126, y, 185.543], [0, 0, -1], 0.58, ["pane"]);
});
test("Room 702's door opens from the seventh floor cross-aisle", () => {
  const y = levels[7];
  walkBothWays(
    world.walls,
    [
      [68.706, 187.168],
      [68.706, 188.169],
      [68.706, 189.725],
      [69.175, 190.676],
    ],
    y,
    doors,
  );
  assert.equal(libraryLocation(68.706, 189.725, y), "DP · Reflection Space");
  for (const n of [8, 9])
    assert.ok(
      world.walls.blocked({ x: 68.706, y: levels[n], z: 188.169 }, 0.18),
    );
});

// Actual seated eye to a window on each elevation. Include the desk side
// cheeks, runners, room walls and shelving in the ray.
test("A seated reader can see the campus on all four sides of each public tower floor", () => {
  for (const [n, chairs] of [
    [6, [12, 104, 38, 82]],
    [7, [12, 82, 40, 84]],
    [8, [12, 82, 40, 84]],
    [9, [12, 74, 40, 76]],
    [10, [11, 89, 33, 86]],
  ]) {
    for (const [i, index] of chairs.entries()) {
      const seat = reading[n - 6].seats[index];
      assert.ok(seat.approach);
      const { point, local } = axes(62.16, 189.62, (i * Math.PI) / 2);
      const [u] = local(seat.x, seat.z);
      const [x, z] = point((Math.floor(u / 1.3716) + 0.5) * 1.3716, 16.13);
      const direction = new Vector3(x - seat.x, 0, z - seat.z);
      const distance = direction.length();
      through(
        [seat.x, levels[n] + 1.239, seat.z],
        direction.normalize().toArray(),
        distance + 0.57,
        ["Porter clear lights"],
      );
    }
  }
});
