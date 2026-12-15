import { PI, textures as t } from "./build.js";
import {
  Interior,
  finish,
  graphite,
  glazing,
  nickel,
  plaster,
  quarter,
} from "./icon-interior.js";
import {
  callPanel,
  chair,
  elevator,
  lobbySeat,
  magazine,
  pendant,
  sofa,
  table,
  television,
} from "./icon-furniture.js";
import { games } from "./icon-games.js";
import { court, gym } from "./icon-recreation.js";

const high = 6.666,
  low = 3.15;

function screen(f, w) {
  const n = Math.ceil(w / 1.309);
  f.block(0, 0, w, 0.109, true);
  f.box(0, 0.053, 0, w, 0.106, 0.111, nickel, t.zinc);
  f.box(0, low - 0.053, 0, w, 0.106, 0.111, nickel, t.zinc);
  f.glass(0, low / 2, 0, w, low - 0.212);
  for (let i = 0; i <= n; i++)
    f.box(
      (w - 0.046) * (i / n - 0.5),
      low / 2,
      0,
      0.046,
      low - 0.212,
      0.086,
      nickel,
      t.zinc,
    );
}

function shell(b) {
  const { oak } = finish();
  b.outlook("lounge");
  b.tile(-17.69, -8.88, -6.41, 2.18, t.slateTile);
  b.tile(-6.41, -8.88, 6.41, -8.818, t.slateTile);
  b.tile(6.41, -8.88, 17.69, 2.18, t.broadloom);
  b.tile(-17.69, 2.18, 17.69, 8.88, t.broadloom);
  b.box(0, high / 2, 8.94, 35.38, high, 0.12, 0x988b82);
  b.box(0, low + 0.084, 5.53, 35.38, 0.168, 6.7, plaster);
  b.box(12.13, low + 0.084, -3.319, 11.12, 0.168, 10.998, plaster);
  b.box(0, high - 0.058, -3.319, 12.82, 0.116, 10.998, graphite);
  for (const [x, w, h, n] of [
    [-12.05, 11.28, high, 8],
    [0, 12.82, high, 10],
    [12.05, 11.28, low, 8],
  ]) {
    const f = b.frame(x, -8.88);
    glazing(f, 0, w, h, n);
    for (const y of h === low ? [2.692] : [2.051, 3.312, 5.073])
      f.box(0, y, 0.054, w, 0.055, 0.012, graphite);
  }
  for (const s of [-1, 1]) {
    b.box(s * 17.75, high / 2, 0, 0.12, high, 17.76, 0x555356);
    const x = s * 6.49;
    for (const [n, r] of [
      [-8.818, -2.833],
      [-0.702, 2.18],
    ]) {
      b.partition(x - 0.08, n, x + 0.08, r, 0x4d4a48, high, oak);
      const wall = b.frame(s * 6.41, (r + n) / 2, -s * quarter);
      wall.box(0, 0.074, 0.009, r - n, 0.148, 0.018, graphite);
    }
    b.box(x, 4.763, -1.7675, 0.16, 3.806, 2.131, 0x4d4a48, 0, 0, 0, oak);
    screen(b.frame(s * 3.835, 2.26), 5.31);
    if (s < 0) {
      screen(b.frame(-8.315, 2.26), 3.65);
      screen(b.frame(-14.926, 2.26), 5.528);
    } else {
      screen(b.frame(7.91, 2.26), 2.84);
      b.partition(11.09, 2.18, 17.69, 2.34, 0x75472d, low, oak);
    }
    elevator(b, 1.107 * s, 8.88, PI, "2");
    const hall = b.frame(s * 2.121, 8.88, PI);
    hall.box(0, low / 2, 0.041, 0.352, low, 0.082, 0x77543d, oak);
  }
  b.box(
    -5.56,
    (high + low + 0.168) / 2,
    2.26,
    24.26,
    high - low - 0.168,
    0.16,
    graphite,
  );
  callPanel(b, 0, 8.87, PI);
  for (const x of [-15.4, -12, -8.63, -5.23, -2.16, 1.72, 4.7, 8.03]) {
    b.downlight(x, 3.317, low);
    b.downlight(x, 7.667, low);
  }
}

function hearth(b) {
  const f = b.frame(-12.037, 8.88, PI),
    { stone } = finish();
  f.block(0, 0.261, 3.492, 0.522, true);
  f.box(0, low / 2, 0.165, 3.47, low, 0.33, 0x3e3934);
  const rock = [
    0x858074, 0x595552, 0x766c5d, 0xa79b84, 0xab9f8a, 0x514b47, 0xa49b8d,
  ];
  for (let i = 0; i < 22; i++) {
    const n = 6 + ((i * 3) % 4);
    for (let j = 0; j < n; j++) {
      const d = 0.087 + ((i * 3 + j * 7) % 5) * 0.006;
      f.box(
        ((j + 0.5 - n / 2) * 3.465) / n,
        0.0715 + i * 0.143,
        0.33 + d / 2,
        3.465 / n - 0.007,
        0.14,
        d,
        rock[(i * 5 + j * 3) % 7],
        stone,
      );
    }
  }
  television(f, 0, 2.425, 0.448, 1.566);
  f.box(0, 1.03, 0.47, 1.476, 0.534, 0.06, graphite, t.painted);
  f.glass(0, 1.03, 0.504, 1.335, 0.429, t.glass, 0x231913);
  for (let i = 0; i < 15; i++) {
    const h = 0.085 + ((i * 7) % 9) * 0.02;
    f.shade(
      (i - 7) * 0.055,
      0.827 + h / 2,
      0.514,
      0.058,
      h,
      0.015,
      0xf4863f,
      t.lit,
    );
  }
  sofa(b, -12.037, 4.349, 0);
  for (const s of [-1, 1])
    lobbySeat(b, -12.037 + 1.709 * s, 6.27, -s * quarter);
  table(b, -12.037, 6.27, 0, 0.953, 1.147);
}

