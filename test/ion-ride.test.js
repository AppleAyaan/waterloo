import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Texture, Vector3, Raycaster, PerspectiveCamera } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { groundY, Player } from "../src/motion.js";
import { point, boardingCentre, location } from "../src/island.js";
import {
  parkPoint,
  parkLocation,
  parkBands,
  parkCentre,
  parkRise,
  parkCrossings,
  parkLength,
} from "../src/ion-park.js";
import { readerAt, tapCard, parkReaders, advanceTap } from "../src/ion-fare.js";
import { railLine, parkTime, halfLength } from "../src/rail.js";
import { northArrival, headway, timetable } from "../src/ion.js";
import {
  ionLengths,
  ionDoors,
  ionCenters,
  ionFloor,
  clampIon,
} from "../src/ion-model.js";
import { crossingTimes } from "../src/track-gates.js";
import { crossingFrame } from "../src/track-crossings.js";

const { world } = await offlineWorld({ withBuildings: ["ION", "ION-Park"] });
const { track } = world;
const data = JSON.parse(
  readFileSync(new URL("../public/campus.json", import.meta.url)),
);
const lines = [railLine(data.rail, -6.5), railLine(data.rail, 0)];
const dt = 1 / 60,
  idle = { x: 0, y: 0 };
const camera = new PerspectiveCamera();
const oldSelf = globalThis.self;
globalThis.self = globalThis;
try {
  const parser = new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .setKTX2Loader({ load: (_, done) => done(new Texture()) });
  let loads = 0;
  const loader = {
    loadAsync(path) {
      assert.equal(path, "/art/ION-504.glb");
      ++loads;
      const bytes = readFileSync(new URL("../public" + path, import.meta.url));
      return parser.parseAsync(
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ),
        "",
      );
    },
  };
  await Promise.all([track.load(loader), track.load(loader)]);
  assert.equal(loads, 1);
} finally {
  globalThis.self = oldSelf;
}
const at = (direction, park = false) =>
  (direction > 0 ? 0 : northArrival) +
  (park ? direction * parkTime(lines[direction > 0 ? 0 : 1]) : 0);
function place(direction, park, door, offset = 0) {
  const p = new Player();
  const locate = park ? parkPoint : point;
  p.place(
    ...locate(
      (park ? parkCentre : boardingCentre) + door.center + offset,
      -1.776 * direction,
    ),
    0,
  );
  return p;
}
function frame(p, t, input = idle, yaw = 0) {
  track(dt, p, null, t);
  if (p.ion) {
    track.step(p, dt, input, yaw);
    if (p.ion) {
      track.camera(p, camera, yaw, 0.27);
      assert.ok(Number.isFinite(camera.position.length()));
      assert.ok(Number.isFinite(p.x + p.z + p.angle + p.y));
    }
  }
}
function board(direction, park, door, offset = 0) {
  const p = place(direction, park, door, offset);
  let t = at(direction, park);
  p.ionPass = true;
  frame(p, t);
  const action = track.prompt(p);
  assert.match(
    action?.label ?? "",
    new RegExp(direction > 0 ? "Fairway" : "Conestoga"),
  );
  action.use();
  assert.equal(p.ionPass, false);
  assert.equal(p.ion.trip.direction, direction);
  assert.equal(p.ion.trip.open, 1);
  assert.ok(!readerAt(p));
  for (let i = 0; i < 132 && p.ion.walk; i++) {
    t += dt;
    frame(p, t);
    const { x, z } = p.ion;
    if (Math.abs(x) > 0.9 && Math.abs(x) < 1.7)
      assert.ok(Math.abs(z - door.center) < 0.002, "door jamb penetration");
    if (Math.abs(x) > 1.69) assert.ok(!world.walls.blocked(p, 0.31));
    assert.ok(p.speed < 2.8);
  }
  assert.ok(!p.ion.walk);
  assert.equal(p.ion.z, door.center);
  return { p, t };
}

