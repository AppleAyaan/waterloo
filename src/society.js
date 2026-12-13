import { textures as t } from "./build";
import { drape } from "./paving";
import { floorWalls } from "./plan.js";
import {
  societyFrame as f,
  societyPoint as point,
  coffeeRegister,
  starbucks,
  societyWalls,
  cafePortal,
  vergeBeds,
} from "./society-floor.js";
import { societyFloor, societyGrade } from "./society-grade.js";
import { shopPanels, pen, word, relief, circle, tile } from "./shop-panel";

function entrance(b) {
  const sign = shopPanels(b, f, { [starbucks]: coffeeRegister }, societyFloor);
  sign(cafePortal, 3.166, 0.164, 2.978, 0.548, 0, 400, 75, (g) => {
    relief(g);
    word(g, "STARBUCKS", 200, 36, 54, 393, "#f5f1eb", "900 @ Arial");
  });
  sign(
    -9.891,
    3.064,
    0.136,
    0.727,
    0.727,
    0,
    160,
    160,
    (g) => {
      circle(g, 80, 80, 77, "#f1eee2");
      circle(g, 80, 80, 73, "#006345");
      word(g, "✶", 80, 50, 62, 141);
      word(g, "COFFEE", 80, 105, 27, 137);
    },
    128,
  );
  sign(-3.647, 2.633, -10.855, 3.327, 0.728, 0, 502, 110, (g) => {
    for (const [i, v] of ["ESPRESSO", "COLD BREW", "TEA"].entries()) {
      const x = 169 * i;
      tileAt(g, x, 0, 162, 110, "#303735");
      word(g, v, x + 81, 18, 15, 146);
      for (const [j, s] of [
        ["Caffè Latte", "Flat White", "Cappuccino", "Caffè Mocha"],
        [
          "Vanilla Sweet Cream",
          "Iced Coffee",
          "Nitro Cold Brew",
          "Iced Espresso",
        ],
        ["Matcha Latte", "Chai Tea Latte", "London Fog", "Earl Grey"],
      ][i].entries())
        word(g, s, x + 81, 41 + j * 16, 12, 132, "#eedfd3", "@ Arial");
    }
  });
  sign(
    -9.391,
    2.231,
    -7.146,
    2.219,
    2.017,
    Math.PI * 0.5,
    240,
    213,
    (g) => {
      // Botanical print beside the bench, from the coffee-bar photograph.
      tile(g, 240, 213, "#405033");
      pen(g, "#493219", "M-5 171Q101 61 241 22M-5 202Q140 88 244 91", 8);
      for (const [x, y, k] of [
        [54, 107, -0.44],
        [79, 41, 0.69],
        [128, 105, 1.38],
        [169, 57, 1.064],
        [158, 182, -1.247],
        [201, 132, -1.46],
        [69, 175, 0.341],
      ]) {
        g.beginPath();
        g.ellipse(x, y, 38, 15, k, 0, 2 * Math.PI);
        g.fillStyle = y > 112 ? "#949f57" : "#718148";
        g.fill();
      }
      for (const [x, y] of [
        [87, 87],
        [66, 104],
        [126, 59],
        [141, 82],
        [132, 32],
        [187, 71],
        [105, 112],
        [102, 59],
        [153, 109],
        [153, 54],
        [175, 105],
        [88, 133],
        [123, 96],
      ]) {
        const c = g.createRadialGradient(x - 4, y - 6, 0, x, y, 14);
        c.addColorStop(0, "#edaaa1");
        c.addColorStop(0.36, "#b52628");
        c.addColorStop(1, "#641119");
        circle(g, x, y, 14, c);
      }
    },
    256,
  );
  sign(
    -5.377,
    1.803,
    -10.873,
    1.74,
    0.497,
    0,
    300,
    90,
    (g) => {
      tile(g, 300, 90, "#0e6249");
      word(g, "ORDER HERE", 150, 45, 24, 241);
    },
    256,
  );
}
function tileAt(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
export function society(b) {
  societyWalls(b.walls);
  const wall = floorWalls(b.walls, f);
  const patch = (pts, h = 0.009, m = t.path) =>
    drape(
      b,
      pts.map((q) => point(...q)),
      h,
      m,
    );
  patch(
    [
      [-13.733, -4.144],
      [11.064, -4.144],
      [11.064, 3.781],
      [9.985, 3.781],
      [9.985, 0.18],
      [-10.302, 0.18],
      [-10.302, 7.35],
      [-13.764, 7.35],
    ],
    0.012,
    t.pavers,
  );
  // The dropped drive and the public walk share the same back edge.
  // Stop at the new curb, clear of Columbia's eastbound bicycle buffer.
  patch([
    [-13.889, -5.962],
    [17.612, -5.962],
    [17.612, -4.144],
    [-13.889, -4.144],
  ]);
  patch(
    [
      [11.064, -4.144],
      [17.612, -4.144],
      [17.915, 100.88],
      [13.54, 100.88],
      [13.117, 31.084],
      [12.474, 31.081],
      [12.474, 3.641],
      [11.064, 3.64],
    ],
    0.005,
    t.road,
  );
  patch([
    [-13.298, 6.574],
    [-9.239, 6.574],
    [-9.239, 125.783],
    [-13.28, 125.783],
  ]);
  patch(
    [
      [-2.245, 31.682],
      [13.121, 31.682],
      [15.242, 38.019],
      [15.395, 101.583],
      [3.492, 101.583],
      [3.487, 42.443],
      [-2.255, 42.443],
    ],
    0.003,
    t.road,
  );
  patch(
    [
      [3.231, 42.597],
      [6.481, 42.597],
      [6.481, 100.462],
      [3.231, 100.462],
    ],
    0.015,
    t.path,
  );
  const plan = (u, v, w, d, h, off, c, m) => {
    const [x, z] = f.point(u, v);
    b.box(x, societyGrade(x, z) + off, z, w, h, d, c, f.angle, 0, 0, m);
  };
  for (const [u, v, w, d] of vergeBeds) {
    plan(u, v, w, d, 0.697, 0.253, 0xd0c9be, t.stone);
    plan(u, v, w + 0.024, d + 0.024, 0.087, 0.632, 0xd5cdc1, t.stone);
    plan(u, v, w - 0.27, d - 0.263, 0.06, 0.684, 0x837a51, t.grass);
  }
  plan(-0.786, 3.52, 1.676, 0.427, 0.105, 0.469, 0xa76b41, t.wood);
  for (const u of [-1.418, -0.153])
    plan(u, 3.52, 0.071, 0.407, 0.502, 0.212, 0x1e2226, t.zinc);
  // Two planked fences beside the narrow walk and the garage entrance.
  for (const [u, n, s] of [
    [-13.22, 3.372, 128.627],
    [17.673, 24.632, 30.339],
  ]) {
    const count = Math.ceil((s - n) / 2.705),
      pitch = (s - n) / count;
    for (let i = 0; i < count; i++) {
      const d = n + (i + 0.5) * pitch;
      plan(u, -d, 0.101, pitch + 0.006, 1.582, 0.676, 0xa68a6f, t.wood);
      plan(u, -d, 0.123, pitch + 0.011, 0.089, 1.491, 0xb19579, t.wood);
      plan(u, -(n + i * pitch), 0.146, 0.144, 1.76, 0.703, 0x856b4f, t.wood);
    }
    wall.add([u, -n], [u, -s], 0.077);
  }
  // The three bicycle hoops stand clear of both vestibules.
  for (const u of [8.581, 9.176, 9.771]) {
    let prev;
    for (let i = 0; i <= 12; i++) {
      const theta = (i * Math.PI) / 12,
        v = 1.833 + 0.428 * Math.cos(theta);
      const [x, z] = f.point(u, v),
        p = [x, societyGrade(x, z) + 0.84 * Math.sin(theta), z];
      if (prev) b.tube(prev, p, 0.048, 0xb7bbb9);
      prev = p;
    }
  }
  wall.rect(9.176, 1.833, 1.257, 0.923, false);
  entrance(b);
}
