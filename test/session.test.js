import test from "node:test";
import assert from "node:assert/strict";
import { snapshot, validSnapshot, roomKey } from "../src/session.js";
import { Player } from "../src/motion.js";
test("anonymous invites use exactly 128 bits of hexadecimal", () => {
  assert.ok(roomKey.test(crypto.randomUUID().replaceAll("-", "")));
  for (const s of ["", "lobby", "x".repeat(32), "1".repeat(33)])
    assert.ok(!roomKey.test(s));
});
test("public packets carry only game state, stay bounded and wrap repeated turns", () => {
  const p = new Player();
  p.place(102, 38, 65 * Math.PI);
  p.waving = 3;
  const s = snapshot(p, "MC");
  assert.ok(validSnapshot(s));
  assert.equal(s[8], 1);
  assert.ok(!validSnapshot([...s, "bogus"]));
  for (const [i, value] of [
    [0, {}],
    [0, "<tag>"],
    [1, Infinity],
    [2, 1999],
    [3, NaN],
    [4, 16],
    [4, -1],
    [6, 1.2],
    [7, null],
    [8, "1"],
  ]) {
    const copy = s.slice();
    copy[i] = value;
    assert.equal(validSnapshot(copy), false);
  }
});
