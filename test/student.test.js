import { test } from "node:test";
import assert from "node:assert/strict";
import { walkBothWays } from "./walk.js";
import { Walls, groundY } from "../src/motion.js";
import {
  union,
  flex,
  mainLevel,
  balcony,
  lounge,
  upperNorth,
  flock,
  studentDoors,
  perimeter,
  spanWalls,
  bridgeLevel,
  studentLocation,
} from "../src/student-floor.js";

function walls() {
  const w = new Walls();
  perimeter(w);
  spanWalls(w);
  return w;
}
const at = (u, v, y = mainLevel) => [...union.point(u, v), y];
test("SLC 1520 takes the same path at three heights without changing flight halfway", () => {
  const w = walls();
  for (const [a, d] of [
    [flex, mainLevel],
    [mainLevel, balcony],
    [balcony, lounge],
  ]) {
    walkBothWays(
      w,
      [
        at(-0.97, -33.043, a),
        at(
          -2.613,
          -33.043,
          a +
            ((d - a) * 0.485) /
              (8.13 - (a === flex ? 1.468 : a === mainLevel ? 0.94 : 1.158)),
        ),
        at(-6.231, -33.043, (d + a) * 0.5),
        at(-11.724, -33.043, d),
      ],
      a,
    );
  }
});
test("SLC 1501 has an exterior grade, two banks of moving doors, a ramp and steps", () => {
  const w = walls();
  for (const [u, v] of [
    [13.923, 17.313],
    [11.601, 11.686],
  ]) {
    walkBothWays(w, [
      at(u, 31.28, 0),
      at(u, 24.552, flock),
      at(u, 20.395, flock),
      at(u, v),
    ]);
  }
});
test("SLC service drive reaches the Bike Centre and the high landing at 1510", () => {
  const w = walls();
  walkBothWays(w, [
    at(-43.511, 40.041, 0),
    at(-43.511, 24.469, flex),
    at(-27.552, 22.589, flex),
    at(-22.167, 21.696, flex),
    at(-17.111, 21.696, flex),
    at(-12.474, 21.696, flex),
    at(-12.474, -18.998, flex),
  ]);
  walkBothWays(
    w,
    [
      at(-45.381, 3.417, flex),
      at(-38.163, 3.417, 0),
      at(-25.421, 2.808),
      at(-17.781, 2.803),
    ],
    flex,
  );
});
test("MC skywalk and SLC upper route stay independent of the colonnade", () => {
  const w = walls();
  const bridge = [
    [-21.832, -146.912, balcony],
    [-17.913, -146.912, bridgeLevel(-17.913)],
    [6.234, -146.912, bridgeLevel(6.234)],
    [35.221, -146.912, 6.34],
  ];
  walkBothWays(w, bridge, balcony);
  for (const [a, d] of bridge.slice(1, -1)) {
    assert.equal(groundY(a, d, 0), 0);
    assert.equal(
      studentLocation(a, d, bridgeLevel(a)),
      "SLC 2 / MC 3 · Bridge",
    );
  }
  for (const x of [-24.701, -20.606]) {
    walkBothWays(
      w,
      [
        [x, -156.01, balcony],
        [x, -175.716, upperNorth],
      ],
      balcony,
    );
  }
});
test("SLC exterior door sensors align with a gap in the ground or basement wall", () => {
  const w = walls();
  for (const d of studentDoors.filter((d) => !d.internal)) {
    const path = [1.083, -1.213].map((offset) => [
      d.x + offset * Math.sin(d.angle),
      d.z + offset * Math.cos(d.angle),
    ]);
    walkBothWays(w, path, d.y);
  }
});

test("the retaining wall closes the gap beside the two bicycle entrances", () => {
  const w = walls();
  const [x, z] = union.point(-19.996, 25.117);
  assert.equal(w.resolve({ x, z, y: flex }, 0.31), true);
});
test("the skywalk overlaps its west threshold across the full usable width", () => {
  for (const z of [-148.429, -147.171, -145.611]) {
    for (let x = -18.869; x < -18.032; x += 0.003) {
      assert.ok(Math.abs(groundY(x, z, balcony) - bridgeLevel(x)) < 0.02);
    }
  }
});
