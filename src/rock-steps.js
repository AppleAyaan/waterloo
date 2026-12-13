import { textures as t } from "./build";
import { cycleStair as stair, cycleWell } from "./rock-court-grade.js";

const rail = 0x8b9090;
export function cycleReturn(b, cast) {
  const [[left, north], [right], [, south]] = cycleWell;
  const { steps, run, low, high, width, surface } = stair;
  const base = right - run,
    z = (north + south) / 2,
    top = high + 0.022;
  const wall = b.walls.between(low - 0.493, 1.12);
  const w = 0.132;
  // The outside wall beside the steps is ribbed metal. Carry the
  // projecting return over the single shut service leaf on the landing.
  const face = north - 0.074;
  const centre = 88.98,
    screen = 90.253;
  const l = centre - 0.553,
    r = centre + 0.553;
  const shell = 0x827e77;
  const span = (a, c, y, h, mat, depth = 0.129, d = face) =>
    b.box((a + c) / 2, (y + h) / 2, d, c - a, h - y, depth, mat);
  span(left, l, low - 0.114, -1.327, shell);
  span(r, screen, low - 0.114, -1.327, shell);
  span(left, screen, -1.327, 2.641, shell);
  b.box(
    screen - 0.067,
    0.097,
    (face - 79.384) / 2,
    0.131,
    5.086,
    79.384 + face,
    0x706e65,
  );
  for (let x = left + 0.025; x < screen; x += 0.058) {
    const bottom = x > l - 0.029 && x < r + 0.029 ? -1.327 : low - 0.09;
    span(x - 0.012, x + 0.012, bottom, 2.663, 0xb3b3a9, 0.059, north + 0.014);
  }
  for (let v = -79.361; v < face; v += 0.058)
    b.box(screen + 0.02, 0.092, v, 0.055, 5.112, 0.024, 0xaaa99f);
  span(left - 0.037, screen + 0.065, 2.663, 2.69, 0x515552, 0.183);
  b.box(
    screen - 0.058,
    2.667,
    (face - 79.385) / 2,
    0.242,
    0.043,
    79.385 + face,
    0x515552,
  );
  wall.add([screen + 0.031, -79.402], [screen + 0.031, north]);
  wall.add([left, north], [right, north]);
  span(l, r, low - 0.03, -1.327, 0x42494c, 0.087, north - 0.043);
  span(
    l + 0.053,
    r - 0.053,
    low + 0.028,
    -1.403,
    0x263c43,
    0.064,
    north - 0.011,
  );
  span(
    l + 0.041,
    r - 0.041,
    low + 0.026,
    low + 0.234,
    0x4c5353,
    0.012,
    north + 0.029,
  );
  b.box(r - 0.178, low + 0.998, north + 0.028, 0.117, 0.299, 0.027, 0x131a1e);
  b.box(r - 0.179, low + 0.996, north + 0.075, 0.024, 0.243, 0.047, rail);
  b.box(centre, -1.093, north + 0.08, 0.377, 0.132, 0.177, 0x464845);
  b.box(centre, -1.164, north + 0.084, 0.34, 0.031, 0.14, 0xfff3cb);
  // Seven risers. Half a tread at each end centres the walking plane on
  // the nosings. The cast-concrete edge continues around the low landing.
  for (let i = 0; i <= steps; i++) {
    const a = i === 0 ? left : base + ((i - 0.5) * run) / steps;
    const c = i === steps ? right : base + ((i + 0.5) * run) / steps;
    const y = surface((i * run) / steps) + 0.022;
    b.box(
      (a + c) / 2,
      y - 0.108,
      z,
      c - a,
      0.216,
      width,
      0xf7f3ec,
      0,
      0,
      0,
      cast,
    );
    if (i > 0)
      b.box(a + 0.018, y + 0.001, z, 0.036, 0.003, width - 0.023, 0x817b70);
  }
  const edge = top + 0.098;
  const curb = (x1, v1, x2, v2) => {
    const block = low - 0.169;
    b.line(
      [x1, v1],
      [x2, v2],
      (edge + block) / 2,
      w,
      edge - block,
      0xd3cec1,
      cast,
    );
    wall.add([x1, v1], [x2, v2], w / 2);
  };
  curb(left - w / 2, north, left - w / 2, south + w);
  curb(left, south + w / 2, right, south + w / 2);
  curb(screen, north - w / 2, right, north - w / 2);
  function guard(x1, v1, x2, v2) {
    const length = Math.hypot(x2 - x1, v2 - v1),
      count = Math.round(length / 0.118);
    b.line([x1, v1], [x2, v2], top + 1.092, 0.039, 0.038, rail, t.zinc);
    b.line([x1, v1], [x2, v2], edge + 0.122, 0.028, 0.033, rail, t.zinc);
    for (let i = 0; i <= count; i++) {
      const x = x1 + ((x2 - x1) * i) / count,
        v = v1 + ((v2 - v1) * i) / count;
      const anchor = i === count || i % 8 === 0;
      const h = anchor ? 0.994 : 0.872,
        d = anchor ? 0.04 : 0.021;
      b.box(x, top + 1.092 - h / 2, v, d, h, d, rail, 0, 0, 0, t.zinc);
    }
  }
  guard(left - w / 2, south + w / 2, right - 0.02, south + w / 2);
  guard(left - w / 2, north + 0.025, left - w / 2, south - 0.045);
  for (const v of [north + 0.118, south - 0.118]) {
    const y = low + 0.894;
    b.tube([base, y, v], [right, y + high - low, v], 0.041, rail);
    b.tube([base - 0.276, y, v], [base, y, v], 0.041, rail);
    b.tube(
      [right, y + high - low, v],
      [right + 0.241, y + high - low, v],
      0.041,
      rail,
    );
    for (const x of [base - 0.221, right + 0.19]) {
      const foot = surface(x - base);
      b.tube([x, foot + 0.019, v], [x, foot + 0.905, v], 0.033, rail);
    }
  }
}