function study(b) {
  screen(b.frame(7.725, 4.141), 6.73);
  screen(b.frame(4.296, 4.739, quarter), 1.17);
  screen(b.frame(4.296, 7.922, quarter), 1.916);
  const f = b.frame(7.631, 6.432);
  const { oak, leather } = finish();
  f.block(0, 0, 3.52, 1.224);
  f.contact(0, 0, 4.699, 2.086);
  f.box(0, 0.736, 0, 3.52, 0.061, 1.224, 0xefe9de, t.painted);
  for (const s of [-1, 1]) {
    f.box(1.255 * s, 0.353, 0, 0.146, 0.706, 0.893, 0x675249, oak);
    pendant(f, s * 0.82, 0, low, 2.119);
    for (const u of [-1.024, 0, 1.024]) {
      const x = 7.631 + u,
        z = 6.432 + s * 0.976;
      const a = s > 0 ? PI : 0;
      chair(b, x, z, a);
      const c = b.frame(x, z, a);
      for (let j = 0; j < 6; j++)
        c.pad(
          0,
          0.542 + j * 0.061,
          -0.137 - j * 0.012,
          0.431,
          0.062,
          0.065,
          0x282728,
          leather,
          -0.17,
        );
    }
    b.actions.push({
      kind: "study",
      name: "Study in the study room",
      x: 7.631 + s * 2.344,
      z: 6.432,
      reach: 1.378,
    });
  }
  magazine(f, 0.463, 0.767, 0.298, 0x643929);
  magazine(f, -0.873, 0.767, -0.235, 0x435559);
  b.box(7.728, 1.574, 8.831, 5.996, low - 0.002, 0.098, 0x956342, 0, 0, 0, oak);
  television(b.frame(7.728, 8.782, PI), 0, 1.539, 0, 1.614);
  const bar = b.frame(-5.697, 8.88, PI);
  bar.box(0, 0.746, 0.338, 4.185, 0.073, 0.676, 0x9f7453, oak);
  bar.block(0, 0.338, 4.185, 0.676);
  for (const u of [-1.972, 1.972])
    bar.box(u, 0.354, 0.329, 0.103, 0.708, 0.636, 0x78513c, oak);
  for (const u of [-1.501, 0, 1.501]) chair(b, -5.697 + u, 7.914, 0);
  b.actions.push({
    kind: "study",
    name: "Study in the lounge",
    x: -5.697,
    z: 7.224,
    reach: 1.844,
  });
}

function theatre(b) {
  const { leather, oak } = finish();
  b.partition(11.09, 2.34, 11.235, 5.142, 0x845232, low, oak);
  b.partition(11.09, 6.59, 11.235, 8.88, 0x845232, low, oak);
  const back = b.frame(14.462, 8.88, PI);
  back.box(
    0,
    (low - 0.166) / 2,
    0.052,
    6.454,
    low - 0.166,
    0.104,
    0x945737,
    oak,
  );
  b.box(14.462, low - 0.083, 5.61, 6.454, 0.166, 6.54, graphite);
  for (const y of [1.431, 2.024])
    back.box(0, y, 0.117, 6.454, 0.042, 0.026, plaster);
  b.box(14.462, 1.481, 2.409, 6.454, 2.962, 0.138, 0x693d2e, 0, 0, 0, oak);
  b.box(14.697, 1.639, 2.525, 3.784, 2.214, 0.094, graphite);
  b.box(14.697, 1.639, 2.585, 3.674, 2.104, 0.026, 0xded8cf);
  b.box(14.462, 2.789, 8.56, 0.391, 0.188, 0.431, plaster);
  b.box(14.462, 2.931, 8.56, 0.127, 0.096, 0.126, nickel);
  for (let i = 0; i < 3; i++) {
    const f = b.frame(14.628, 4.469 + i * 1.668, PI);
    const rise = i * 0.052;
    f.block(0, 0, 3.355, 0.912);
    f.contact(0, 0, 4.411, 1.764);
    f.box(0, 0.107 + rise / 2, 0, 3.316, 0.214 + rise, 0.885, 0x332b2b);
    for (const u of [-1.176, -0.392, 0.392, 1.176]) {
      f.pad(u, 0.342 + rise, 0.098, 0.622, 0.28, 0.728, 0x2b2426, leather);
      f.pad(
        u,
        0.802 + rise,
        -0.304,
        0.718,
        0.939,
        0.217,
        0x342e30,
        leather,
        -0.171,
      );
      f.pad(
        u,
        1.113 + rise,
        -0.236,
        0.497,
        0.222,
        0.183,
        0x382e30,
        leather,
        -0.171,
      );
      f.seat(u, 0.482 + rise, 0.082, 0.817);
    }
    for (const u of [-1.568, -0.784, 0, 0.784, 1.568])
      f.pad(u, 0.427 + rise, 0.064, 0.164, 0.528, 0.82, 0x241d1d, leather);
    for (const u of [-2.242, 2.242])
      b.downlight(14.628 + u, 4.469 + i * 1.668, low - 0.166);
  }
}

export function amenities() {
  const b = new Interior(35.38, 17.76, high);
  shell(b);
  court(b);
  gym(b);
  games(b);
  hearth(b);
  study(b);
  theatre(b);
  return b.room([0, 6.154], [0, 8.232]);
}
