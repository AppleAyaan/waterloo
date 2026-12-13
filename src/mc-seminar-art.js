import { Build, PI, textures as t } from "./build";
import { floorWalls } from "./plan";
import { roomSeats } from "./mc-classrooms";
import {
  board,
  deskChair,
  looseTable,
  registerClass,
  screen,
} from "./mc-teaching";
import { H } from "./mc-high-halls";

const steel = 0x434444,
  warmGrey = 0xb9b2a4;
function feltTable(b, r) {
  const [x, z, w, d] = r.table;
  const study = r.number === "5437" || r.number === "5459";
  const channels = !study && d > 4;
  const oak = r.number === "5201";
  const top = study ? 0xd8d0ba : oak ? 0x976d49 : 0xbfb099;

  b.walls.rect(x, z, w + 1.174, d + 1.196, false);
  b.contact(x, z, w + 2.475, d + 2.475, 0.009);
  b.box(x, 0.713, z, w + 0.011, 0.045, d + 0.012, oak ? 0x634c3a : steel);
  const count = d > 7 ? 4 : d > 4 ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const centre = z + d * ((i + 0.5) / count - 0.5);
    b.box(x, 0.74, centre, w, 0.024, d / count - 0.008, top);
    if (channels) {
      b.box(x, 0.752, centre, 0.149, 0.019, 0.357, steel);
      b.box(x, 0.762, centre, 0.096, 0.006, 0.337, 0x8f8f89);
      b.box(x - 0.052, 0.765, centre + 0.072, 0.039, 0.007, 0.079, 0x282927);
    }
  }
  if (study) {
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        b.box(
          x + u * (w / 2 - 0.118),
          0.355,
          z + v * (d / 2 - 0.118),
          0.055,
          0.71,
          0.055,
          steel,
        );
  } else {
    for (const side of [-1, 1])
      b.box(
        x + side * (w / 2 - 0.209),
        0.645,
        z,
        0.092,
        0.134,
        d - 0.115,
        steel,
      );
    for (let i = 0; i <= count; i++) {
      const v = z + (0.5 - i / count) * (d - 1.082);
      b.box(x, 0.351, v, w * 0.43, 0.682, 0.149, oak ? 0x76523a : 0x64605d);
      b.box(x, 0.039, v, w * 0.82, 0.079, 0.234, steel);
    }
  }
  for (const s of roomSeats(r)) deskChair(b, s.u, s.v, true, s.facing - PI);
}

function classTables(b, r) {
  for (const [z, l, h] of r.runs) {
    looseTable(b, (l + h) / 2, z, h - l, 0xc7baa6);
    b.walls.rect((l + h) / 2, z + 0.189, h - l, 0.961, false);
    b.contact((l + h) / 2, z + 0.136, h - l + 0.681, 1.48, 0.009);
  }
  for (const s of roomSeats(r)) deskChair(b, s.u, s.v, true);
}

function wipe(b, w, depth = 0) {
  const side = depth ? -1 : 1;
  b.box(0, 1.516, depth + 0.053 * side, w, 1.284, 0.062, 0x7a7773);
  b.box(0, 1.514, depth + 0.087 * side, w - 0.047, 1.231, 0.018, 0xfffcf6);
  b.box(
    0,
    0.886,
    depth + 0.141 * side,
    w - 0.049,
    0.027,
    0.177,
    0xbebdb9,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(w / 4, 0.934, depth + 0.145 * side, 0.169, 0.068, 0.069, 0x353631);
  for (const [x, c] of [
    [-0.082, 0x314c73],
    [0.088, 0x873026],
  ])
    b.box(x, 0.919, depth + 0.166 * side, 0.144, 0.035, 0.021, c);
}

function wallControls(b, x) {
  b.box(x, 1.217, 0.036, 0.18, 0.145, 0.044, 0x52504c);
  b.box(x, 1.218, 0.061, 0.141, 0.109, 0.015, 0x242427);
  b.box(x - 0.018, 1.201, 0.072, 0.074, 0.045, 0.008, 0x477797);
  b.box(x - 0.151, 0.446, 0.027, 0.08, 0.124, 0.043, 0xd0cdc4);
}

function lights(b, r) {
  const wide = r.width > 7.816;
  const us = wide ? [-2.71, 0, 2.71] : r.width > 4.9 ? [-1.21, 1.21] : [0];
  const vs =
    r.depth > 11
      ? [1.159, 3.554, 5.949, 8.344, 10.739]
      : r.depth > 9.82
        ? [1.179, 3.778, 6.377, 8.976]
        : r.depth > 7.8
          ? [1.365, 4.215, 7.065]
          : r.depth > 4.3
            ? [1.214, 3.779]
            : [r.depth / 2];
  for (const u of us)
    for (const v of vs) {
      b.box(u, H - 0.026, v, 0.621, 0.054, 1.224, 0x9f9f98);
      b.box(u, H - 0.063, v, 0.551, 0.022, 1.157, 0xffffff, 0, 0, 0, t.lit);
      b.box(u, H - 0.076, v, 0.009, 0.015, 1.161, warmGrey);
    }
  if (r.depth > 5) {
    const x = r.width / 2 - 0.826;
    b.box(x, H - 0.026, 2.782, 0.528, 0.056, 0.533, 0xe6e2dc);
    for (let i = 0; i < 3; i++)
      b.box(
        x,
        H - 0.065 - i * 0.008,
        2.782,
        0.456 - i * 0.111,
        0.014,
        0.456 - i * 0.111,
        i === 1 ? 0xd8d8d4 : 0x7f7c76,
      );
  }
}

function fitRoom(b, r) {
  switch (r.number) {
    case "5201":
      wipe(b, 3.286);
      // The rear markerboard stops short of the second doorway.
      b.box(-0.491, 1.49, r.depth - 0.039, 3.963, 1.301, 0.071, 0xa6a39c);
      b.box(-0.491, 1.49, r.depth - 0.084, 3.88, 1.238, 0.023, 0xfffff7);
      wallControls(b, -2.067);
      screen(b, 0, 2.794, 0);
      break;
    case "5403":
      // The department explicitly lists this room as having no AV.
      board(b, 0, 3.496);
      break;
    case "5413":
      screen(b, 0, 2.648, 1.537);
      break;
    case "5417":
    case "5479":
      for (const u of [-2.503, 0, 2.503]) board(b, u, 2.497);
      screen(b, 0, 3.095, 0);
      wallControls(b, 4.075);
      if (r.number === "5417") {
        // A spare six-foot table occupies the side wall at 5417.
        const x = 4.216,
          z = 2.196;
        b.walls.rect(x, z, 0.585, 1.82, false);
        b.box(x, 0.728, z, 0.593, 0.043, 1.829, 0xb8b5ad);
        b.box(x, 0.66, z, 0.49, 0.093, 1.813, steel);
        for (const dx of [-0.221, 0.221])
          for (const dz of [-0.766, 0.766])
            b.box(x + dx, 0.349, z + dz, 0.034, 0.698, 0.038, steel);
      }
      break;
  }
  lights(b, r);
}
export function seminarArt(world, rooms) {
  for (const r of rooms) {
    if (r.benches) continue;
    const b = new Build(Infinity);
    b.walls = floorWalls(world.walls.between(r.y - 0.31, r.y + 1.793), r.frame);
    if (r.table) feltTable(b, r);
    else classTables(b, r);
    fitRoom(b, r);
    registerClass(world, r, b.finish());
  }
}