test("The park island, two inclined validators and both vending machines use the model datum", () => {
  const asset = world.group.getObjectByName("ION-Park");
  assert.ok(asset);
  asset.updateWorldMatrix(true, true);
  const p = new Player();
  for (const k of [-1, 1])
    for (const s of [
      0.1, 1.3, 5.41, 6.69, 10.03, 12.22, 17.405, 27.655, 35.03, 43.2, 50.8,
      70.81, 75, 78.9,
    ]) {
      const [x, z] = parkPoint(s, 2 * k),
        y = parkRise(s);
      p.place(x, z, 0);
      p.bounds();
      assert.ok(Math.hypot(x - p.x, z - p.z) < 1e-5);
      assert.ok(Math.abs(groundY(x, z) - y) < 1e-6);
      const ray = new Raycaster(
        new Vector3(x, y + 0.07, z),
        new Vector3(0, -1, 0),
        0,
        0.17,
      );
      ray.layers.enableAll();
      const top = ray.intersectObject(asset)[0];
      assert.ok(
        top && Math.abs(top.point.y - y) < 0.015,
        [s, k, y, top?.point.y].join(),
      );
      assert.ok(top.face.normal.y > 0.988);
      assert.equal(
        top.object.material.name,
        parkBands.some(([a, b]) => s >= a && s <= b)
          ? "Tactile black"
          : "Tactile yellow",
      );
    }
  for (const reader of parkReaders) {
    p.place(reader.x + reader.nx * 1.2, reader.z + reader.nz * 1.2, 1.54);
    assert.equal(readerAt(p), reader);
    assert.ok(tapCard(p, reader));
    let n = 0;
    for (let i = 0; i < 180 && p.tap; i++) {
      advanceTap(p, dt, groundY, (r) => {
        track.validate(r);
        n++;
      });
      assert.ok(
        !world.walls.blocked(p, 0.31),
        [reader.x, reader.z, p.x, p.z].join(),
      );
    }
    assert.equal(n, 1);
  }
});

test("All 16 station door approaches stay on the centre island until the open doorway", () => {
  for (const direction of [-1, 1])
    for (const park of [false, true])
      for (const door of ionDoors) {
        const { p } = board(direction, park, door, 0.77);
        assert.ok(
          Math.abs(
            p.y -
              groundY(
                ...(park ? parkPoint : point)(
                  (park ? parkCentre : boardingCentre) + door.center,
                  1.8,
                ),
              ),
          ) < 1e-5,
        );
        const trip = p.ion.trip,
          car = trip.model.cars[door.car];
        const v = new Vector3(0, ionFloor, door.z).applyMatrix4(car.matrix);
        const [s, r] = (park ? parkLocation : location)(v.x, v.z);
        assert.ok(
          Math.abs(s - door.center - (park ? parkCentre : boardingCentre)) <
            0.002,
        );
        assert.ok(Math.abs(r + 3.81 * direction) < 0.002);
        track.leave(p);
        assert.equal(p.ion, null);
      }
});

test("A ticket check, wrong edge, closing leaves and stale prompts all protect the sill", () => {
  const door = ionDoors[1],
    p = place(1, false, door);
  frame(p, 0);
  assert.ok(!track.prompt(p)?.label.startsWith("Board"));
  p.ionPass = true;
  const stale = track.prompt(p);
  for (const t of [9, 11.1, 12.5, 13, 22, 46, 63]) {
    frame(p, t);
    assert.ok(!track.prompt(p));
    stale.use();
    assert.ok(!p.ion && p.ionPass);
  }
  for (const prop of [
    "car",
    "board",
    "down",
    "tap",
    "air",
    "seated",
    "hop",
    "action",
  ]) {
    frame(p, 0);
    p[prop] = true;
    assert.ok(!track.prompt(p));
    p[prop] = null;
  }
  const wrong = place(-1, false, door);
  wrong.ionPass = true;
  frame(wrong, 0);
  assert.ok(!track.prompt(wrong));
});

