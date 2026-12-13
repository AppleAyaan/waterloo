import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DoubleSide, Raycaster, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import {
  arenaGates,
  arenaHeight,
  arenaSeatNear,
  arenaWalls,
} from "../src/pac-court-floor.js";
import { pacFrame } from "../src/pac.js";
import { Walls } from "../src/motion.js";

const bytes = await readFile(
  new URL("../public/art/PAC-Court.glb", import.meta.url),
);
const { scene } = await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    "",
  );
scene.position.set(-97, 0, -206);
scene.updateMatrixWorld(true);
scene.traverse((o) => {
  if (o.isMesh) o.material.side = DoubleSide;
});
const walls = new Walls();
arenaWalls(walls);
const down = new Vector3(0, -1, 0);
const court = -2.427;
const { point } = pacFrame;
function close(value, expect, label = "") {
  assert.ok(
    Math.abs(value - expect) < 0.004,
    label + " " + value + " vs " + expect,
  );
}
function surface(x, z, h) {
  const probe = new Raycaster(new Vector3(x, h + 0.147, z), down, 0, 0.283);
  const first = probe.intersectObject(scene, true)[0];
  assert.ok(first, "missing surface at " + [x, z, h]);
  return first.point.y;
}

test("Every PAC gate fits three clear moving pairs under the six-pane viewing bay", () => {
  assert.equal(arenaGates.length, 4);
  for (const { x, z, angle, y, clear, banks, post } of arenaGates) {
    const a = Math.cos(angle),
      b = Math.sin(angle);
    const step = (clear + post) / banks;
    for (const pair of [-1, 0, 1]) {
      const dir = new Vector3(b, 0, a);
      const f = pair * step + 0.169;
      const [u, v] = [x + f * a - 0.21 * b, z - f * b - 0.21 * a];
      close(arenaHeight(u, v, y), court);
      close(surface(u, v, y), court);
      assert.ok(!walls.blocked({ x: u, z: v, y }, 0.31));
      for (const h of [1.107, 2.774, 3.09, 5.482]) {
        const ray = new Raycaster(new Vector3(u, h - 3.439, v), dir, 0, 0.445);
        const hits = ray.intersectObject(scene, true);
        assert.deepEqual(
          hits.map(({ object }) => object.material.name),
          h > 4 ? ["PAC lounge glazing"] : [],
        );
      }
    }
  }
});

function walk(route, height = court) {
  for (let i = 1; i < route.length; i++) {
    const [u, v] = route[i - 1],
      [r, t] = route[i];
    const n = Math.ceil(Math.hypot(r - u, t - v) / 0.111);
    for (let j = 0; j <= n; j++) {
      const [x, z] = point(u + ((r - u) * j) / n, v + ((t - v) * j) / n);
      const next = arenaHeight(x, z, height);
      assert.ok(
        Math.abs(next - height) < 0.154,
        "floor changed at " + [u, v, r, t, height, next],
      );
      assert.ok(
        !walls.blocked({ x, z, y: next }, 0.31),
        "blocked at " + [u, v, r, t, j, n],
      );
      height = next;
    }
  }
  return height;
}

test("All seven bleacher aisles lead to the rear crosswalk and the high bridge", () => {
  for (const [side, aisles] of [
    [-1, [-9.032, 0, 9.032]],
    [1, [-9.032, -1.928, 1.928, 9.032]],
  ]) {
    const back = 2.43 + side * 20.26,
      platform = 2.43 + 17.38 * side;
    for (const aisle of aisles) {
      const v = aisle + 0.525;
      for (const end of [-1, 1]) {
        const z = end < 0 ? -19.451 : 18.515;
        const route = [
          [2.43, v],
          [back, v],
          [back, 0.525 + end * 17.373],
          [platform, 0.525 + end * 17.373],
          [platform, z],
        ];
        if (end < 0) route.push([2.43, z]);
        close(walk(route), 3.871);
        close(walk(route.reverse(), 3.871), court);
      }
    }
  }
});

test("Aisle seats have a visible chair pan or bench, a clear standing point and a court-facing pose", () => {
  const found = new Map();
  for (const [side, start, run, aisles] of [
    [-1, 9.05, 0.786, [-9.032, 0, 9.032]],
    [1, 10.194, 0.698, [-9.032, -1.928, 1.928, 9.032]],
  ]) {
    for (let i = 0; i < 13; i++)
      for (const aisle of aisles)
        for (const sign of [-1, 1]) {
          const [x, z] = point(
            2.43 + side * (start + run * (i + 0.672)),
            aisle + 0.525 + sign * 0.145,
          );
          const seat = arenaSeatNear(x, z, arenaHeight(x, z, court));
          if (!seat) continue;
          const [u, v, y] = seat.approach;
          assert.ok(!walls.blocked({ x: u, z: v, y }, 0.31));
          close(arenaHeight(u, v, y), y);
          close(surface(seat.x, seat.z, seat.y), seat.y, seat.id);
          close(Math.sin(seat.angle - pacFrame.angle), -side);
          found.set(seat.id, seat);
        }
  }
  assert.equal(found.size, 176);
  assert.equal(arenaSeatNear(...point(2.43, 0), court), undefined);
});

test("The divider is raised above a continuous playing surface and both basket pads are solid", () => {
  for (const u of [-13.72, -5.924, 2.43, 13.555, 18.457]) {
    for (const v of [20.221, 21.542, 29.812, 38.865])
      close(surface(...point(u, v), court), court);
    close(
      walk([
        [u, 19.579],
        [u, 38.741],
      ]),
      court,
    );
  }
  for (const sign of [-1, 1]) {
    const [x, z] = point(2.43, sign * 15.248 + 0.525);
    assert.ok(walls.blocked({ x, z, y: court }, 0.31));
  }
});
