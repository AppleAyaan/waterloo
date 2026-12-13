import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { indexRoutes } from "../scripts/route-geometry.js";
import { groundY, Player } from "../src/motion.js";
import {
  takeSeat,
  leaveSeat,
  advanceSeat,
  seatNear,
} from "../src/campus-seat.js";

export function checkChairs(world, code, rooms, chairs) {
  const player = new Player();
  const seated = new Set();
  const cast = indexRoutes(world.group);
  const building = world.group.getObjectByName(code);
  const down = new Vector3(0, -1, 0);

  for (const [x, z, h, angle, right] of chairs) {
    const [room, , , y] = rooms.find(
      ([, l, n, b, r, s]) =>
        x > l && z > n && x < r && z < s && h > b && h < b + 0.91,
    );
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const at = code + " " + room + " at " + [x, z];
    const cushion = cast(
      [building],
      new Raycaster(new Vector3(x, h + 0.046, z), down, 0, 0.09),
    );
    assert.ok(cushion, "No cushion under " + at);

    let spot;
    approach: for (const gap of [0.826, 0.741, 0.957, 0.648, 0.536, 1.05]) {
      const u = gap * (right ? 1 : -1);
      for (const v of [0, 0.191, -0.191, 0.366, -0.366]) {
        const a = x + c * u + s * v,
          b = z - s * u + c * v;
        if (world.walls.blocked({ x: a, z: b, y }, 0.31)) continue;
        player.place(a, b, 0, y);
        const seat = seatNear(player);
        if (seat?.x !== x || seat.z !== z) continue;
        spot = [a, b];
        break approach;
      }
    }
    assert.ok(spot, "No clear aisle for " + at);
    assert.ok(takeSeat(player), at);
    const target = player.seated.target;
    assert.ok(target.id.startsWith(code + "/" + room + "/"), at);
    seated.add(target.id);
    for (let i = 0; i < 90; i++) advanceSeat(player, 1 / 90, { x: 0, y: 0 });
    assert.equal(player.y, h, at);
    leaveSeat(player);
    for (let i = 0; i < 75 && player.seated; i++)
      advanceSeat(player, 1 / 90, { x: 0, y: 0 });
    assert.equal(player.seated, null, at);
    assert.deepEqual([player.x, player.z], spot, at);
    assert.ok(
      Math.abs(player.y - groundY(player.x, player.z, player.y)) < 0.005,
      at,
    );
    assert.ok(!world.walls.blocked(player, 0.31), at);
  }
  assert.equal(seated.size, chairs.length);
}
