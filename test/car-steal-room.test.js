import assert from "node:assert/strict";
import test from "node:test";
import { canSteal, validSteal } from "../src/session.js";

const foot = ["world", 10, 10, 0, 0, 0, 0, 0, 0, 0, 0];
const driving = (x, speed) => [
  "world",
  x,
  10,
  0,
  11,
  speed,
  0,
  0,
  0,
  0,
  0,
  42,
  0,
  1,
];

test("Only a player on foot can ask to steal a car", () => {
  assert.ok(validSteal(["steal", 42], foot));
  assert.ok(!validSteal(["steal", 42], driving(10, 0)));
  assert.ok(!validSteal(["steal", 1000], foot));
  assert.ok(!validSteal(["steal", "42"], foot));
});

test("The driver must be beside the thief, in that car and nearly stopped", () => {
  assert.ok(canSteal(foot, driving(12, 0), 42));
  assert.ok(!canSteal(foot, driving(12, 0), 41));
  assert.ok(!canSteal(foot, driving(30, 0), 42));
  assert.ok(!canSteal(foot, driving(12, 8), 42));
  assert.ok(!canSteal(foot, foot, 42));
});
