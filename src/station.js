import { eastGrade } from "./east-grade.js";
import * as T from "three";
import { canvas, PI, textures as t } from "./build";
import { point, sin, cos } from "./island.js";
const metal = 0x737d82;
export function station(b, world) {
  const angle = -Math.atan2(cos, sin);
  // The anchor wall is visible from both sides. Each wayfinding blade
  // identifies the direction of the adjacent running line.
  for (const side of [-1, 1]) {
    const at = (u, y, r, w, h, draw) => {
      const [x, z] = point(u, r * side);
      b.panel(x, y, z, w, h, angle + (side > 0 ? PI : 0), draw, 768);
    };
    at(32.57, 1.79, 0.104, 1.61, 1.93, (g, w, h) => {
      g.fillStyle = "#e8e9e4";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#0671a2";
      g.fillRect(0, 0, w, 76);
      g.fillStyle = "white";
      g.font = "bold 44px Arial";
      g.fillText("ION   /   Route 301", 32, 55);
      g.fillStyle = "#132938";
      g.font = "bold 32px Arial";
      // An original line diagram. The filmed stop has a full network map.
      for (const [i, name] of [
        "Conestoga",
        "Northfield",
        "Research and Technology",
        "University of Waterloo",
        "Laurier – Waterloo Park",
        side < 0 ? "Willis Way" : "Waterloo Public Square",
        "Allen",
        "Grand River Hospital",
        "Central Station",
        "Fairway",
      ].entries()) {
        const y = 134 + i * 70;
        g.fillStyle = "#0671a2";
        if (i < 9) g.fillRect(64, y, 12, 70);
        g.fillStyle = i === 3 ? "#e09f1f" : "#15374b";
        g.beginPath();
        g.arc(70, y, 15, 0, 2 * PI);
        g.fill();
        g.fillText(name, 116, y + 11);
      }
      g.fillStyle = "#15374b";
      g.font = "26px Arial";
      g.fillText("Selected stops", 116, h - 33);
    });
    const [infoX, infoZ] = point(32.57, 0.108 * side);
    b.sign(
      infoX,
      3.06,
      infoZ,
      2.54,
      0.283,
      angle + (side > 0 ? PI : 0),
      "ⓘ   Information",
    );
    at(15.36, 5.12, 0.27, 4.92, 1.09, (g, w, h) => {
      g.textAlign = "center";
      g.shadowBlur = 4;
      g.shadowColor = "#101417";
      g.shadowOffsetY = 5;
      g.fillStyle = "#fcfcfa";
      g.font = "bold 67px Arial";
      g.fillText("University of", w / 2, 65, w * 0.58);
      g.fillText("Waterloo", w / 2, 132, w * 0.57);
      g.font = "bold italic 65px Arial";
      g.strokeStyle = "#bdd8f4";
      g.lineWidth = 4;
      for (const [name, x] of [
        ["ion", w * 0.092],
        ["GRT", w * 0.91],
      ]) {
        g.strokeText(name, x, 69, 123);
        g.fillStyle = "#0064a8";
        g.fillText(name, x, 69, 123);
      }
    });
    for (const [u, y, r] of [
      [11.38, 3.58, 0.14],
      [29.99, 3.01, 0.197],
      [39.9, 3.01, 0.197],
    ]) {
      const [x, z] = point(u, r * side);
      b.sign(
        x,
        y,
        z,
        2.79,
        0.373,
        angle + (side > 0 ? PI : 0),
        side < 0 ? "To Fairway   ›››" : "To Conestoga   ›››",
        "#161b20",
        u > 15 ? "#ffb24c" : "#f4f4f6",
      );
    }
  }
  for (const [from, to, r] of [
    [8, 8.3, 0.13],
    [9.82, 9.82, 0.14],
    [12.8, 17.96, 0.31],
    [18, 18.2, 0.13],
    [22, 25.91, 0.51],
    [30, 30.1, 0.14],
    [30.7, 33.54, 0.34],
    [33.57, 37.84, 0.51],
    [38, 38.12, 0.14],
    [42, 42.1, 0.12],
    [45.34, 45.67, 0.13],
    [48.02, 50.58, 0.38],
    [56.1, 56.7, 0.3],
    [57.49, 58.09, 0.3],
    [60.17, 62.74, 0.38],
  ]) {
    b.walls.add(point(from), point(to), r, from < 43);
  }
  for (const r of [-1.53, 1.53]) {
    for (const [a, c] of [
      [1.26, 6.16],
      [73.88, 77.5],
    ])
      b.walls.add(point(a, r), point(c, r), 0.04, false);
  }
  // Outside poles clear the entire island. Cantilevers reach both wires.
  for (const u of [2, 36, 71]) {
    for (const sign of [-1, 1]) {
      const [x, z] = point(u, sign * 6.19),
        [a, c] = point(u, sign * 3.81);
      b.pole(x, 3.61, z, 0.224, 7.22, metal);
      b.pole(x, 0.23, z, 0.52, 0.46, 0xa4a096);
      b.line([x, z], point(u, sign * 3.33), 6.57, 0.086, 0.1, metal);
      b.tube([x, 7.1, z], [a, 6.58, c], 0.05, metal);
      b.pole(a, 6.14, c, 0.041, 0.85, metal);
    }
  }
  // Concrete crossings over the active track at the two ramp approaches.
  b.line([302.57, -173.5], [315.1, -173.99], 0.124, 3.55, 0.05, 0xbbb3a5);
  b.line([313.8, -78.07], [322.9, -79.55], 0.123, 2.68, 0.05, 0xbbb3a5);
  for (let i = 0; i < 6; i++) {
    const x = 310.88 + i * 0.81;
    for (const z of [-81.17, -81.96]) b.pole(x, 0.44, z, 0.054, 0.88, metal);
    b.tube([x, 0.88, -81.17], [x, 0.88, -81.96], 0.054, metal);
    b.walls.add([x, -81.17], [x, -81.96], 0.036, false);
  }
  approach(b, world);
  terminal(b);
}
function terminal(b) {
  const a = 0.0236;
  b.floor(
    [
      [329.09, -195.05],
      [411.79, -196.85],
      [411.96, -190.03],
      [329.27, -188.22],
    ],
    0.045,
    t.path,
  );
  b.floor(
    [
      [350.47, -173.63],
      [412.98, -175.16],
      [413.18, -167.99],
      [350.67, -166.45],
    ],
    0.045,
    t.path,
  );
  b.floor(
    [
      [319.58, -187.96],
      [421, -190.41],
      [421, -175.11],
      [334, -173.24],
    ],
    0.019,
    t.road,
  );
  for (const [x, z] of [
    [304.04, -180.01],
    [311.27, -180.19],
  ]) {
    b.box(x, 0.138, z, 2.78, 0.017, 11.08, 0x9e5146, 0.148);
  }
  // Two northern roof runs separated by a skylight gap, one on the south.
  for (const [x, z, w, n, side] of [
    [329.42, -190.97, 40.27, 5, 1],
    [371.39, -191.98, 40.25, 5, 1],
    [351, -170.52, 61.16, 8, -1],
  ]) {
    const p = (u, r) => [
      x + u * Math.cos(a) + r * Math.sin(a),
      z - u * Math.sin(a) + r * Math.cos(a),
    ];
    const part = (u, y, r, W, H, D, col, m) => {
      const [dx, dz] = p(u, r);
      b.box(dx, y, dz, W, H, D, col, a, 0, 0, m);
    };
    part(w / 2, 3.96, 0, w, 0.29, 4.84, 0xcbced0, t.zinc);
    part(w / 2, 3.78, 0, w - 0.08, 0.096, 4.79, 0xe5a72e);
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * w) / n;
      part(u, 1.89, 0, 0.48, 3.78, 1.26, 0xd1d0cf, t.zinc);
      part(u, 3.68, 0, 0.36, 0.14, 4.72, 0xc9cbcb);
      part(u, 3.68, side * 1.61, 5.79, 0.046, 0.124, 0xfdf5ec, t.lit);
      b.walls.add(p(u, -0.61), p(u, 0.61), 0.23);
      if (j % 3 !== 1) continue;
      b.wall(
        p(u - 3, -side * 0.82),
        p(u + 3, -side * 0.82),
        0.12,
        2.71,
        t.atrium,
      );
      part(u, 3.27, -side * 0.82, 6.18, 0.89, 0.33, 0xadb2b5);
      for (const d of [-2.94, 2.94])
        part(u + d, 1.53, -side * 0.82, 0.16, 2.92, 1.16, 0xb2b6b7);
      b.walls.add(p(u - 3, -side * 0.82), p(u + 3, -side * 0.82), 0.27);
      const [dx, dz] = p(u, side * 0.91);
      b.sign(
        dx,
        3.24,
        dz,
        2.28,
        0.48,
        a + (side < 0 ? PI : 0),
        side === 1 ? "Platform  3" : "Platform  4",
      );
    }
  }
}

