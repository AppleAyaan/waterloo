import { test } from "node:test";
import assert from "node:assert/strict";
import { Player, groundY } from "../src/motion.js";
import { decks } from "../src/davis-floor.js";
import { basement, lowerFlights } from "../src/davis-basement-floor.js";
import { libraryCamera } from "../src/davis-view.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
const { world, davisLift } = await offlineWorld();
test("Davis library ELV 1819 goes to 0819 and back without walking through a door", () => {
  const p = new Player();
  const dt = 1 / 90;
  p.place(225.09, -92.37, 0);
  const calls = [];
  assert.equal(davisLift.at({ ...p, board: {} }), undefined);
  assert.equal(davisLift.at({ ...p, y: 4.23 }), undefined);
  for (const [dest, height] of [
    ["Basement", basement],
    ["Main floor", decks[0]],
  ]) {
    assert.equal(davisLift.at(p), dest);
    assert.ok(!world.walls.resolve({ ...p }, 0.31));
    davisLift.call(p, (n) => calls.push(n));
    let steps = 0,
      moving = 0;
    assert.equal(davisLift.destination, dest);
    while (davisLift.moving && steps++ < 90 * 16) {
      const before = p.y;
      davisLift.advance(p, dt);
      assert.ok(Math.abs(p.y - before) < 0.042);
      if (Math.abs(p.y - before) > 1e-6) {
        moving++;
        assert.equal(davisLift.camera.door, 0);
        assert.ok(
          Math.abs(p.x - 225.284) < 0.01 && p.z > -90.38 && p.z < -89.83,
        );
      }
      if (Math.abs(p.z + 91.306) < 0.29)
        assert.ok(davisLift.camera.door > 0.995);
    }
    assert.ok(moving > 90 && !davisLift.moving);
    assert.equal(groundY(p.x, p.z, p.y), height);
    assert.ok(Math.abs(p.y - height) < 1e-6);
    assert.equal(world.walls.resolve({ ...p }, 0.31), false);
    assert.equal(p.state, "idle");
  }
  assert.equal(calls.length, 4);
});
test("Changing location during a Davis ride resets the cabin and both landing doors", () => {
  const p = new Player();
  p.place(225.123, -92.45, 0);
  davisLift.call(p, () => {});
  for (let i = 0; i < 320; i++) davisLift.advance(p, 1 / 90);
  assert.ok(davisLift.camera.inside > 0.99);
  davisLift.cancel();
  assert.equal(davisLift.camera, undefined);
  assert.equal(davisLift.moving, false);
  p.place(225.22, -92.45, 0);
  assert.equal(davisLift.at(p), "Basement");
});
test("The camera follows each lower flight continuously without snapping through the deck", () => {
  for (const f of lowerFlights)
    for (const offset of [2.8, -2.8, 1.1, -1.1]) {
      let prev;
      // The lower landing terminates at a wall 1.3 m past the stair.
      for (let j = -100; j <= f.run * 100 + 300; j++) {
        const u = j / 100;
        const [x, z] = f.at(u, 0);
        const [cx, cz] = f.at(u + offset, 0);
        const p = { x, z, y: f.surface(u) };
        const cam = { x: cx, y: groundY(cx, cz, p.y) + 0.35, z: cz };
        libraryCamera(p, cam, p.y + 1.54);
        if (prev != null)
          assert.ok(
            Math.abs(cam.y - prev) < 0.06,
            "sudden camera change at " +
              JSON.stringify({ u, offset, cam, prev }),
          );
        assert.ok(
          cam.y > f.surface(u + offset) + 0.44,
          "camera buried in stair",
        );
        prev = cam.y;
      }
    }
});
