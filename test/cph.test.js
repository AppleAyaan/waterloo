import assert from "node:assert/strict";
import test from "node:test";
import { Box3, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { cphLevels, cphLocation } from "../src/cph-floor.js";
import { nrbFrame } from "../src/nrb-frame.js";
import { hPoint } from "../src/h-grade.js";
import { nrbGrade } from "../src/nrb-grade.js";
import { southGrade } from "../src/south-grade.js";
import { byId } from "../src/places.js";
import { roadTraffic } from "../src/traffic.js";
import { Player, Walls, groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";

const buildings = ["CPH", "E2", "DWE", "UniversityBridge", "NRB"];
const { world, doors, pollockLift } = await offlineWorld({
  withBuildings: buildings,
});
const clear = modelClearance(world, buildings);
const [one, two, three] = cphLevels;

function route(path) {
  walkBothWays(world.walls, path, path[0][2], doors);
  clear(path);
}

test("The main stair crosses the CPH vestibule into the CnD", () => {
  const { walkIn, walkHeight } = byId.CPH;
  route([
    [337.806, 221.541, -2.233],
    [337.806, 219.194, one],
    [...walkIn, walkHeight],
    [336.153, 211.675, one],
    [334.096, 211.675, one],
  ]);
  assert.equal(cphLocation(334.096, 211.675, one), "CPH 1338");
});

test("POETS is reachable over the student foyer ramp and the lounge steps", () => {
  route([
    [333.095, 209.37, one],
    [333.095, 200.742, -0.925],
    [329.489, 200.742, -0.925],
    [329.489, 203.498, -0.925],
    [327.717, 203.498, -0.925],
  ]);
  route([
    [331.612, 203.498, one],
    [329.609, 203.498, -0.925],
  ]);
});

test("Interior lighting and fixtures stay inside the CPH wings", () => {
  const bounds = new Box3().setFromObject(
    world.group.getObjectByName("CPH"),
    true,
  );
  assert.ok(bounds.min.x > 303 && bounds.max.x < 368);
  // The last riser of 1810 projects beyond the south wall.
  assert.ok(bounds.min.z > 108 && Math.abs(bounds.max.z - 237.751) < 0.16);
});

test("All E2 and DWE corridors connect with CPH", () => {
  for (const y of [one, two, three]) {
    route([
      [315.485, 145.169, y],
      [318.419, 145.169, y],
    ]);
    route([
      [342.764, 233.51, y],
      [342.764, 234.958, y],
    ]);
  }
  route([
    [342.764, 216.223, three],
    [342.764, 237.986, three],
  ]);
  assert.ok(groundY(342.764, 224.7, -2.2) < -2);
  assert.equal(cphLocation(342.764, 224.7, -2.2), undefined);
});

test("CPH 1810 to 4373 and the street door at the foot of the stair", () => {
  const flights = [];
  for (const y of [one, two, three]) {
    flights.push(
      [347.218, 231.867, y],
      [352.125, 231.867, y + 1.855],
      [352.125, 233.743, y + 1.855],
      [347.218, 233.743, y + 3.71],
    );
  }
  route([
    [346.844, 237.72, -2.29],
    [346.844, 232.514, one],
    ...flights,
    [347.218, 232.514, 9.45],
    [344.655, 232.514, 9.45],
  ]);
});

test("DWE link to NRB through the CPH half landing and both 2814 doors", () => {
  const { point } = nrbFrame;
  const crown = point(-32.8, -0.772);
  route([
    [342.764, 237.986, three],
    [342.764, 232.514, three],
    [347.214, 232.514, three],
    [347.214, 233.743, three],
    [352.173, 233.743, 3.885],
    [353.45, 233.743, 3.885],
    [354.5, 235.06, 3.885],
    [...crown, 4.153],
    [...point(-2, -0.047), 4.07],
    [...point(2.1, 0), 4.07],
    [...point(7.1, 0), 4.07],
  ]);
  assert.match(cphLocation(...crown, 4.153), /CPH–NRB/);
  assert.equal(cphLocation(...crown, -2.22), undefined);
});

test("The concrete fins stay off the roads and the three walks", () => {
  const span = world.group.getObjectByName("UniversityBridge");
  const up = new Vector3(0, 1, 0);
  for (const v of [53, 57, 60, 67, 72, 76, 84, 88, 91, 94.5]) {
    const pts = [283, 289, 294].map((u) => {
      const p = hPoint(u, v);
      return [...p, groundY(...p)];
    });
    walkBothWays(world.walls, pts, pts[0][2], doors);
    const [x, z] = hPoint(288.25 + (97.5 - v) * 0.02353, v);
    const base = new Vector3(x, groundY(x, z) + 0.05, z);
    const ray = new Raycaster(base, up, 0, 6);
    ray.layers.enableAll();
    const [ceiling] = ray.intersectObject(span);
    assert.ok(ceiling && ceiling.distance > 4.8, "clearance at " + v);
  }
  for (const v of [49.8, 65, 80.327]) {
    const [x, z] = hPoint(288.25 + (97.5 - v) * 0.02353, v + 0.34);
    assert.ok(world.walls.resolve({ x, z, y: groundY(x, z) }, 0.31));
    assert.ok(!world.walls.resolve({ x, z, y: groundY(x, z, 4) }, 0.31));
  }
});

test("Ring traffic passes people on the overpass and brakes for people below", () => {
  function approach(level, gap) {
    const traffic = roadTraffic({ group: {}, walls: new Walls() });
    const { road, vehicles } = traffic.plan;
    const car = vehicles[0];
    const u = car.lane.param(road.locate(...hPoint(289.15, 59.2)).s);
    const { x, z } = car.lane.at(u);
    const clock = 1.8e9;
    car.phase = car.table.when(u - gap) - clock;
    car.mesh = { root: {}, update() {} };
    traffic(1 / 90, { x, y: groundY(x, z, level), z, speed: 0 }, clock);
    assert.ok(Math.abs(car.y - groundY(car.x, car.z)) < 0.1);
    return car.brake;
  }
  // On the first frame each tyre must sample asphalt even when the
  // only height reference so far is the observer six metres above.
  assert.equal(approach(4, 0), false);
  assert.equal(approach(4, 8), false);
  assert.equal(approach(-2, 8), true);
});

test("Lot A walk shares the road grade around the bridge vestibule", () => {
  for (const [x, z] of [
    [-4, -13.45],
    [-4, 8.62],
    [-4, 22.25],
    [0, -13.75],
    [7, -13.75],
    [18, -13.75],
  ]) {
    const p = nrbFrame.point(x, z);
    assert.ok(Math.abs(nrbGrade(...p) - southGrade(...p)) < 0.001);
  }
});

test("Central lift faces the CPH gallery on all four levels", () => {
  const p = new Player();
  p.place(338.92, 166.171, 0, one);
  for (const i of [3, 2, 1, 0]) {
    assert.ok(pollockLift.at(p));
    const buttons = [];
    pollockLift.call(
      p,
      () => {},
      (s, f) => buttons.push([s, f]),
      () => {},
      () => {},
    );
    buttons.find(([s]) => s.startsWith(i + 1 + " ·"))[1]();
    for (let t = 0; t < 1200 && pollockLift.moving; t++)
      pollockLift.advance(p, 1 / 90);
    assert.equal(groundY(p.x, p.z, p.y), cphLevels[i]);
    assert.ok(!world.walls.blocked(p, 0.31));
  }
});
