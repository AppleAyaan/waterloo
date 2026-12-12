import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fed,
  fedDoors,
  fedHeight,
  fedLocation,
  grade,
  landing,
} from "../src/federation-floor.js";
import { groundY } from "../src/motion.js";

test("The Ring Road arrival ramp, vestibule and foyer meet without a step", () => {
  const walk = [
    [46.26, -2.64],
    [28.15, -2.64],
    [24.67, -2.64],
    [24.67, 12.71],
    [16.45, 12.71],
  ];
  const height = (q) => groundY(...fed.point(...q));
  for (let i = 1; i < walk.length; i++) {
    const [a, b] = walk[i - 1],
      [u, v] = walk[i];
    let h = height(walk[i - 1]);
    for (let j = 1; j <= 360; j++) {
      const y = height([a + ((u - a) * j) / 360, b + ((v - b) * j) / 360]);
      assert.ok(
        Math.abs(y - h) < 0.005,
        `grade at segment ${i} step ${j} = ${y - h}`,
      );
      h = y;
    }
  }
  assert.equal(height(walk[2]), landing);
  assert.equal(height(walk[4]), grade);
});
test("Federation Hall doors open onto the drawn floor areas", () => {
  for (const { x, z, internal, angle, y } of fedDoors) {
    const dx = 0.459 * Math.sin(angle),
      dz = 0.459 * Math.cos(angle);
    assert.ok(fedLocation(x - dx, z - dz));
    assert.equal(!!fedLocation(x + dx, z + dz), internal);
    assert.ok(Math.abs(fedHeight(x - dx, z - dz) - y) < 0.05);
  }
  for (const [u, v, name] of [
    [11, 15, "Main Hall"],
    [2, 26, "Columbia B"],
    [12, 29, "Columbia A"],
    [1, 36, "Westmount"],
    [27, 22, "Foyer"],
  ]) {
    assert.ok(fedLocation(...fed.point(u, v)).endsWith(name));
  }
});
