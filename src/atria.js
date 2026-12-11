import * as T from "three";
import { textures as t, PI, rand } from "./build";
const frame = 0x343938,
  steel = 0x8d9697,
  ivory = 0xc9c7b9,
  teal = 0x12516a,
  pink = 0x9f2149,
  gold = 0xe0a328;

// The spine is open between floors. Keep the cross corridor and study routes unobstructed.
export function library(b, d) {
  for (const s of [-1, 1]) {
    const x = s * 17.4;
    for (let z = -55; z < 58; z += 5) {
      b.box(x, 6.55, z, 0.43, 13.1, 0.44, ivory);
      b.box(x, 11.84, z, 0.29, 1.81, 0.31, teal);
      if (Math.abs(z) > 3) b.walls.add([x, z], [x, z], 0.22);
    }
    for (let y of [4.44, 8.53]) {
      b.box(s * 28.33, y, 0, 21.33, 0.31, d, ivory);
      b.box(x, y - 0.21, 0, 0.36, 0.4, d, teal);
      b.box(x, y - 0.16, 0, 0.41, 0.11, d, pink);
      b.box(x + s * 1.61, y + 0.75, 0, 0.25, 1.38, d, 0x175881);
      b.box(
        x + s * 1.61,
        y + 2.63,
        0,
        0.19,
        2.36,
        d,
        0x555d67,
        0,
        0,
        0,
        t.windows,
      );
      for (let z = -60; z <= 60; z += 1.5) {
        b.box(x + s * 1.48, y + 2.68, z, 0.1, 2.46, 0.061, frame);
        b.pole(x - 0.09 * s, y + 0.56, z, 0.039, 1.13, steel);
      }
      for (let off of [0.44, 0.98, 1.14])
        b.box(
          x - 0.12 * s,
          y + off,
          0,
          0.069,
          0.062,
          d,
          off < 0.5 ? steel : gold,
        );
    }
    for (let k of [-1, 1]) {
      const z = k * 5.13;
      for (let x of [-13.6, 13.6]) {
        for (let j of [-0.42, 0.42]) {
          const u = x + j;
          b.pole(u, 5.18, z, 0.77, 10.36, pink, 0, 0, 0, t.painted);
          for (let y = 1.17; y <= 10.35; y += 2.07)
            b.pole(u, y, z, 0.858, 0.11, 0x851636);
          b.walls.add([u, z], [u, z], 0.4);
          const arc = (a) => [
            u,
            10.36 + 1.29 * Math.sin(a),
            k * (6.42 - 1.29 * Math.cos(a)),
          ];
          for (let n = 0; n < 12; n++)
            b.tube(arc((n * PI) / 24), arc(((n + 1) * PI) / 24), 0.775, pink);
          b.tube(arc(PI / 2), [u, 11.65, k * 60], 0.77, pink);
        }
      }
      if (s < 0) continue;
      b.box(27, 2.14, z, 18, 4.28, 0.28, teal);
      b.box(
        27,
        1.6,
        z - 0.18 * k,
        17.87,
        2.86,
        0.15,
        0x584634,
        0,
        0,
        0,
        t.windows,
      );
      b.box(27, 0.43, z - 0.23 * k, 18, 0.86, 0.15, 0xb29971);
      b.walls.add([18, z], [36, z], 0.19);
      for (let u = 18; u < 36; u += 1.49)
        b.box(u, 1.62, z - 0.24 * k, 0.085, 3.18, 0.122, frame);
      for (let u = 19; u < 35; u += 2.38)
        b.box(u, 4.22, k * 2.84, 1.84, 0.068, 0.35, ivory, 0, 0, 0, t.lit);
    }
    b.box(12 * s, 12.87, 0, 7.3, 0.11, d, ivory, 0, 0, 0, t.daylight);
    for (let z = -60; z < 60; z += 2.55)
      b.box(0, 12.68, z, 35, 0.184, 0.14, ivory);
    for (const z of [-8, 8]) b.box(0, 12.1, z, 33, 0.085, 0.085, gold);
  }
  for (let z = -48; z < 54; z += 8) {
    for (let x of [-6, 6]) {
      b.pole(x, 10.9, z, 0.035, 3.8, frame);
      b.box(x, 8.97, z, 1.42, 0.36, 1.42, frame);
      for (let i of [-0.34, 0.34])
        for (let k of [-0.34, 0.34])
          b.box(x + i, 8.77, z + k, 0.58, 0.06, 0.58, ivory, 0, 0, 0, t.lit);
    }
  }
  for (let z of [-4.35, 4.35]) {
    b.box(10, 0.018, z, 50, 0.017, 0.14, 0x232224);
    for (let x of [6, 23, 32]) {
      b.box(x + 0.31, 0.34, z, 1.88, 0.68, 0.081, 0x464342);
      b.box(x + 0.31, 0.74, z, 2.11, 0.14, 0.22, steel);
    }
  }
  for (let x of [22, 33]) {
    b.box(x, 3.31, 0, 0.18, 0.68, 4.92, teal);
    for (let z of [-2, 2]) b.pole(x, 3.91, z, 0.033, 0.58, frame);
    b.sign(
      x + 0.1,
      3.31,
      0,
      4.8,
      0.56,
      PI / 2,
      "Library   ←       DC 1350   ↑       MC   →",
      "#184857",
    );
  }
  b.box(-25, 6.36, 0, 0.14, 12.7, 46, 0xbac1bf, 0, 0, 0, t.sidelight);
  for (let z = -23; z <= 23; z += 1.56)
    b.box(-24.8, 6.36, z, 0.26, 12.71, 0.086, teal);
  for (let y = 0; y < 13; y += 2.1) b.box(-24.8, y, 0, 0.33, 0.19, 46, teal);
  b.walls.add([-25, -23], [-25, 23]);
}

