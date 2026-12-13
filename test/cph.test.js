import assert from "node:assert/strict";
import test from "node:test";
import { Box3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { cphLevels, cphLocation } from "../src/cph-floor.js";
import { byId } from "../src/places.js";
import { Player, groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";

const { world, doors, pollockLift } = await offlineWorld({
  withBuildings: ["CPH", "E2", "DWE"],
});
const clear = modelClearance(world, ["CPH", "E2", "DWE"]);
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
  assert.ok(bounds.min.z > 108 && bounds.max.z < 236);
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
