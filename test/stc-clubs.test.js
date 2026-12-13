import { test } from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { scienceFloors, scienceLocation } from "../src/science-floor.js";
import { stcDoors } from "../src/stc-walls.js";
import { clubs, clubSeats } from "../src/stc-clubs.js";

const [, g] = scienceFloors;
const { world, doors } = await offlineWorld({ withBuildings: ["STC"] });
world.group.updateMatrixWorld(true);
const shell = [];
world.group.getObjectByName("STC").traverse((o) => {
  if (o.isMesh) shell.push(o);
});
function trace(a, b) {
  const start = new Vector3(...a),
    v = new Vector3(...b).sub(start);
  const ray = new Raycaster(start, v.clone().normalize(), 0.003, v.length());
  ray.layers.enableAll();
  return ray.intersectObjects(shell, false);
}
function clear(a, b) {
  const surfaces = trace(a, b).map(
    ({ object, point }) =>
      object.userData.surface + " " + point.toArray().map((c) => c.toFixed(2)),
  );
  assert.deepEqual(surfaces, [], a + " to " + b);
}
function trip(points) {
  walkBothWays(world.walls, points, g, doors);
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i];
    for (const h of [0.19, 1.499, 1.946]) clear([x, g + h, z], [u, g + h, v]);
  }
}
test("1819 crosses between both ground-floor galleries, including the east door recess", () => {
  trip([
    [22.266, 72.318],
    [26.83, 72.318],
    [33.117, 72.484],
    [38.271, 72.734],
    [42.53, 72.734],
  ]);
  assert.ok(scienceLocation(32.313, 72.55, g).includes("1819"));
});

const interior = {
  1023: [
    [28.358, 70.327],
    [26.368, 70.327],
    [26.368, 69.424],
  ],
  1028: [
    [27.416, 74.776],
    [28.542, 74.776],
    [28.542, 76.518],
  ],
  1029: [
    [34.014, 70.188],
    [32.711, 70.188],
    [32.711, 69.437],
    [30.841, 69.437],
    [30.841, 66.373],
  ],
  1032: [
    [32.833, 74.716],
    [32.113, 74.716],
    [32.113, 76.378],
  ],
  1036: [
    [36.289, 74.771],
    [35.271, 74.771],
    [35.271, 76.643],
  ],
  1037: [
    [35.456, 70.161],
    [36.198, 69.618],
    [38.757, 69.618],
    [38.757, 66.574],
  ],
  1042: [
    [37.734, 74.731],
    [38.759, 74.731],
    [38.759, 76.239],
  ],
};
for (const { number, name } of clubs) {
  test("STC " + number + " " + name + " and its single sidelight", () => {
    const d = stcDoors.find((door) => door.name === number);
    const sign = Math.cos(d.angle);
    const route = [[d.x, d.z + sign * 0.951], [d.x, d.z], ...interior[number]];
    trip(route);
    assert.ok(scienceLocation(...route.at(-1), g).includes(number));
    const x = d.x - sign * d.hinge * 0.854;
    const hits = trace(
      [x, g + 1.665, d.z + sign * 0.488],
      [x, g + 1.665, d.z - sign * 0.437],
    );
    assert.deepEqual(
      hits.map((h) => h.object.userData.surface),
      ["Science vision"],
    );
    assert.ok(hits[0].object.material.transparent);
  });
}

test("Club seat anchors match their upholstery and have clear returns", () => {
  assert.equal(clubSeats.length, 34);
  for (const {
    id,
    x,
    y,
    z,
    approach: [u, v],
  } of clubSeats) {
    const cushion = trace([x, g + 0.913, z], [x, g + 0.314, z])[0];
    assert.ok(cushion && Math.abs(cushion.point.y - y) < 0.026, id);
    clear([u, g + 0.044, v], [u, g + 1.991, v]);
    clear([x, g + 1.129, z], [u, g + 1.129, v]);
  }
});
