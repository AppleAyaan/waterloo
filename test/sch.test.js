import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { modelClearance } from "./model-clearance.js";
import { schDoors, schLocation, schLevels } from "../src/sch-floor.js";
import { rooms, aisleSeats } from "../src/sch-plan.js";
import { checkChairs } from "./aisle-seats.js";
import { outlets } from "../src/directory.js";
import { Player, groundY } from "../src/motion.js";

const { world, doors, southLift } = await offlineWorld({
  withBuildings: ["SCH", "HH", "TC", "SouthRing"],
});
const check = modelClearance(world, ["SCH"]);
const [B, A, C] = schLevels;
test("SCH end seats have real cushions and a clear path back into the aisle", () => {
  assert.ok(aisleSeats.length);
  checkChairs(world, "SCH", rooms, aisleSeats);
});
const route = (path, inside) => {
  walkBothWays(world.walls, path, path[0][2], doors);
  check(path, inside);
};

test("The A3 passage rises from Tatham to the SCH 124 stairs below the walk", () => {
  const path = [
    [106.52, 322.655, -2.198],
    [125.88, 322.36, -1.777],
    [145.448, 322.057, -1.357],
    [148.506, 322.057, -1.357],
    [151.728, 322.057, A],
    [154.131, 321.982, A],
  ];
  const through = [
    [103.834, 319.142, -2.198],
    [103.834, 322.655, -2.198],
    ...path,
  ];
  walkBothWays(world.walls, through, through[0][2], doors);
  modelClearance(world, ["SCH", "HH", "TC", "SouthRing"])(through);
  for (const [x, z, y] of path.slice(0, 3)) {
    assert.equal(schLocation(x, z, y), "SCH · Arts tunnel");
    assert.ok(groundY(x, z, 1.5) > 1.18);
    assert.equal(schLocation(x, z, 1.5), undefined);
  }
});

function callLift(p, index) {
  const stop = ["B1", "1", "2"][index];
  const buttons = [];
  let closed = false;
  southLift.call(
    p,
    () => {},
    (s, fn) => buttons.push([s, fn]),
    () => (closed = true),
    () => {},
  );
  assert.equal(buttons.length, 3);
  const choice = buttons.find(([s]) => s.startsWith(stop + " ·"));
  assert.ok(choice);
  choice[1]();
  assert.ok(closed);
  assert.equal(southLift.destination, choice[0]);
}
test("The lift serves 7A, 122 and 249 in both directions", () => {
  const p = new Player();
  p.place(161.517, 307.91, 0, B);
  assert.ok(!southLift.at({ ...p, board: true }));
  assert.ok(!southLift.at({ ...p, y: 0 }));
  for (const to of [1, 0, 2, 1, 2, 0]) {
    assert.ok(southLift.at(p));
    callLift(p, to);
    let steps = 0,
      travel = 0;
    while (southLift.moving && ++steps < 1500) {
      const y = p.y;
      southLift.advance(p, 1 / 90);
      if (Math.abs(p.y - y) > 0.00001) {
        travel++;
        assert.equal(southLift.camera.door, 0);
        assert.ok(Math.abs(p.x - 159.578) < 0.001);
      }
      if (Math.abs(p.x - 160.649) < 0.31)
        assert.ok(southLift.camera.door > 0.997);
    }
    assert.ok(!southLift.moving && travel > 95);
    assert.ok(Math.abs(p.y - schLevels[to]) < 0.00001);
    assert.equal(groundY(p.x, p.z, p.y), schLevels[to]);
    assert.ok(!world.walls.resolve({ ...p }, 0.31));
    assert.equal(p.state, "idle");
  }
});
test("Changing location mid-trip clears the lift", () => {
  const p = new Player();
  p.place(161.593, 307.387, 0, C);
  callLift(p, 0);
  for (let i = 0; i < 330; i++) southLift.advance(p, 1 / 90);
  assert.ok(southLift.camera.inside > 0.99);
  southLift.cancel();
  assert.equal(southLift.camera, undefined);
  p.place(161.381, 307.569, 0, A);
  assert.ok(southLift.at(p));
});

