import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import {
  gates,
  levels,
  libraryLocation,
  studyRooms,
} from "../src/library-floor.js";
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
  const sets = gates.filter((d) => d.kind === "vestibule");
  assert.equal(sets.length, 4);
  for (const d of sets) {
    assert.ok(d.assist && d.swing === 1);
    assert.equal(d.internal, d.z < 208);
  }
  assert.equal(libraryLocation(61, 209, levels[2]), undefined);
  for (const x of [60.071, 61.084, 62.088, 63.229, 64.249])
    through([x, 2.882, 201.832], [0, 0, 1], 10.9, ["pane", "pane"]);
});
test("Each group study room has its own corridor light and unblocked west window", () => {
  assert.equal(studyRooms.length, 6);
  const slots = [166.534, 183.024, 184.673, 187.971, 189.62, 192.918];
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
