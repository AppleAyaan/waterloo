import { Build, textures as t } from "./build";
import {
  hingedLeaves,
  rail,
  pane,
  hinges,
  exitBar,
  pull,
} from "./door-joinery";

const black = 0x252426,
  zinc = 0xa1a09e,
  enamel = 0x393637;
// Dark metal frames, a long narrow glazed light at the latch and a
// separate rectangular light below the exit hardware.
export function engineeringRoomDoor(pivot, d) {
  const frame = new Build(Infinity),
    jamb = (d.width - d.clear) / 2;
  for (const sign of [-1, 1]) {
    rail(
      frame,
      sign * (d.width - jamb) * 0.5,
      1.061,
      0,
      jamb,
      2.122,
      0.219,
      black,
    );
    frame.box(
      sign * (d.clear - 0.013) * 0.5,
      1.057,
      -0.038,
      0.013,
      2.111,
      0.032,
      enamel,
    );
  }
  rail(frame, 0, 2.154, 0, d.width, 0.064, 0.219, black);
  frame.box(0, 0.005, 0, d.clear - 0.008, 0.01, 0.211, zinc, 0, 0, 0, t.zinc);
  frame.box(0, 2.367, 0.119, 0.563, 0.196, 0.043, black);
  frame.sign(0, 2.367, 0.142, 0.541, 0.177, 0, d.name, "#222024");
  frame.box(0, 2.36, -0.147, 0.352, 0.18, 0.094, black);
  frame.panel(
    0,
    2.36,
    -0.196,
    0.34,
    0.167,
    Math.PI,
    (g, w, h) => {
      g.fillStyle = "#0c6d52";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#e3f9ee";
      g.fillRect(12, 5, 34, 54);
      g.fillStyle = "#0c6d52";
      g.fillRect(13, 9, 29, 48);
      g.fillStyle = "#f2fffb";
      g.font = "bold 46px Arial";
      g.fillText("↑", 61, 47);
      g.fillRect(19, 23, 15, 12);
      g.fillRect(31, 28, 9, 5);
      g.fillRect(16, 32, 8, 8);
      g.fillRect(9, 37, 12, 5);
      g.fillRect(28, 34, 7, 9);
      g.fillRect(31, 42, 6, 10);
      g.beginPath();
      g.arc(32, 17, 5, 0, Math.PI * 2);
      g.fill();
    },
    128,
  );
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side, w) => {
    const b = new Build(Infinity);
    const latch = -side * (w - 0.079),
      half = -side * w * 0.5;
    const lite = 0.29,
      centre = -side * (w - 0.265);
    const leaf = (x, y, width, height) =>
      b.box(x, y, 0, width, height, 0.046, enamel, 0, 0, 0, t.painted);
    leaf(-side * (w - 0.41) * 0.5, 1.061, w - 0.41, 2.098);
    leaf(-side * (w - 0.06), 1.061, 0.12, 2.098);
    for (const [y, h] of [
      [0.111, 0.198],
      [0.994, 0.131],
      [2.019, 0.182],
    ])
      leaf(centre, y, lite, h);
    for (const [y, h] of [
      [0.57, 0.72],
      [1.493, 0.87],
    ]) {
      pane(b, centre, y, 0, lite, h, t.insideGlass);
      for (const k of [-1, 1]) {
        b.box(
          centre + k * (lite - 0.014) * 0.5,
          y,
          0,
          0.016,
          h + 0.004,
          0.053,
          black,
        );
        b.box(
          centre,
          y + k * (h - 0.016) * 0.5,
          0,
          lite - 0.032,
          0.013,
          0.053,
          black,
        );
      }
    }
    hinges(b, side, 1, 0.016, 2.103, zinc);
    exitBar(b, half, 0.992, w, side, -1);
    pull(b, latch, 1.062, 1, zinc, 0.32);
    for (const s of [-1, 1])
      b.box(
        half,
        0.104,
        0.0255 * s,
        w - 0.016,
        0.178,
        0.005,
        zinc,
        0,
        0,
        0,
        t.zinc,
      );
    b.box(-side * 0.166, 2.039, -0.061, 0.244, 0.071, 0.07, 0x494745);
    b.box(
      -side * 0.273,
      2.093,
      -0.092,
      0.293,
      0.024,
      0.031,
      zinc,
      0.072 * side,
    );
    return b.finish();
  });
}
