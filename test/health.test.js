import test from "node:test";
import assert from "node:assert/strict";
import {
  healthLocation,
  healthHeight,
  healthDoors,
} from "../src/health-floor.js";

test("Health doors cross the actual promenade, foyer or bent BMH hallway", () => {
  for (const { x, z, angle } of healthDoors) {
    const dx = Math.sin(angle) * 0.48,
      dz = Math.cos(angle) * 0.48;
    assert.ok(healthLocation(x - dx, z - dz), `interior ${x},${z}`);
    assert.equal(healthLocation(x + dx, z + dz), "", `exterior ${x},${z}`);
  }
  for (const [x, z] of [
    [-21.14, -280],
    [19.03, -333],
    [40, -329],
    [31.27, -298.77],
    [48, -341],
    [8, -312.12],
  ])
    assert.equal(healthLocation(x, z), "");
});

test("EXP terrace meets the interior at the top of the stair and the court at the bottom", () => {
  for (const z of [-327.56, -326.554, -325.28]) {
    assert.ok(Math.abs(healthHeight(-19.412, z) - 0.66) < 1e-6);
    assert.ok(Math.abs(healthHeight(-17.58, z) - 0.029) < 1e-6);
    let h = 0;
    for (let x = -17.7; x >= -19.45; x -= 0.04) {
      const next = healthHeight(x, z);
      assert.ok(next >= h && next - h <= 0.03, `step at ${x},${z}`);
      h = next;
    }
  }
});
