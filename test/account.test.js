import { test } from "node:test";
import assert from "node:assert/strict";
import { settle, startingMoney, firstCarry } from "../src/account.js";

test("A new account keeps a clean name, a valid look and guest money up to a limit", () => {
  const first = settle(null, { name: " Goose  ", look: 3, money: 61.239 }, 1000);
  assert.deepEqual(first, { name: "Goose", look: 3, money: 61.24, at: 1000 });
  assert.equal(settle(null, { money: 1e9 }, 0).money, firstCarry);
  assert.equal(settle(null, {}, 0).money, startingMoney);
});

test("Saved money can only grow at the rate the game pays out", () => {
  const saved = { name: "Goose", look: 3, money: 40, at: 0 };
  assert.equal(settle(saved, { money: 45 }, 1000).money, 45);
  assert.equal(settle(saved, { money: 500 }, 1000).money, 50.5);
  assert.equal(settle(saved, { money: 500 }, 60000).money, 80);
  assert.equal(settle(saved, { money: 12.5 }, 1000).money, 12.5);
  assert.equal(settle(saved, { money: -4 }, 1000).money, 40);
  assert.equal(settle(saved, { money: "x" }, 1000).money, 40);
});

test("Bad names and looks keep the saved values", () => {
  const saved = { name: "Goose", look: 3, money: 40, at: 0 };
  const next = settle(saved, { name: "<b>", look: -1, money: 40 }, 1);
  assert.equal(next.name, "Goose");
  assert.equal(next.look, 3);
});