test("Both directions stop, sit, ride the bend, stand and alight on the next platform", () => {
  for (const dir of [-1, 1]) {
    const park = dir < 0;
    let { p, t } = board(dir, park, ionDoors[dir > 0 ? 2 : 3]);
    assert.equal(track.prompt(p)?.label, "Sit down");
    track.prompt(p).use();
    for (let j = 0; j < 168; j++) {
      t += dt;
      frame(p, t);
    }
    assert.equal(p.seatBlend, 1);
    const seat = p.seated.local;
    for (; t < at(dir, !park); t += 1 / 15) {
      frame(p, t);
      const car = p.ion.trip.model.cars[seat.car];
      const target = new Vector3(
        seat.x,
        seat.y,
        seat.z - ionCenters[seat.car],
      ).applyMatrix4(car.matrix);
      assert.ok(target.distanceTo(new Vector3(p.x, p.y, p.z)) < 1e-6);
      assert.ok(Math.abs(Math.sin(p.angle - seat.yaw - car.rotation.y)) < 1e-5);
      assert.equal(p.speed, 0);
    }
    assert.equal(track.prompt(p)?.label, "Stand up");
    track.prompt(p).use();
    for (let i = 0; i < 46; i++) {
      t += dt;
      frame(p, t);
    }
    assert.equal(p.seated, null);
    assert.match(track.prompt(p)?.label, /^Exit at/);
    track.prompt(p).use();
    for (let i = 0; i < 240 && p.ion; i++) {
      t += dt;
      frame(p, t);
    }
    assert.equal(p.ion, null);
    const [, r] = (park ? location : parkLocation)(p.x, p.z);
    assert.ok(Math.abs(r + 1.655 * dir) < 0.001);
    assert.ok(Math.abs(p.y - groundY(p.x, p.z)) < 1e-5);
    assert.ok(!world.walls.blocked(p, 0.31));
    assert.equal(p.speed, 0);
  }
});

test("A held landscape stick traverses the gangways and never steps into a moving doorway", () => {
  const { p, t } = board(1, false, ionDoors[3]);
  const seen = new Set();
  for (let i = 0; i < 1090; i++) {
    const r = p.ion;
    const car = r.trip.model.cars[2];
    frame(p, t + i * dt, { x: 0, y: 1 }, car.rotation.y + Math.PI);
    const [x, z] = clampIon(r.x, r.z);
    assert.ok(Math.abs(r.x - x) < 1e-6 && Math.abs(r.z - z) < 1e-6);
    for (const [j, u] of ionCenters.entries())
      if (Math.abs(r.z - u) < 0.21) seen.add(j);
  }
  assert.equal(seen.size, 5);
  for (let i = 0; i < 124; i++) frame(p, t + 19 + i * dt, { x: 1, y: 0 }, 0);
  assert.ok(Math.abs(p.ion.x) < 0.96);
});

test("Staying aboard crosses each map boundary under blackout and returns to the same station", () => {
  for (const direction of [1, -1]) {
    const park = direction > 0;
    let { p, t } = board(direction, park, ionDoors[1]);
    const origin = p.ion.trip;
    let turn = 0,
      arrived = false;
    for (let i = 0; i < 1840; i++) {
      t += 1 / 12;
      const old = p.ion.trip;
      frame(p, t);
      if (old !== p.ion.trip) {
        assert.equal(track.fade(p), 1);
        assert.equal(p.ion.trip, origin.returnTrip);
        turn++;
      }
      if (
        turn &&
        p.ion.trip.stop === (park ? "park" : "uw") &&
        p.ion.trip.accepting
      ) {
        arrived = true;
        break;
      }
    }
    assert.equal(turn, 1);
    assert.ok(arrived);
    assert.match(track.prompt(p).label, /^Exit/);
  }
});

