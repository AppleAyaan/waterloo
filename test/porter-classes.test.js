import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { levels, journalDoors, libraryLocation } from "../src/library-floor.js";
import { porterSeats, porterSeatNear } from "../src/porter-classes.js";
import { reading } from "../src/porter-reading.js";
import { roomSeats } from "../src/porter-studies.js";
import { seatNear } from "../src/campus-seat.js";
import { walkBothWays } from "./walk.js";

const { world, doors, textures } = await offlineWorld({
  withBuildings: ["LIB"],
});
const { walls } = world;
const level = levels[3];
world.group.updateMatrixWorld(true);

function surfaces(x, z, dx, dz, distance) {
  const ray = new Raycaster(
    new Vector3(x, level + 1.534, z),
    new Vector3(dx, 0, dz),
    0.001,
    distance,
  );
  ray.layers.enableAll();
  return ray
    .intersectObject(world.group, true)
    .map(({ object }) =>
      object.material === textures.insideGlass
        ? "clear"
        : (object.userData.surface ?? object.material.name),
    );
}

test("The east reading rooms and north teaching room look through the Porter shell", () => {
  for (const x of [68.3322, 69.7038, 71.0754, 72.447, 73.8186])
    assert.deepEqual(surfaces(x, 166.49, 0, -1, 1.944), [
      "Porter clear lights",
    ]);
  for (const z of [
    171.1034, 179.333, 184.8194, 186.191, 191.6774, 195.7922, 197.1638, 199.907,
  ])
    assert.deepEqual(surfaces(85.969, z, 1, 0, 1.38), ["Porter clear lights"]);
  for (const z of [195.356, 199.572])
    assert.deepEqual(surfaces(76.025, z, 1, 0, 0.637), ["clear"]);
});

function settle(seconds, player) {
  for (let i = 0; i < Math.round(seconds * 90); i++) doors.step(player, 1 / 90);
  doors.flush(player ?? { x: 71, z: 178, y: level });
}

test("323's leaves fold against the fixed sidelights and return without a duplicate closure", () => {
  const [d] = journalDoors;
  const actor = { x: d.x, z: d.z + 1.094, y: level };
  const pane = "Learning Lab glass";
  const through = (x) => surfaces(x, d.z + 0.446, 0, -1, 0.885);
  assert.equal(d.swingLimit, Math.PI);
  assert.ok(doors.use(actor));
  for (const s of [-1, 1]) {
    assert.deepEqual(through(d.x + s * 0.54), [pane]);
    assert.deepEqual(through(d.x + s * 1.88), [pane]);
  }
  settle(1.825, actor);
  for (const s of [-1, 1]) {
    assert.deepEqual(through(d.x + s * 0.54), []);
    assert.deepEqual(through(d.x + s * 1.88), [pane, pane]);
    assert.ok(!walls.blocked({ x: d.x + s * 0.812, z: d.z, y: level }, 0.314));
    assert.ok(walls.blocked({ x: d.x + s * 1.88, z: d.z, y: level }, 0.314));
  }
  settle(9, null);
  assert.deepEqual(through(d.x + 0.54), [pane]);
  assert.deepEqual(through(d.x + 1.88), [pane]);
});

const groups = ["LIB", "LIB Plate 3", "LIB Journals"].map((name) =>
  world.group.getObjectByName(name),
);
const cast = indexRoutes(world.group);
for (const [number, total, label, approach] of [
  [
    323,
    35,
    "Learning Lab",
    [
      [71.625, 179.11],
      [71.645, 177.131],
      [71.213, 175.291],
      [70.461, 173.783],
    ],
  ],
  [
    328,
    6,
    "Geospatial Centre",
    [
      [74.573, 182.795],
      [75.457, 182.133],
      [76.845, 181.235],
      [78.571, 180.19],
      [78.83, 178.841],
      [83.064, 179.011],
      [83.064, 177.977],
    ],
  ],
  [
    329,
    32,
    "EdTech Sandbox",
    [
      [75.335, 184.46],
      [78.681, 184.493],
      [80.163, 185.205],
      [80.18, 186.21],
    ],
  ],
  [
    338,
    18,
    "Sims Reading Room",
    [
      [75.482, 197.469],
      [78.974, 197.401],
    ],
  ],
]) {
  test(
    "DP " +
      number +
      " has the photographed furniture types, clear places and an aisle to the door",
    () => {
      settle(9, null);
      const seats = porterSeats.filter((s) => s.number === number);
      assert.equal(seats.length, total);
      assert.ok(seats.some((s) => s.approach));
      for (const s of seats) {
        assert.equal(libraryLocation(s.x, s.z, level), "DP · " + label, s.id);
        const origin = new Vector3(s.x, s.y + 0.013, s.z);
        const above = cast(
          groups,
          new Raycaster(origin, new Vector3(0, 1, 0), 0.001, 1.207),
        );
        assert.ok(!above, s.id + " back or seat at " + above?.point.y);
        const forward = new Vector3(Math.sin(s.angle), 0, Math.cos(s.angle));
        const leg = cast(
          groups,
          new Raycaster(
            origin.add(new Vector3(0, 0.057, 0)),
            forward,
            0.102,
            0.422,
          ),
        );
        assert.ok(!leg, s.id + " knee room");
        if (!s.approach) continue;
        const [x, z, y] = s.approach;
        assert.equal(walls.blocked({ x, z, y }, 0.317), false, s.id);
        assert.equal(seatNear({ x, z, y }), s);
        assert.equal(porterSeatNear(x, z, levels[2]), undefined);
        const head = cast(
          groups,
          new Raycaster(
            new Vector3(x, y + 0.013, z),
            new Vector3(0, 1, 0),
            0,
            1.884,
          ),
        );
        assert.ok(!head, s.id + " aisle");
      }
      walkBothWays(walls, approach, level, doors);
      assert.equal(
        seatNear({ x: approach.at(-1)[0], z: approach.at(-1)[1], y: level })
          ?.number,
        number,
      );
    },
  );
}

