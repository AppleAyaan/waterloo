import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import {
  studentDoors,
  union,
  flex,
  marketStairs,
  westApproach,
  groundPlate,
  eye,
} from "../src/student-floor.js";
import { onPlan } from "../src/plan.js";

const { world, doors } = await offlineWorld({ withBuildings: ["SLC"] });
const cast = indexRoutes(world.group);
const groups = ["SLC", "SLC B", "SLC Market"].map((name) =>
  world.group.getObjectByName(name),
);
const stores = new Map(
  world.actions
    .filter((a) => a.building === "SLCB")
    .map((a) => [a.store.name, union.local(a.x, a.z)]),
);

function vector(u, v, h) {
  const [x, z] = union.point(u, v);
  return new Vector3(x, h, z);
}
function clear(name, start, end) {
  const v = end.clone().sub(start);
  const hit = cast(
    groups,
    new Raycaster(start, v.clone().normalize(), 0.001, v.length()),
  );
  assert.ok(!hit, name + " blocked at " + hit?.point.toArray());
}

test("Every lower door clears its own masonry and glazing on both sides", () => {
  for (const d of studentDoors.filter((d) => d.y < -1)) {
    const [u, v] = union.local(d.x, d.z);
    const a = d.angle - union.angle;
    for (const offset of [-0.19, 0.19])
      for (const high of [0.215, 1.27, 1.859]) {
        const at = (t) =>
          vector(
            u + t * Math.sin(a) + offset * Math.cos(a),
            v + t * Math.cos(a) - offset * Math.sin(a),
            d.y + high,
          );
        clear(d.name, at(-0.903), at(0.903));
      }
  }
});

test("The two atrium flights clear the floor plates overhead and the B1 cut stays under 01", () => {
  for (const p of eye) assert.ok(onPlan(...p, westApproach), p.join(", "));
  for (const p of westApproach)
    assert.ok(onPlan(...p, groundPlate), p.join(", "));
  for (const f of marketStairs) {
    const v = (f.back + f.inner) / 2;
    for (let u = f.edge - 0.086; u > f.end; u -= 0.233) {
      const y = f.surface(u, v);
      clear(
        f.wrap ? "0505" : "1520",
        vector(u, v, y + 0.219),
        vector(u, v, y + 2.025),
      );
    }
  }
});

for (const [name, ...route] of [
  ["Bike Centre", [-21.675, 23.68]],
  ["WUSA Thrift", [-9.3, -4.02], [-9.884, -5.57], [-12.573, -5.577]],
  ["CIBC", [-9.716, 2.149], [-9.518, -1.718]],
  [
    "Physiotherapy",
    [-9.441, -6.976],
    [-9.51, -12.267],
    [1.984, -12.268],
    [2.147, -13.289],
    [4.26, -13.312],
  ],
  [
    "0131",
    [-3.812, -41.837],
    [-7.116, -42.842],
    [-10.406, -45.484],
    [-14.226, -45.031],
  ],
  ["Campus Dentist", [0.039, -44.612], [2.376, -45.096]],
  [
    "Student Health Pharmacy",
    [-0.655, -47.361],
    [-0.37, -51.411],
    [-3.613, -54.211],
  ],
  ["0132 north", [0.566, -50.116], [1.979, -52.901], [4.41, -54.67]],
  [
    "0134",
    [4.457, -37.171],
    [7.909, -35.062],
    [9.8, -37.551],
    [11.024, -36.698],
  ],
]) {
  test("SLC lower level walk there and back · " + name, () => {
    if (!name.startsWith("01")) {
      assert.ok(
        stores.has(name),
        name + " missing from " + [...stores.keys()].join(", "),
      );
      route.push(stores.get(name));
    }
    for (let i = 0; i < 810; i++) doors.step(null, 1 / 90);
    walkBothWays(
      world.walls,
      route.map((p) => [...union.point(...p), flex]),
      flex,
      doors,
    );
  });
}