export function engineering(b, d) {
  // Continuous red steel stringers and half-landings. Stairs are architectural scenery.
  b.box(0, 21.83, 0, 10.46, 0.25, d, ivory, 0, 0, 0, t.daylight);
  b.box(0, 10.86, -23.6, 10.37, 21.71, 0.22, ivory, 0, 0, 0, t.daylight);
  for (let z = -23; z < 24; z += 2.93)
    b.box(0, 21.52, z, 10.81, 0.31, 0.19, steel);
  for (let x = -5; x < 6; x++) b.box(x, 10.86, -23.4, 0.062, 21.7, 0.21, steel);
  for (let i = 0; i < 5; i++) {
    const y = 4 * i;
    for (const s of [-1, 1]) {
      b.box(s * 8, y + 3.54, 0, 6, 1.21, d, 0x263840, 0, 0, 0, t.zinc);
      if (i === 0) continue;
      b.box(s * 5.3, y + 1.26, 0, 0.173, 2.94, d, 0x8e7660, 0, 0, 0, t.windows);
      for (let z = -23; z < 24; z += 2.45)
        b.box(s * 5.2, y + 1.41, z, 0.19, 3, 0.08, frame);
      b.box(s * 5.1, y + 2.66, 0, 0.19, 0.042, d, ivory, 0, 0, 0, t.lit);
    }
    b.box(0, y + 3.88, -12 + i * 3.45, 10.3, 0.23, 2.56, steel);
    b.box(
      0,
      y + 4.6,
      -10.72 + i * 3.45,
      10.3,
      1.16,
      0.097,
      0xadc6cb,
      0,
      0,
      0,
      t.atrium,
    );
    b.box(0, y + 5.16, -10.72 + i * 3.45, 10.3, 0.061, 0.091, frame);
    const x = i % 2 ? 1.25 : 3.51,
      dir = i % 2 ? 1 : -1;
    for (let j = 0; j < 23; j++)
      b.box(
        x,
        y + ((j + 0.5) * 4) / 23,
        3.54 + dir * ((j + 0.5) * 0.3 - 3.45),
        2.16,
        0.186,
        0.31,
        steel,
      );
    for (const s of [-1, 1]) {
      b.box(
        x + s * 1.09,
        y + 2.32,
        3.54,
        0.098,
        1.1,
        8.6,
        0xc52b25,
        0,
        -dir * 0.525,
        0,
        t.painted,
      );
      b.tube(
        [x + s * 1.09, y + 1, 3.54 - dir * 3.48],
        [x + s * 1.09, y + 5, 3.54 + dir * 3.48],
        0.065,
        frame,
      );
    }
    b.box(2.39, y + 3.9, 3.54 + dir * 4.5, 4.61, 0.24, 2.28, steel);
    b.box(2.39, y + 4.35, 3.54 + dir * 5.61, 4.65, 1.19, 0.14, 0xc52b25);
  }
  b.walls.rect(3.51, 3.54, 2.27, 7.5);
  for (let z = -20; z < 21; z += 4) {
    for (let s of [-1, 1])
      b.box(s * 7, 2.94, z, 2.88, 0.075, 0.16, ivory, 0, 0, 0, t.lit);
    b.box(-1.89, 0.01, z, 2.53, 0.015, 3.79, 0xa99f8a);
    b.box(1, 0.01, z, 3.08, 0.015, 3.79, 0xc2baa9);
  }
}

