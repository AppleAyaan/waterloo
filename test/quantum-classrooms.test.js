import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster } from "three";
import { inDetailRange } from "../src/render-budget.js";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import { Player, groundY } from "../src/motion.js";
import { advanceSeat, leaveSeat, takeSeat } from "../src/campus-seat.js";
import {
  qHalls,
  qSeminars,
  qLectureDoors,
  hallSeats,
  seminarSeats,
} from "../src/quantum-classrooms.js";
import { qLocation } from "../src/quantum-floor.js";

const { world, doors } = await offlineWorld({ withBuildings: ["QNC"] });
world.group.updateMatrixWorld(true);

for (const d of qLectureDoors) {
  const room = [...qHalls, ...qSeminars].find((r) => r.name === d.name);
  test(
    "Walk through QNC " +
      d.name +
      " at " +
      d.x.toFixed(2) +
      " and come back to the corridor",
    () => {
      const front = d.z < -20;
      const route = [[d.x, d.z + (front ? -1.666 : 1.284)]];
      if (room.frame) {
        if (room.name === "1501")
          route.push([d.x, -27.837], room.frame.point(0, 7.858));
        else if (room.name === "2501")
          route.push([d.x, -27.683], room.frame.point(0, 10.459));
        else route.push([d.x, -10.38], room.frame.point(0, 1.736));
        route.push(
          room.frame.point(
            0,
            room.name === "1501"
              ? 1.657
              : room.name === "2501"
                ? 1.8
                : room.depth - 0.574,
          ),
        );
      } else
        route.push(
          [d.x, -26.54],
          [room.mid, -26.54],
          [room.mid, -17.873, room.y + 0.9],
        );
      walkBothWays(world.walls, route, d.y, doors);
    },
  );
}

test("The narrow 2856 link on level two is open at both ends", () => {
  walkBothWays(
    world.walls,
    [
      [32.25, -31],
      [32.25, -7.388],
      [38.141, -7.388],
    ],
    qHalls[1].y,
    doors,
  );
});
for (const [i, r] of [...qHalls, ...qSeminars].entries()) {
  const slots = r.frame ? seminarSeats(r) : hallSeats(r);
  test(
    "QNC " + r.name + " allows the player to sit and stand at each aisle end",
    () => {
      assert.equal(slots.length, [123, 123, 48, 48, 42, 40][i]);
      const usable = slots.filter((s) => s.approach);
      assert.equal(usable.length, [24, 24, 32, 32, 28, 20][i]);
      const p = new Player(),
        input = { x: 0, y: 0 };
      for (const { id, approach } of usable) {
        const [x, z, y] = approach;
        p.place(x, z, 0, y);
        assert.equal(world.walls.blocked(p, 0.31), false, id);
        assert.match(qLocation(p.x, p.z, p.y), new RegExp(r.name));
        assert.ok(Math.abs(groundY(x, z, y) - y) < 0.001, id);
        assert.ok(takeSeat(p), id);
        assert.equal(p.seated.target.id, id);
        for (let n = 0; n < 55; n++) advanceSeat(p, 1 / 60, input);
        assert.equal(p.seatBlend, 1);
        leaveSeat(p);
        for (let n = 0; n < 50 && p.seated; n++) advanceSeat(p, 1 / 60, input);
        assert.deepEqual([p.x, p.z, p.y], approach);
      }
    },
  );
}

test("Both legs of 2853 and the 1853 approach remain open along the south wall", () => {
  for (const r of qHalls)
    walkBothWays(
      world.walls,
      [
        [3.366, -7.479],
        [32.3, -7.479],
        [38.061, -7.479],
      ],
      r.y,
      doors,
    );
});

const rooms = [...qHalls, ...qSeminars];
const groups = rooms.map((r) => world.group.getObjectByName("QNC " + r.name));
const shell = world.group.getObjectByName("QNC");
for (const [i, r] of rooms.entries()) {
  const group = groups[i];
  const positions = r.frame ? seminarSeats(r) : hallSeats(r);
  test(
    "Each seat in QNC " +
      r.name +
      " meets a chair and has an unobstructed view to the board",
    () => {
      const [x, z] = r.frame ? r.frame.point(0, 0.159) : [r.mid, -28.011];
      const target = new Vector3(x, r.y + 1.645, z);
      const ray = new Raycaster();
      for (const seat of positions) {
        const eye = new Vector3(seat.x, seat.y + 0.788, seat.z);
        ray.set(eye, new Vector3(0, -1, 0));
        ray.far = 1.04;
        const pan = ray.intersectObject(group, true)[0];
        assert.ok(pan && Math.abs(pan.point.y - seat.y) < 0.054, seat.id);
        // The shell has its own forward axis independent of the
        // player's seated yaw. The lumbar support belongs behind them.
        const front = new Vector3(
          Math.sin(seat.angle),
          0,
          Math.cos(seat.angle),
        );
        const middle = new Vector3(seat.x, seat.y + 0.241, seat.z);
        ray.far = 0.302;
        ray.set(middle, front);
        assert.equal(
          ray.intersectObject(group, true).length,
          0,
          seat.id + " faces backwards",
        );
        ray.set(middle, front.negate());
        assert.ok(
          ray.intersectObject(group, true).length,
          seat.id + " has no back",
        );
        const direction = target.clone().sub(eye);
        ray.far = direction.length() - 0.02;
        ray.set(eye, direction.normalize());
        assert.equal(
          ray.intersectObjects([group, shell], true).length,
          0,
          seat.id,
        );
      }
    },
  );
  test(
    "QNC " +
      r.name +
      " keeps its furniture from both sides of each leaf and skips the other floor",
    () => {
      const data = group.userData;
      for (const s of positions)
        assert.ok(
          inDetailRange(data, new Vector3(s.x, s.y + 0.905, s.z)),
          s.id,
        );
      for (const d of qLectureDoors.filter((d) => d.name === r.name)) {
        for (const dz of [-1.221, 0, 1.221]) {
          assert.ok(
            inDetailRange(data, new Vector3(d.x, d.y + 1.36, d.z + dz)),
          );
        }
      }
      // The room centres are close enough to see at least three
      // groups by distance alone, even with a wall or slab in the way.
      const near = groups.filter((g) => inDetailRange(g.userData, data.center));
      assert.deepEqual(
        near.map((g) => g.name),
        [group.name],
      );
    },
  );
}

test("QNC chair backs stay behind the seated student at distance", () => {
  const ray = new Raycaster();
  ray.far = 0.317;
  for (const [i, room] of rooms.entries()) {
    const group = groups[i],
      originals = new Map();
    const positions = room.frame ? seminarSeats(room) : hallSeats(room);
    group.traverse((child) => {
      const far = child.geometry?.userData.furnitureLod;
      if (!far) return;
      originals.set(child, child.geometry);
      child.geometry = far;
    });
    try {
      assert.ok(originals.size, room.name);
      for (const seat of positions) {
        const position = new Vector3(seat.x, seat.y + 0.237, seat.z);
        const look = new Vector3(Math.sin(seat.angle), 0, Math.cos(seat.angle));
        ray.set(position, look);
        assert.equal(ray.intersectObject(group, true).length, 0, seat.id);
        ray.set(position, look.negate());
        assert.ok(ray.intersectObject(group, true).length, seat.id);
      }
    } finally {
      originals.forEach((geometry, mesh) => (mesh.geometry = geometry));
    }
  }
});
