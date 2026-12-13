import { canvas, PI, textures as t } from "./build.js";
import { northGrade } from "./north-grade.js";
import {
  frame,
  post,
  northStop,
  board,
  badge,
  ringLamp,
} from "./north-fixtures.js";

// The old crossing is offset west of the R walk. Its west end shortens
// at the shoulder return. One strip carries all six weathered colours.
function crossing(b, p) {
  const m = p.white.clone();
  m.map = canvas(64, 8, (g, w, h) => {
    const colours = [
      "#ad7473",
      "#c79270",
      "#c8b675",
      "#829e7b",
      "#738f98",
      "#867887",
    ];
    g.fillStyle = "#e5e1d3";
    g.fillRect(0, 0, w, h);
    colours.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(5 + i * 9, 0, 9, h);
    });
  });
  const row = (z, l = z, r = z) => [
    [-11.923 + 0.0151 * (l + 379.215), l],
    [-10.302 + 0.0089 * (r + 379.215), r],
  ];
  const rows = [
    row(-379.215),
    row(-375.6),
    row(-371.84),
    row(-370.01),
    row(0, -368.759, -367.357),
  ];
  for (let i = 1; i < rows.length; i++) {
    const strip = [...rows[i - 1], ...rows[i].slice().reverse()];
    b.face(
      strip.map(([x, z]) => [x, (northGrade(x, z) ?? 0) + 0.026, z]),
      m,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      [0, 2, 1, 0, 3, 2],
    );
  }
}

function direction(g, w, h) {
  g.fillStyle = "#151819";
  g.fillRect(0, 0, w, h);
  for (const [j, side, lot] of [
    [0, "West", "M"],
    [1, "East", "N"],
  ]) {
    const y = h * (0.186 + j * 0.46);
    g.fillStyle = "#eeb64e";
    g.beginPath();
    g.moveTo(w * (j ? 0.127 : 0.078), y - h * 0.075);
    g.lineTo(w * (j ? 0.067 : 0.138), y);
    g.lineTo(w * (j ? 0.127 : 0.078), y + h * 0.075);
    g.fill();
    g.fillStyle = "#f2f1e8";
    g.font = "bold " + w * 0.057 + "px Arial";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText("Ring Rd. - " + side, w * 0.198, y);
    g.fillText("Visitor Parking", w * 0.198, y + h * 0.186);
    badge(g, w * 0.664, y + h * 0.184, w * 0.041);
    g.textAlign = "left";
    g.fillText(lot, w * 0.719, y + h * 0.188);
  }
}
function keepRight(b, x, z, a) {
  const at = frame(x, z, a),
    y = northGrade(x, z);
  b.box(x, y + 0.97, z, 0.041, 1.94, 0.051, 0x949592, a);
  const [f, g] = at(0, 0.031);
  b.box(f, y + 1.654, g, 0.451, 0.697, 0.016, 0x878c89, a);
  const [u, v] = at(0, 0.047);
  b.panel(
    u,
    y + 1.654,
    v,
    0.447,
    0.693,
    a,
    (g, w, h) => {
      g.fillStyle = "#efede5";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#14181b";
      g.scale(w, h);
      g.fillRect(0.11, 0.11, 0.24, 0.232);
      g.beginPath();
      g.moveTo(0.11, 0.34);
      g.lineTo(0.35, 0.34);
      g.lineTo(0.11, 0.569);
      g.fill();
      g.beginPath();
      g.moveTo(0.29, 0.919);
      g.bezierCurveTo(0.291, 0.68, 0.688, 0.615, 0.692, 0.267);
      g.lineWidth = 0.109;
      g.strokeStyle = "#14181b";
      g.stroke();
      g.beginPath();
      g.moveTo(0.49, 0.29);
      g.lineTo(0.705, 0.076);
      g.lineTo(0.842, 0.304);
      g.fill();
    },
    80,
  );
  post(b, x, z, 0.035, 2.022);
}
function forecourt(b) {
  board(b, 9.31, -362.055, PI + 0.026, 2.267, 1.042, direction);
  for (const [x, z] of [
    [-4.421, -366.384],
    [5.119, -366.309],
    [14.064, -366.215],
  ]) {
    b.box(x, 0.327, z, 1.282, 0.609, 0.848, t.pebbled, -0.006);
    b.box(x, 0.638, z, 1.174, 0.026, 0.74, t.humus, -0.006);
    b.walls.rect(x, z, 1.276, 0.842, false);
  }
  // Concrete bench feet carry a timber seat and two pitched back rails.
  for (const [x, z] of [
    [-3.907, -362.908],
    [4.397, -363.162],
    [15.206, -363.471],
  ]) {
    for (const s of [-0.628, 0.628]) {
      b.box(x + s, 0.213, z, 0.132, 0.426, 0.401, t.stone);
      b.box(x + s, 0.581, z + 0.201, 0.068, 0.611, 0.053, 0x434946, 0, 0.127);
    }
    b.box(x, 0.458, z, 1.924, 0.072, 0.432, 0x8e8166);
    b.box(x, 0.706, z + 0.19, 1.922, 0.11, 0.037, 0x8e8166, 0, 0.127);
    b.box(x, 0.842, z + 0.207, 1.922, 0.11, 0.037, 0x9b8e72, 0, 0.127);
    b.walls.rect(x, z, 1.924, 0.443, false);
  }
}
function avenues(data) {
  for (const tree of data.trees) {
    const [x, z] = tree;
    if (x === 17.22 && z === -396.19)
      tree.splice(0, 5, 14.69, -394.93, 0, 0.688, 2.81);
    if (x === 12.57 && z === -422.59)
      tree.splice(0, 5, -3.065, -398.731, 0, 0.37, 1.13);
    if (x === 16.16 && z === -424.73)
      tree.splice(0, 5, -3.18, -417.21, 0, 0.407, 2.41);
    if (x === 14.13 && z === -434.24)
      tree.splice(0, 5, 33.91, -393.6, 0, 0.359, 5.81);
    if (x === 39.51 && z === -353.99)
      tree.splice(0, 5, 42.454, -354.02, 0, 0.445, 3.41);
  }
  data.trees.push(
    [-4.21, -361.454, 1, 0.307, 3.197],
    [6.706, -361.707, 1, 0.332, 1.048],
    [10.397, -361.837, 1, 0.29, 5.052],
    [15.61, -361.996, 1, 0.357, 0.449],
  );
}
export function gatewayDetails(b, data, p) {
  crossing(b, p);
  northStop(b, -14.22, -369.785, -PI / 2);
  northStop(b, 42.704, -379.963, PI / 2);
  northStop(b, 0.28, -386.19, PI);
  northStop(b, 12.22, -386.765, PI);
  keepRight(b, 14.693, -383.207, 0.512);
  ringLamp(b, -6.071, -380.793, -1.54);
  ringLamp(b, 32.157, -385.09, -1.487);
  ringLamp(b, 54.181, -383.428, -1.55);
  forecourt(b);
  avenues(data);
}
