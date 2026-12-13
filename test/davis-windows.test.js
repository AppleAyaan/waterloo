import test from "node:test";
import assert from "node:assert/strict";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { quietRooms, davisLocation } from "../src/davis-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors, textures } = await offlineWorld({
  withBuildings: ["DC"],
});
world.group.updateMatrixWorld(true);
const gallery = "Davis gallery vision",
  library = "Davis study vision";
// Trace through the Blender mesh, room furniture and both levels of
// corridor partitions. The inside normal must point toward the campus.
function through(from, to, surface = gallery) {
  const eye = new Vector3(...from),
    end = new Vector3(...to);
  const ray = new Raycaster(
    eye,
    end.clone().sub(eye).normalize(),
    0.001,
    eye.distanceTo(end),
  );
  ray.layers.enableAll();
  const hits = ray.intersectObject(world.group, true);
  const description = "From " + from.join(", ") + " to " + to.join(", ");
  assert.deepEqual(
    hits.map((h) =>
      h.object.material === textures.insideGlass
        ? "inside"
        : h.object.userData.surface,
    ),
    [surface],
    description,
  );
  const [{ object, face }] = hits;
  assert.equal(object.material.side, DoubleSide);
  assert.ok(object.material.transparent && object.material.opacity < 0.25);
  assert.ok(!object.material.depthWrite && !object.castShadow);
  if (surface !== "inside")
    assert.ok(
      face.normal
        .clone()
        .transformDirection(object.matrixWorld)
        .dot(ray.ray.direction) > 0.7,
      description,
    );
}
test("1533 and 1505G look onto the service drive and around its eastern corner", () => {
  through([214.11, 1.6, -38.862], [214.11, 1.6, -35.26], library);
  through([198.131, 1.65, -38.872], [198.131, 1.65, -35.29]);
  through([246.328, 1.616, -38.94], [246.328, 1.616, -35.259], library);
  through([248.085, 1.62, -41.162], [250.438, 1.62, -41.162], library);
});
test("1509 and 1516 look onto the bicycle court and Ring Road", () => {
  through([244.63, 1.63, -99.81], [244.63, 1.63, -102.56], library);
  through([247.971, 1.576, -98.2], [250.288, 1.576, -98.2], library);
  for (const y of [1.218, 1.62])
    through([248.175, y, -94.101], [250.291, y, -94.101], library);
});
test("0503N and 0503B see through the upper return and into the atrium", () => {
  through([232.8, -1.67, -103.2], [237.749, 1.86, -103.2]);
  through([199.9, -1.67, -103.2], [194.53, 2.063, -103.2]);
  through([233.5, -1.68, -102.71], [233.5, 1.934, -106.324], "inside");
});
test("The gallery sides, end walls and roof follow the outside face", () => {
  through([236.924, 1.61, -113.08], [238.363, 1.61, -113.08]);
  through([196.796, 5.9, -107.289], [194.234, 5.9, -107.289]);
  through([233.764, 9.906, -114.56], [238.335, 9.906, -114.56]);
  through([233.764, 9.906, -154.87], [233.764, 9.906, -157.21]);
  through([198.614, 5.84, -154.49], [198.614, 5.84, -157.23]);
  through([217.018, 14.522, -106.2], [217.018, 14.522, -101.745]);
  through([234.517, 14.624, -70.728], [238.151, 16.681, -70.728]);
  through([172.218, 1.525, -145.023], [172.218, 1.525, -143.001]);
});
test("The link to C2, both service drive crossings and the South Wing are clear", () => {
  through([231.842, 5.79, -25.177], [233.824, 5.79, -25.177]);
  through([231.945, 9.962, -33.487], [229.945, 9.962, -33.487]);
  for (const z of [-81.495, -84.995])
    through([174.014, 6.171, -83.402], [174.014, 6.171, z]);
  for (const y of [1.317, 5.844, 9.837])
    through([233.228, y, 17.58], [233.228, y, 19.803]);
});
test("1709C, 1709E and the upper labs look onto different stretches of the loading drive", () => {
  through([217.721, 1.51, 1.35], [214.451, 1.51, 1.35]);
  through([221.546, 1.51, -10.622], [221.546, 1.51, -13.982]);
  through([217.291, 5.928, 0.514], [214.112, 5.928, 0.514]);
});
test("All five quiet study rooms have glazed manual doors and clear two-way approaches", () => {
  assert.equal(quietRooms.length, 5);
  for (const d of quietRooms) {
    assert.ok(d.single && d.hinge === -1 && d.swing === 1);
    through([d.x, 1.538, d.z - 0.45], [d.x, 1.538, d.z + 0.45], "inside");
    walkBothWays(
      world.walls,
      [
        [237.646, -96.101],
        [d.x, -96.101],
        [d.x, -93.779, 0.046],
      ],
      0.046,
      doors,
    );
    assert.equal(
      davisLocation(d.x, -93.779, 0.046),
      "Davis Centre Library · " + d.name,
    );
  }
});