function approach(b, world) {
  const grid = canvas(64, 64, (g) => {
    g.strokeStyle = "#2e3234";
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(64, 64);
    g.moveTo(64, 0);
    g.lineTo(0, 64);
    g.stroke();
  });
  grid.wrapS = grid.wrapT = T.RepeatWrapping;
  grid.repeat.set(12, 9);
  const mesh = new T.MeshBasicMaterial({
    map: grid,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  // Mesh fence between the track and the stormwater pond, with the path
  // through the west fence at the southern end of the platform.
  for (const [start, end, lateral] of [
    [-12, 91, 6.53],
    [-11, 77, -6.72],
    [82, 99, -6.72],
  ]) {
    const a = point(start, lateral),
      c = point(end, lateral);
    b.line(a, c, 0.107, 0.214, 0.306, 0xa0a6a8);
    b.wall(a, c, 0.22, 1.37, mesh);
    b.line(a, c, 1.61, 0.036, 0.046, 0x212728);
    for (let u = start; u <= end; u += 3.06) {
      const [x, z] = point(u, lateral);
      b.pole(x, 0.83, z, 0.061, 1.66, 0x242628);
    }
    b.walls.add(a, c, 0.09, false);
  }
  // The fences turn on different radii to clear Laurel Trail and the bank.
  // Leave breaks for the Ring Road steps and the lower E5 approach.
  const fence = (line) => {
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        c = line[j],
        y = eastGrade(...a),
        h = eastGrade(...c);
      const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const at = (f, r) => [
        a[0] + (c[0] - a[0]) * f,
        y + (h - y) * f + r,
        a[1] + (c[1] - a[1]) * f,
      ];
      world.face(
        [at(0, 0.083), at(1, 0.083), at(1, 1.317), at(0, 1.317)],
        mesh,
        [
          [0, 0],
          [length, 0],
          [length, 1.234],
          [0, 1.234],
        ],
      );
      for (const r of [0.076, 1.331])
        world.tube(at(0, r), at(1, r), 0.042, 0x2b2d2e);
      const n = Math.round(length / 2.83);
      for (let k = j === 1 ? 0 : 1; k <= n; k++) {
        const [x, y, z] = at(k / n, 0.587);
        world.pole(x, y, z, 0.067, 1.626, 0x222527);
        world.pole(x, y + 0.811, z, 0.076, 0.033, 0x494c49);
      }
      world.walls
        .between(Math.min(y, h) - 0.486, Math.max(y, h) + 1.39)
        .add(a, c, 0.062, false);
    }
  };
  fence([
    point(91, 6.53),
    [332.727, -57.718],
    [335.33, -42.63],
    [336.62, -35.776],
  ]);
  fence([point(99, -6.72), [320.959, -49.6], [323.947, -35.541]]);
  fence([
    [337.819, -27.932],
    [339.14, -20.538],
    [342.996, -1.753],
    [346.342, 10.627],
    [350.794, 25.092],
    [353.17, 32.295],
  ]);
  fence([
    [325.102, -27.731],
    [327.053, -16.829],
    [330.351, -0.657],
    [335.55, 17.832],
    [340.984, 34.047],
  ]);
  fence([
    [343.02, 40.587],
    [347.115, 52.693],
    [351.349, 63.628],
    [356.743, 76.747],
  ]);
  fence([
    [355.258, 38.627],
    [359.735, 51.792],
    [364.241, 63.399],
    [368.787, 74.762],
  ]);
  // Low, ribbed utility enclosure along Laurel Trail.
  const a = 0.154;
  b.box(304.03, 1.42, -119.3, 3.04, 2.83, 8, 0xbebfb4, a);
  for (const s of [-1, 1]) {
    b.box(
      304.03 + s * 0.77,
      2.91,
      -119.3 - s * 0.119,
      1.64,
      0.092,
      8.27,
      0xcdd1c9,
      a,
      0,
      -s * 0.18,
    );
    b.box(
      304.03 + s * 0.636,
      1.31,
      -119.3 + s * 4.011,
      1.83,
      2.55,
      0.16,
      0x898e88,
      a,
    );
  }
  for (let i = 0; i < 34; i++) {
    const v = i * 0.233 - 3.86;
    b.box(
      305.56 + v * 0.153,
      1.45,
      -119.53 + v * 0.988,
      0.04,
      2.72,
      0.031,
      metal,
      a,
    );
  }
  // Split pavement before the northern crossing and the ramp landing.
  b.floor(
    [
      [306.21, -173.61],
      [311.62, -173.92],
      [312.68, -159.1],
      [308.93, -158.63],
    ],
    0.032,
    t.path,
  );
  b.floor(
    [
      [316.19, -80.05],
      [324.2, -81.5],
      [324.91, -78.52],
      [316.64, -77.08],
    ],
    0.036,
    t.path,
  );
}