export function shawarma(b) {
  b.box(0, 1.68, -5.16, 8, 3.32, 0.22, 0x322c29);
  b.box(0, 2.97, -2, 8.03, 0.82, 1.8, 0xa71d1a);
  b.box(0, 2.52, -1.22, 7.84, 0.048, 0.15, ivory, 0, 0, 0, t.lit);
  b.sign(
    0,
    2.98,
    -1.075,
    4.94,
    0.47,
    0,
    "L A Z E E Z    S H A W A R M A",
    "#a61c16",
  );
  for (let i = -1; i <= 1; i++) {
    const x = i * 2.38;
    b.panel(x, 2.25, -3.68, 2.31, 0.78, 0, (g, W, H) => {
      g.fillStyle = "#181617";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#e73925";
      g.fillRect(0, 0, W, 9);
      g.fillStyle = "#fff1da";
      g.font = "bold 39px Arial";
      g.fillText(["ON THE ROCKS", "ON THE STICKS", "WRAPS"][i + 1], 26, 62);
      g.font = "25px Arial";
      g.fillText("Chicken      •      Beef      •      Falafel", 26, 111);
      g.fillStyle = "#f5b94d";
      g.fillText("Garlic sauce   /   hot sauce", 26, 146);
    });
    b.box(x, 2.25, -3.72, 2.355, 0.809, 0.06, frame);
    b.pole(x, 3.02, -3.74, 0.032, 0.78, frame);
  }
  const spit = new T.CylinderGeometry(0.19, 0.117, 0.65, 20);
  for (let x of [-2.77, -2.13]) {
    b.box(x, 1.28, -4.3, 0.61, 1.37, 0.43, steel, 0, 0, 0, t.zinc);
    b.box(x, 1.31, -4.07, 0.46, 0.79, 0.049, 0xcc4312);
    b.pole(x, 1.27, -3.85, 0.023, 1.07, steel);
    b.shape(spit, x, 1.3, -3.85, 1, 1, 1, 0x98472a);
    for (let j = 0; j < 15; j++)
      b.pole(
        x,
        1 + j * 0.041,
        -3.85,
        0.25 + j * 0.01,
        0.032,
        rand() > 0.54 ? 0x834226 : 0xad673d,
      );
  }
  for (let s of [-1, 1]) {
    b.wall([s * 3.93, -5], [s * 3.93, 8.61], 0, 3.4, t.brick);
    for (let z of [1, 3.5, 6]) {
      b.pole(s * 2.36, 2.97, z, 0.029, 0.94, frame);
      b.pole(s * 2.36, 2.46, z, 0.41, 0.28, frame);
      b.pole(s * 2.36, 2.31, z, 0.36, 0.033, ivory, 0, 0, 0, t.lit);
      b.sign(
        3.88 * s,
        1.79,
        z,
        1.56,
        1.1,
        (-s * PI) / 2,
        ["FALAFEL", "SHAWARMA", "ON THE ROCKS"][Math.floor(z / 2.5)],
        "#952122",
      );
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = -2.94 + i * 0.51;
    b.box(x, 1.156, -2, 0.49, 0.039, 0.684, steel, 0, 0, 0, t.zinc);
    for (let k of [-1, 1])
      b.box(
        x,
        1.184,
        -2 + k * 0.156,
        0.434,
        0.034,
        0.269,
        [0x8fa758, 0xd14b31, 0xbd7c3c, 0x724531, 0xb2bb78, 0xe5ce88][
          (i + (k + 1)) % 6
        ],
      );
  }
  for (let x of [-3.24, -0.61, 1.95]) b.pole(x, 1.4, -1.54, 0.044, 0.53, steel);
  b.box(-0.64, 1.44, -1.55, 5.25, 0.485, 0.014, ivory, 0, 0, 0, t.atrium);
  b.box(-0.64, 1.67, -1.79, 5.29, 0.047, 0.54, steel, 0, 0, 0, t.zinc);
  b.box(2.7, 1.42, -1.82, 0.54, 0.34, 0.07, frame, 0, 0.23);
  b.pole(2.7, 1.22, -1.84, 0.071, 0.25, frame);
  for (let j = 0; j < 55; j++)
    b.box(-3.24 + j * 0.12, 0.54, -1.436, 0.104, 1.06, 0.047, 0x9c6139);
  b.box(0, 0.1, -1.39, 6.62, 0.2, 0.11, frame);
}
