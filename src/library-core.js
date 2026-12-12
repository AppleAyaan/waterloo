import * as T from "three";
import { PI, textures as t } from "./build";
import { rectangle as rect } from "./student-market";
import { partition, closedBay, taskLight } from "./student-room";
import { acousticTile } from "./acoustic";
import { wells, stairRuns, levels, directory, portico } from "./library-floor";
const chalk = 0xebe7d9,
  grey = 0x888881,
  base = 0x4a4341;
export const liftHole = rect(54.064, 187.962, 56.283, 193.687);
const tile = new T.MeshStandardMaterial({ color: 0xdcd9cf, roughness: 0.814 });
tile.onBeforeCompile = acousticTile;
let vinyl, timber;
function greyOak() {
  if (!timber) {
    timber = t.wood.clone();
    timber.color.setRGB(1.942, 2.071, 2.261);
    timber.aoMapIntensity = 0.653;
    timber.roughness = 0.682;
  }
  return timber;
}
function speckled() {
  if (!vinyl) {
    vinyl = t.pebbled.clone();
    vinyl.userData.scale = 1.382;
    vinyl.normalScale.setScalar(0.063);
    vinyl.color.setRGB(3.69, 3.89, 4.137);
    vinyl.roughness = 0.538;
    vinyl.aoMapIntensity = 0.11;
  }
  return vinyl;
}
export function plate(b, n, height) {
  const f =
    n === 1
      ? [36.619, 164.033, 87.699, 215.213]
      : n === 2
        ? portico
        : n === 3
          ? [37.947, 165.409, 86.373, 213.831]
          : [46.569, 174.029, 77.751, 205.211];
  const p = rect(...f);
  const groundHoles = [liftHole],
    ceilingHoles = [liftHole];
  for (const w of wells) {
    const gap = rect(w.x - 2.045, w.start, w.x + 2.045, w.end - 0.049);
    if (n <= w.top) groundHoles.push(gap);
    if (n < w.top) ceilingHoles.push(gap);
  }
  const flooring = n === 2 ? greyOak() : n === 1 ? t.broadloom : speckled();
  if (n === 2) {
    const plan = rect(40.868, 168.329, 83.451, 210.911);
    // The terrace extends under the centre arch to the first doors.
    plan.splice(
      3,
      0,
      [66.344, 210.911],
      [66.344, 208.117],
      [57.976, 208.117],
      [57.976, 210.911],
    );
    b.floor(p, 0, t.path, [plan]);
    b.floor(plan, 0, flooring, groundHoles);
  } else b.floor(p, 0, flooring, groundHoles);
  const lid = n === 2 ? rect(40.926, 168.391, 83.396, 210.849) : p;
  b.floor(lid, height, tile, ceilingHoles, true);
  // An opaque return on the hidden side shades the underside of the stair
  // and keeps the sun from leaking into the level below when it is culled.
  b.floor(lid, height + 0.083, tile, ceilingHoles);
  if (n === 3) {
    for (const x of [41.825, 50.747, 59.645, 68.486, 77.372, 84.968])
      b.box(x, height - 0.12, 189.61, 0.233, 0.235, 48.072, 0xb2aaa1);
  }
  if (n !== 2) {
    b.walls.rect(
      (f[0] + f[2]) / 2,
      (f[1] + f[3]) / 2,
      f[2] - f[0],
      f[3] - f[1],
    );
  }
}
function flightMesh(b, f) {
  const { width, steps, run, angle, at, surface, low, high } = f;
  const step = run / steps,
    rise = (high - low) / steps;
  for (let j = 0; j < steps; j++) {
    const u = (j + 0.5) * step,
      [x, z] = at(u, 0),
      h = surface(u),
      [sx, sz] = at(u - step / 2 + 0.029, 0);
    b.box(x, h - 0.031, z, step, rise + 0.062, width, 0xb6ab99, angle);
    b.box(
      sx,
      h + rise * 0.5 + 0.003,
      sz,
      0.049,
      0.008,
      width - 0.024,
      0x4a4543,
      angle,
    );
  }
  const [x, z] = at(run / 2, 0);
  b.box(
    x,
    (low + high) * 0.5 - 0.18,
    z,
    Math.hypot(high - low, run),
    0.205,
    width,
    0xc9c4b8,
    angle,
    0,
    Math.atan2(high - low, run),
  );
  for (const v of [-0.894, 0.894]) {
    const p = (u, y) => {
      const [x, z] = at(u, v);
      return [x, surface(u) + y, z];
    };
    b.tube(p(-0.112, 0.895), p(run + 0.067, 0.895), 0.059, base);
    for (let i = 0; i <= 4; i++)
      b.tube(p((i * run) / 4, -0.09), p((i * run) / 4, 0.896), 0.038, 0x514b48);
  }
}
export function returns(b, w, index, n) {
  const run = stairRuns[index][n - 1];
  if (!run) return;
  const { up, back, mid } = run;
  flightMesh(b, up);
  flightMesh(b, back);
  const len = w.end - w.turn;
  b.box(w.x, mid - 0.123, w.turn + len / 2, 4.053, 0.246, len, 0xa49d91);
  b.box(w.x, mid - 0.052, w.turn + 0.039, 4.047, 0.108, 0.086, 0x64584e);
  b.box(w.x, mid + 0.896, w.end - 0.23, 3.811, 0.065, 0.076, base);
  for (const s of [-1, 1])
    b.box(
      w.x + s * 1.91,
      mid + 0.898,
      w.turn + 0.802,
      0.061,
      0.056,
      1.66,
      base,
    );
  taskLight(b, w.x, mid + 2.58, w.end - 0.4, 1.827);
}
export function registerStaircase(walls, w) {
  const all = walls.between(levels[1] - 0.83, levels[w.top] + 1.8);
  for (const s of [-1, 1]) {
    all.add([w.x + s * 2.064, w.front], [w.x + s * 2.064, w.end], 0.078);
  }
  all.add([w.x - 2.058, w.end], [w.x + 2.058, w.end], 0.079);
  all.add([w.x, w.start + 0.096], [w.x, w.turn - 0.038], 0.079);
  // Blank off the unused half of the well at both terminals.
  walls
    .between(levels[1] - 0.61, levels[1] + 0.654)
    .add([w.x, w.start], [w.x + 2.072, w.start], 0.068);
  walls
    .between(levels[w.top] - 0.614, levels[w.top] + 0.606)
    .add([w.x - 2.074, w.start], [w.x, w.start], 0.068);
}
function shaftWalls(b, n, H, w, index) {
  const x = w.x,
    end = w.end;
  const floorH = n === w.top ? H : levels[n + 1] - levels[n];
  for (const s of [-1, 1]) {
    const u = x + 2.078 * s;
    b.line([u, w.front], [u, end], floorH / 2, 0.136, floorH, chalk);
    b.box(u, 0.068, (w.front + end) / 2, 0.15, 0.136, end - w.front, base);
    b.box(u + s * 0.077, 1.127, w.front + 0.67, 0.047, 2.277, 1.22, 0x625842);
  }
  b.box(x, floorH / 2, end, 4.244, floorH, 0.162, chalk);
  // The front wall is under the landing. Stop it inside the slab so its
  // end grain never shares the carpet plane one level above. The side
  // and back walls continue uninterrupted alongside the open well.
  const lintel = n === w.top ? H : floorH - 0.036;
  if (n === 4 || n === 5) {
    partition(b, [x - 2.062, w.front], [x + 2.062, w.front], lintel, chalk);
    closedBay(b, x, w.front, 1.924, 0, "", grey);
    b.sign(x, 1.698, w.front + 0.23, 1.06, 0.258, 0, "STAFF ONLY", "#514387");
  } else {
    for (const s of [-1, 1])
      partition(
        b,
        [x + s * 1.211, w.front],
        [x + s * 2.074, w.front],
        lintel,
        chalk,
      );
    b.box(
      x,
      (lintel + 2.341) / 2,
      w.front,
      2.425,
      lintel - 2.341,
      0.154,
      chalk,
    );
    for (const s of [-1, 1]) {
      b.box(x + s * 1.211, 1.168, w.front, 0.082, 2.336, 0.229, grey);
      b.box(
        x + s * 1.526,
        1.145,
        w.front + 0.49,
        0.096,
        2.29,
        1.137,
        0x927552,
        s * 0.554,
      );
      b.box(
        x + s * 1.646,
        1.357,
        w.front + 0.807,
        0.038,
        0.901,
        0.205,
        0x454645,
        s * 0.554,
      );
      b.box(
        x + s * 1.423,
        0.986,
        w.front + 0.564,
        0.063,
        0.072,
        0.829,
        0xbab3a5,
        s * 0.554,
      );
      b.walls.add(
        [x + s * 1.211, w.front],
        [x + s * 1.841, w.front + 0.969],
        0.048,
      );
    }
    b.box(x, 2.337, w.front, 2.496, 0.077, 0.217, grey);
    b.sign(
      x,
      2.574,
      w.front - 0.115,
      1.514,
      0.305,
      PI,
      "STAIRS " + "   /   " + n,
      "#3e3982",
    );
    b.sign(x, 2.09, w.front + 0.168, 1.155, 0.209, 0, "FLOOR  " + n, "#3e3982");
    b.box(x, 2.069, w.front + 0.147, 1.164, 0.22, 0.039, 0x464077);
  }
  if (n === 1 || n === w.top) {
    b.box(
      x + (n === 1 ? 1 : -1) * 1.023,
      0.592,
      w.start,
      2.032,
      1.184,
      0.134,
      chalk,
    );
    b.box(
      x + (n === 1 ? 1 : -1) * 1.023,
      1.216,
      w.start,
      2.056,
      0.068,
      0.185,
      grey,
    );
  }
  if (n === 3 && index === 2) {
    b.box(x - 1.819, 1.345, w.front + 0.376, 0.281, 0.492, 0.638, 0x2c3340);
    b.box(x - 1.701, 1.348, w.front + 0.367, 0.097, 0.388, 0.247, 0xacaca3);
    b.box(x - 1.561, 1.324, w.front + 0.522, 0.105, 0.466, 0.112, 0x272121);
  }
  taskLight(b, x, Math.min(2.916, H - 0.085), w.start - 0.681);
}
export function cores(b, n, h, lift) {
  for (const [index, w] of wells.entries())
    if (n <= w.top) shaftWalls(b, n, h, w, index);
  lift.landing(b, n, h);
  if (n === 4 || n === 5) return;
  b.sign(
    56.451,
    2.326,
    190.821,
    1.244,
    0.215,
    PI / 2,
    "ELEVATORS  /  " + n,
    "#47387d",
  );
  b.box(56.409, 1.846, 190.824, 0.053, 0.582, 0.524, 0x554f4c);
  b.panel(
    56.445,
    1.846,
    190.824,
    0.485,
    0.546,
    PI / 2,
    (g, W, H) => {
      g.fillStyle = "#302e5b";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff";
      g.font = "bold 38px Arial";
      g.fillText("DANA PORTER", 24, 58);
      for (let i = 1; i <= 10; i++) {
        const y = H * (0.942 - (i - 1) * 0.084);
        g.font = "bold 36px Arial";
        g.fillStyle = i === n ? "#ffcf2b" : "#ffffff";
        g.fillText(i, 24, y);
        g.font = "32px Arial";
        g.fillText(directory[i], 94, y, 392);
      }
    },
    512,
  );
}