// Library booking counts. The six rooms are linked to the public aisle
// individually, including both doors around the glazed corner of 10B.
for (const [name, n, count, aisle] of [
  [
    "6A",
    6,
    6,
    [
      [56.322, 186.133],
      [56.344, 184.622],
      [58.05, 184.622],
    ],
  ],
  ...[7, 8, 9].map((n) => [
    n + "A",
    n,
    4,
    [
      [57.489, 186.38],
      [57.489, 184.106],
      [57.852, 183.366],
    ],
  ]),
  [
    "10A",
    10,
    4,
    [
      [56.47, 185.654],
      [57.373, 184.703],
      [58.226, 183.946],
    ],
  ],
  [
    "10B",
    10,
    6,
    [
      [59.036, 186.41],
      [60.135, 186.419],
      [61.257, 186.414],
    ],
  ],
]) {
  test(
    "DP " + name + " has its booked capacity and a reachable aisle seat",
    () => {
      const y = levels[n];
      const seats = roomSeats.filter((s) => s.number === name);
      assert.equal(seats.length, count);
      const label =
        name === "6A"
          ? "James & Elise Devitt Study Room"
          : "Study room " + name;
      const set = ["LIB Plate " + n, "LIB Stacks " + n].map((k) =>
        world.group.getObjectByName(k),
      );
      settle(8, null);
      for (const s of seats) {
        assert.equal(libraryLocation(s.x, s.z, y), "DP · " + label, s.id);
        const o = new Vector3(s.x, s.y + 0.02, s.z);
        const knee = new Vector3(Math.sin(s.angle), 0, Math.cos(s.angle));
        assert.ok(
          !cast(set, new Raycaster(o, new Vector3(0, 1, 0), 0.001, 1.207)),
          s.id + " clear seat",
        );
        assert.ok(
          !cast(
            set,
            new Raycaster(o.add(new Vector3(0, 0.057, 0)), knee, 0.102, 0.43),
          ),
          s.id + " knee room",
        );
        if (s.approach) {
          const [x, z] = s.approach;
          assert.equal(
            walls.blocked({ x, y, z }, 0.315),
            false,
            s.id + " exit",
          );
          assert.equal(seatNear({ x, y, z }), s);
        }
      }
      const target = seats.findLast((s) => s.approach);
      walkBothWays(walls, [...aisle, target.approach], y, doors);
    },
  );
}

// Floor guides distinguish opposing desks from single carrels. Each chair
// has space for a reader. Only the aisle positions offer sit and stand.
for (const [n, singles, groups, chairs] of [
  [6, 53, 13, 110],
  [7, 97, 0, 97],
  [8, 97, 0, 97],
  [9, 93, 0, 100],
  [10, 15, 29, 131],
]) {
  test("The window places and aisle seats on DP " + n + " stay clear", () => {
    const { desks, seats } = reading[n - 6];
    assert.equal(desks.filter((d) => d.type === "carrel").length, singles);
    assert.equal(desks.filter((d) => d.type === "group").length, groups);
    assert.equal(seats.length, chairs);
    const set = ["LIB", "LIB Plate " + n, "LIB Stacks " + n].map((k) =>
      world.group.getObjectByName(k),
    );
    const up = new Vector3(0, 1, 0);
    for (const s of seats) {
      const eye = new Vector3(s.x, s.y + 0.014, s.z);
      assert.ok(
        !cast(set, new Raycaster(eye, up, 0.001, 1.214)),
        s.id + " seat",
      );
      const gaze = new Vector3(Math.sin(s.angle), 0, Math.cos(s.angle));
      assert.ok(
        !cast(
          set,
          new Raycaster(eye.addScaledVector(up, 0.065), gaze, 0.08, 0.418),
        ),
        s.id + " knees",
      );
      if (!s.approach) continue;
      const [x, z, y] = s.approach;
      assert.equal(walls.blocked({ x, y, z }, 0.319), false, s.id + " aisle");
      assert.equal(seatNear({ x, z, y }), s);
      assert.ok(
        !cast(
          set,
          new Raycaster(new Vector3(x, y + 0.017, z), up, 0.001, 1.851),
        ),
        s.id + " exit",
      );
    }
    const station = seats.find(
      (s) => s.z > 204.8 && Math.abs(s.x - 69.697) < 0.001,
    );
    const [x, z, y] = station.approach;
    walkBothWays(
      walls,
      [
        [57.455, 189.353],
        [57.355, 202.95],
        [x, 203.084],
        [x, z],
      ],
      y,
      doors,
    );
  });
}