test("Both tracks have a single visible trip and coupled sections on every segment", () => {
  const trips = timetable(lines);
  for (let i = -1000; i <= 1000; i++) {
    const t = i / 5;
    for (const trip of trips) {
      trip.sample(t);
      const joints = trip.solve(trip.distance + halfLength);
      for (let j = 0; j < 5; j++)
        assert.ok(
          Math.abs(joints[j].distanceTo(joints[j + 1]) - ionLengths[j]) < 1e-5,
        );
      if (trip.open > 0) assert.ok(trip.stop);
    }
    for (let k = 0; k < 2; k++)
      assert.ok(trips[k].position.distanceTo(trips[k + 2].position) > 400);
  }
});

test("Park crossings have a continuous raised deck up to both ramps and clear walking lanes", () => {
  const walker = new Player();
  for (const end of [0, parkLength]) {
    const s = end ? end + 2.861 : -2;
    let last;
    for (let r = -9.35; r <= 9.35; r += 0.025) {
      const [x, z] = parkPoint(s, r);
      walker.place(x, z, 0);
      assert.ok(!world.walls.blocked(walker, 0.31), [s, r].join());
      if (last !== undefined) assert.ok(Math.abs(walker.y - last) < 0.002);
      last = walker.y;
    }
  }
  const [road] = parkCrossings;
  const { at: locate } = crossingFrame(road);
  for (const dir of [-1, 1]) {
    const line = lines[dir > 0 ? 0 : 1];
    const [first, last] = crossingTimes(road, line);
    for (const side of [-1, 1]) {
      const [x, z] = locate(side * 7.94, -side * 1.3);
      const observer = { x: 370, z: 112 };
      walker.place(x, z, 0);
      track(0, observer, null, headway);
      assert.ok(!world.walls.blocked(walker, 0.31));
      for (let q = first; q <= last; q += 0.16) {
        track(0, observer, null, at(dir, true) + dir * q + headway);
        assert.ok(world.walls.blocked(walker, 0.31), [dir, q, side].join());
      }
    }
  }
});

test("Resuming after a suspended frame always finishes the accepted transfer on the intended side", () => {
  const p = place(1, false, ionDoors[1], 0.93);
  p.ionPass = true;
  frame(p, 0);
  const enter = track.prompt(p);
  enter.use();
  frame(p, 41);
  assert.ok(p.ion && !p.ion.walk);
  assert.equal(p.ion.z, ionDoors[1].center);
  assert.ok(p.speed < 3);
  frame(p, at(1, true));
  const exit = track.prompt(p);
  assert.match(exit.label, /^Exit/);
  exit.use();
  frame(p, at(1, true) + 22);
  assert.equal(p.ion, null);
  const [s, r] = parkLocation(p.x, p.z);
  assert.ok(Math.abs(s - parkCentre - ionDoors[1].center) < 1e-5);
  assert.ok(Math.abs(r + 1.655) < 1e-5);
  assert.ok(Math.abs(groundY(p.x, p.z) - p.y) < 1e-5);
});

test("Arrival estimates match each platform on both sides of a shared clock rollover", () => {
  const trips = timetable(lines);
  for (const direction of [-1, 1])
    for (const park of [false, true]) {
      for (const epoch of [-4, 0, 7, 16892463]) {
        const time =
          epoch * headway + at(direction, park) - (park ? 10 : 12.5) - 8.631;
        for (const t of trips) t.sample(time);
        const wait = Math.min(
          ...trips
            .filter((t) => t.direction === direction)
            .map((t) => t.until(park ? "park" : "uw")),
        );
        assert.ok(Math.abs(wait - 8.631) < 0.00001, String(wait));
      }
    }
});

test("Long multiplayer pauses count trips past the map edge, independent of the frame gap", () => {
  const { p } = board(1, false, ionDoors[1]);
  for (const [clock, direction] of [
    [124, 1],
    [210, -1],
    [421, 1],
    [861, 1],
  ]) {
    frame(p, clock);
    assert.equal(p.ion.trip.direction, direction);
  }
});
