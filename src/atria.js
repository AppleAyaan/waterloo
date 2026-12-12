import * as T from "three";
import { textures as t, PI, rand } from "./build";
const frame = 0x343938,
  steel = 0x8d9697,
  ivory = 0xc9c7b9;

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