test("The Ring Road stair climbs from the plaza to the main doors on either side of the rail", () => {
  for (const x of [183.163, 185.073])
    route(
      [
        [183.481, 340.973, -2.926],
        [183.481, 338.418, -2.309],
        [x, 338.418, -2.309],
        [x, 328.518, A],
        [x, 323.843, A],
        [x, 320.193, A],
      ],
      (_, z) => z <= 340.663,
    );
  assert.equal(schLocation(184.007, 325.99, A), undefined);
  assert.ok(schLocation(184.007, 320.193, A));
});
test("115 and 115A use the right flight over the loading dock", () => {
  route([
    [180.56, 293.846, B],
    [180.56, 300.627, A],
    [180.56, 302.965, A],
  ]);
  route([
    [180.56, 290.083, A],
    [180.56, 291.45, 1.561],
    [180.56, 294.639, 1.561],
    [180.56, 300.277, C],
  ]);
});
test("The terrace above the west bank links 218A to 206A", () => {
  route([
    [152.477, 291.536, C],
    [152.477, 300.418, 4.587],
    [159.482, 300.418, C],
  ]);
});
test("The concourse and both W Store entries remain clear", () => {
  for (const x of [183.097, 184.927])
    route([
      [x, 323.847, A],
      [x, 296.01, A],
    ]);
  for (const z of [304.143, 318.26])
    route([
      [183.121, z, A],
      [188.498, z, A],
    ]);
  route([
    [180.548, 317.177, A],
    [180.731, 309.422, A],
  ]);
});
test("Both retail counters and the upstairs market till are reachable from the concourse", () => {
  const counters = world.actions.filter((a) => a.building === "SCH" && a.store);
  assert.equal(counters.length, outlets.SCH.length);
  for (const [i, approach] of [
    [
      [183.161, 318.26, A],
      [188.781, 318.26, A],
      [188.781, 319.8, A],
      [191.073, 319.8, A],
    ],
    [
      [183.161, 304.143, A],
      [188.696, 304.143, A],
      [188.696, 305.781, A],
      [191.893, 305.781, A],
      [191.893, 310.018, A],
    ],
    [
      [175.764, 304.076, A],
      [173.445, 304.076, A],
      [173.445, 307.57, 1.563],
      [180.528, 307.57, C],
      [180.528, 311.652, C],
      [180.53, 314.984, C],
      [184.42, 314.979, C],
    ],
  ].entries()) {
    const { x, y, z, face, store } = counters[i];
    assert.equal(store, outlets.SCH[i]);
    route([
      ...approach,
      [x + 1.32 * Math.sin(face), z + 1.32 * Math.cos(face), y],
      [x, z, y],
    ]);
  }
});
test("From the upper lift landing, the kitchen passage reaches the market, Velocity and 206B", () => {
  const passage = [
    [161.515, 307.53, C],
    [161.471, 309.726, C],
    [161.525, 314.729, C],
    [169.12, 314.729, C],
  ];
  route([
    ...passage,
    [175.459, 314.723, C],
    [180.511, 314.707, C],
    [188.548, 314.849, C],
    [189.532, 314.849, C],
  ]);
  route([
    ...passage,
    [170.481, 314.729, C],
    [170.481, 307.739, C],
    [173.664, 307.737, C],
    [173.664, 305.814, C],
  ]);
  route([
    [166.449, 323.593, C],
    [166.449, 320.625, C],
    [166.449, 319.798, C],
    [169.184, 319.752, C],
    [169.184, 314.718, C],
  ]);
});
test("The twin flights beside 108B turn in opposite directions", () => {
  for (const [z, to] of [
    [300.651, 166.829],
    [307.57, 180.119],
  ])
    route([
      [175.764, 304.076, A],
      [173.445, 304.076, A],
      [173.445, z, 1.563],
      [to, z, C],
    ]);
});
test("The Arts passage is separated from the corridor underneath 124", () => {
  route([
    [146.141, 322.056, -1.357],
    [152.656, 322.056, A],
    [154.697, 322.056, A],
  ]);
  route([
    [152.342, 333, B],
    [152.342, 309.903, B],
    [158.128, 309.903, B],
  ]);
  route([
    [146.174, 324.634, B],
    [152.342, 324.634, B],
    [152.342, 315.31, B],
  ]);
  route([
    [155.242, 321.892, A],
    [159.756, 321.892, A],
    [159.756, 309.595, A],
    [161.515, 309.595, A],
    [161.515, 307.507, A],
  ]);
  route([
    [159.756, 321.892, A],
    [173.419, 321.892, A],
    [177.994, 321.713, A],
    [183.097, 321.59, A],
  ]);
});
test("Book stair 26 connects receiving to the back of the store", () => {
  route([
    [208.489, 310.291, B],
    [208.489, 318.09, A],
  ]);
});
test("Both corner stairs lead to the upper event room", () => {
  for (const x of [166.469, 180.527])
    route([
      [173.442, 335.766, A],
      [x, 335.766, 1.859],
      [x, 329.751, C],
    ]);
});
test("224B bridge has a shallow fall and a short west-facing stair at the bank", () => {
  route([
    [208.456, 303.641, C],
    [208.456, 300.048, 4.519],
    [208.456, 284.96, 4.25],
    [205.649, 284.96, 3.118],
  ]);
  assert.equal(schLocation(208.456, 296.21, 4.466), undefined);
});
test("224B connects the east bridge, the writing centre and the stair back to 116", () => {
  route([
    [208.456, 303.172, C],
    [208.456, 307.711, C],
    [180.118, 307.67, C],
    [173.438, 307.57, 1.563],
    [173.438, 304.127, A],
    [176.795, 304.127, A],
  ]);
  route([
    [187.52, 307.607, C],
    [187.52, 305.914, C],
    [190.712, 305.967, C],
    [208.403, 306.06, C],
    [208.403, 304.738, C],
    [210.512, 304.738, C],
  ]);
  route([
    [187.51, 307.533, C],
    [187.51, 300.762, C],
    [182.328, 300.762, C],
    [182.328, 293.713, C],
    [178.744, 293.713, C],
  ]);
});
test("Both ends of 218 reach Student Success past the office doors", () => {
  route([
    [180.481, 293.83, C],
    [166.663, 293.97, C],
    [166.635, 300.888, C],
    [164.305, 300.928, C],
  ]);
  route([
    [155.224, 284.372, C],
    [155.224, 290.422, C],
    [161.649, 290.422, C],
    [164.737, 290.352, C],
    [164.737, 291.94, C],
    [166.545, 291.94, C],
    [166.545, 296.596, C],
  ]);
});
test("Velocity's workstations leave an aisle from each end of 224B to the training room", () => {
  route([
    [208.482, 307.733, C],
    [208.514, 324.395, C],
  ]);
  route([
    [190.527, 307.741, C],
    [190.527, 314.814, C],
    [208.513, 314.814, C],
    [208.513, 321.708, C],
  ]);
  route([
    [184.201, 321.658, C],
    [190.237, 321.685, C],
    [191.586, 321.685, C],
    [191.586, 320.132, C],
  ]);
});
for (const d of schDoors)
  test(
    d.name + " door at " + d.x + ", " + d.z + " opens from both sides",
    () => {
      // These doors open onto ramps, including the 126A vestibule.
      const approach = {
        "SCH 224B": 4.594,
        "SCH 126A inner": 1.062,
        "SCH 126": 1.08,
      };
      const at = (s) => [
        d.x + Math.sin(d.angle) * s,
        d.z + Math.cos(d.angle) * s,
        s > 0 ? (approach[d.name] ?? d.y) : d.y,
      ];
      route(
        [at(0.886), at(-0.892)],
        d.internal ? undefined : (x, z, y) => !!schLocation(x, z, y),
      );
      if (d.room) {
        const label = schLocation(...at(-0.451));
        assert.ok(label?.startsWith("SCH " + d.room), label);
      }
    },
  );
