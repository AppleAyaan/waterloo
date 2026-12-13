import { test } from "node:test";
import assert from "node:assert/strict";
import {
  torontoTime,
  surge,
  crowdLevel,
  changeWeight,
} from "../src/class-change.js";

const at = (iso) => Date.parse(iso) / 1000;

test("Toronto time follows daylight saving", () => {
  const winter = torontoTime(at("2026-12-14T14:24:00Z"));
  const summer = torontoTime(at("2026-07-13T13:24:00Z"));
  for (const t of [winter, summer]) {
    assert.equal(t.day, 1);
    assert.ok(Math.abs(t.minutes - (9 * 60 + 24)) < 1e-6);
  }
  const before = torontoTime(at("2026-03-08T06:59:00Z"));
  const after = torontoTime(at("2026-03-08T07:01:00Z"));
  assert.equal(Math.floor(before.minutes / 60), 1);
  assert.equal(Math.floor(after.minutes / 60), 3);
  assert.equal(surge(torontoTime(at("2026-12-14T14:24:00Z"))), 1);
  assert.equal(crowdLevel(at("2026-07-13T13:55:00Z")).surge, 0.85);
  assert.equal(crowdLevel(at("2026-12-14T13:55:00Z")).surge, 0);
});

test("Paths fill between lectures and empty once the next one starts", () => {
  const level = (hm, day = "2026-12-15") =>
    crowdLevel(at(`${day}T${hm}:00-05:00`));
  assert.equal(level("10:25").surge, 1);
  assert.equal(level("10:40").surge, 0);
  assert.ok(level("10:40").level > 0.1);
  assert.ok(level("10:19").surge > 0.2);
  assert.ok(level("10:20").surge > 0.7);
  assert.ok(level("10:15").surge === 0);
  let last = Infinity;
  for (let m = 27; m <= 33; m++) {
    const now = level(`10:${m}`).surge;
    assert.ok(now <= last);
    last = now;
  }
  assert.ok(level("12:55").surge >= 0.8);
  assert.ok(level("13:55").surge < 0.5);
  assert.ok(level("08:25").surge >= 0.8);
  assert.equal(level("07:55").surge, 0);
});

test("Evenings, nights and weekends stay quiet", () => {
  const level = (iso) => crowdLevel(at(iso));
  assert.ok(level("2026-12-15T19:25:00-05:00").surge <= 0.3);
  assert.ok(level("2026-12-15T03:00:00-05:00").level < 0.05);
  const saturday = level("2026-12-12T11:25:00-05:00");
  assert.ok(saturday.surge > 0 && saturday.surge <= 0.15);
  assert.ok(saturday.level < 0.3);
  assert.equal(changeWeight(0, 9, 50), 0);
  assert.equal(changeWeight(6, 22, 20), 0);
  for (let h = 9; h <= 17; h++) assert.equal(changeWeight(3, h, 20), 1);
});
