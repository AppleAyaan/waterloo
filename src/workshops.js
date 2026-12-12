import { textures as t, PI } from "./build";
import { drape } from "./paving";
import { eastGrade } from "./east-grade";

export function workshops(b) {
  // The corner is recessed by four metres. Paving wraps to the side
  // stair. The grass starts beyond the little alcove at the southeast end.
  drape(
    b,
    [
      [292.891, -16.391],
      [297.114, -16.941],
      [301.953, -9.298],
      [307.97, 4.129],
      [310.302, 10.302],
      [305.093, 10.286],
      [303.782, 8.39],
      [299.263, 7.677],
      [299.218, -6.183],
      [294.846, -6.21],
      [294.819, -9.993],
      [292.882, -10.072],
    ],
    0.039,
    t.herring,
  );
  for (const [x, z] of [
    [300.472, 6.193],
    [302.311, 6.642],
  ]) {
    const y = eastGrade(x, z) + 0.048;
    b.pole(x, y, z, 0.556, 0.019, 0x4e4337);
    b.pole(x, y + 0.011, z, 0.476, 0.016, 0x705f4b);
    for (let k = -2; k < 3; k++)
      b.box(x + k * 0.069, y + 0.023, z, 0.031, 0.012, 0.271, 0x47392c);
  }
  b.sign(
    268.916,
    2.956,
    -10.183,
    1.092,
    0.304,
    PI,
    "G2N Lab",
    "#d3d5ce",
    "#2c5288",
  );
  b.panel(
    265.337,
    1.204,
    -10.706,
    0.473,
    0.31,
    PI,
    (g, w, h) => {
      g.fillStyle = "#edeae7";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#af292b";
      g.textAlign = "center";
      g.font = "bold 123px Arial";
      g.fillText("TAXI", w / 2, 0.464 * h);
      g.fillText("STAND", w / 2, 0.854 * h);
    },
    512,
  );
  b.box(257.963, 1.987, -10.725, 0.776, 1.882, 0.109, 0x231f1c, 0.146);
  b.panel(
    257.944,
    1.989,
    -10.798,
    0.741,
    1.841,
    PI + 0.146,
    (g, w, h) => {
      g.fillStyle = "#151419";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#deb138";
      g.fillRect(0, 0, w, h * 0.146);
      g.fillStyle = "#ad801c";
      for (let k = 0; k < 20; k++) {
        g.beginPath();
        g.moveTo(-100 + k * 38, 0);
        g.lineTo(k * 38, h * 0.146);
        g.lineTo(14 + k * 38, h * 0.146);
        g.lineTo(-86 + k * 38, 0);
        g.fill();
      }
      g.fillStyle = "#fbc644";
      g.font = "bold 180px Arial";
      g.fillText("E3", 42, 0.369 * h);
      g.fillStyle = "#eee";
      g.font = "bold 51px Arial";
      g.fillText("Engineering 3", 44, 0.467 * h, w * 0.91);
    },
    448,
  );
  b.sign(267.75, 8.677, 40.76, 0.398, 0.177, PI, "EXIT", "#f4f1de", "#a12626");
  b.sign(
    293.066,
    8.674,
    39.782,
    0.399,
    0.179,
    -PI / 2,
    "EXIT",
    "#f4f1de",
    "#a12626",
  );
  b.sign(
    257.889,
    8.694,
    16.414,
    0.395,
    0.18,
    PI / 2,
    "EXIT",
    "#f4f1de",
    "#a12626",
  );
}
