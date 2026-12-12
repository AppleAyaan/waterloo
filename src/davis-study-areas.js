import * as T from "three";
import { PI, textures as t } from "./build";
import { basement } from "./davis-basement-floor.js";
import { pane, vinyl } from "./door-joinery";

const ash = 0xd9c5aa,
  steel = 0x55595a,
  edging = 0x977252,
  charcoal = 0x23292c;

// One moulded plywood section. The seat rolls down at its front edge
// and turns into the slightly splayed back. Its silhouette is shared
// across the group-study tables instead of having a box per cushion.
function seat() {
  const section = [
    [0.438, -0.226, 0.196],
    [0.456, -0.201, 0.219],
    [0.462, -0.15, 0.227],
    [0.451, 0.08, 0.22],
    [0.466, 0.144, 0.213],
    [0.497, 0.179, 0.209],
    [0.634, 0.182, 0.201],
    [0.778, 0.206, 0.213],
    [0.809, 0.209, 0.211],
    [0.83, 0.21, 0.188],
  ];
  const points = [],
    index = [];
  for (const [i, [y, z, w]] of section.entries()) {
    for (const u of [-1, 0, 1])
      points.push(
        w * u,
        y + (i < 5 ? 0.014 * u * u : 0),
        z - (i > 5 ? 0.033 * u * u : 0),
      );
    if (i)
      for (let k = 0; k < 2; k++) {
        const j = (i - 1) * 3 + k;
        index.push(j, j + 3, j + 1, j + 1, j + 3, j + 4);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const chairForm = seat();
const shell = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  roughness: 0.67,
});
// Three-sided steel tubing across each frame. All of the cut ends
// meet either the floor or the plywood underside.
function chairFrame() {
  const points = [],
    index = [];
  for (const x of [-0.162, 0.162]) {
    for (const s of [-1, 1]) {
      const start = points.length / 3;
      for (const y of [0.005, 0.439]) {
        const z = (y < 0.01 ? 0.191 : 0.148) * s;
        for (const [u, v] of [
          [-0.014, -0.008],
          [0.014, -0.008],
          [0, 0.013],
        ])
          points.push(x + u, y, z + v);
      }
      for (let i = 0; i < 3; i++) {
        const a = start + i,
          b = start + ((i + 1) % 3);
        index.push(a, a + 3, b, b, a + 3, b + 3);
      }
    }
    const j = points.length / 3;
    points.push(
      x - 0.012,
      0.432,
      -0.169,
      x + 0.012,
      0.432,
      -0.169,
      x + 0.012,
      0.432,
      0.17,
      x - 0.012,
      0.432,
      0.17,
    );
    index.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const frame = chairFrame();
export function libraryChair(b, x, z, angle, colour = 0x424649) {
  b.shape(chairForm, x, 0, z, 1, 1, 1, colour, angle, 0, 0, shell);
  b.shape(frame, x, 0, z, 1, 1, 1, charcoal, angle, 0, 0, shell);
}
// Long banks are separate tables with a shared, continuous passage
// down the centre. The short tables face the perimeter shelves.
function groupTables(b, actions) {
  function bank(x, z, n, span, angle = 0, c = ash) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    const width = span / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n * 0.5) * width;
      const px = x + u * sin,
        pz = z + u * cos;
      b.box(px, 0.73, pz, 1.065, 0.054, width - 0.014, edging, angle);
      b.box(px, 0.755, pz, 1.071, 0.021, width - 0.009, c, angle);
      for (const k of [-1, 1]) {
        const end = k * (width * 0.5 - 0.213);
        b.box(
          px + end * sin,
          0.355,
          pz + end * cos,
          0.656,
          0.693,
          0.046,
          0xb0aaa1,
          angle,
        );
        b.box(
          px + end * sin,
          0.041,
          pz + end * cos,
          0.939,
          0.059,
          0.063,
          steel,
          angle,
        );
      }
      const places = n === 2 ? 2 : Math.round(width / 0.943);
      for (let j = 0; j < places; j++) {
        const station = ((j + 0.5 - places * 0.5) * width) / places;
        for (const side of [-1, 1]) {
          const out = side * (j === 0 ? 0.706 : 0.663);
          libraryChair(
            b,
            px + station * sin + out * cos,
            pz + station * cos - out * sin,
            angle + side * (PI / 2 + (i % 2 ? 0.027 : -0.024)),
          );
        }
      }
    }
    b.walls.rect(x, z, angle ? span : 1.724, angle ? 1.724 : span, false);
    b.contact(x, z, 2.359, span * 1.167, 0.005, angle);
    actions.push({ building: "DC", name: "Study at DC", x, y: basement, z });
  }
  for (const x of [
    204.67, 208.138, 211.681, 215.164, 218.659, 221.412, 226.512, 229.163,
    232.571, 235.813,
  ])
    bank(x, -78.924, 1, 1.915);
  for (const x of [214.043, 221.331]) bank(x, -100.229, 5, 10.367);
  for (const x of [204.116, 211.311, 218.592, 225.94, 228.53])
    bank(x, -112.117, 4, 8.251);
  bank(198.452, -114.205, 2, 3.787, PI / 2, 0xe9decc);
  // Wall-mounted writing board in room O.
  b.box(198.526, 1.412, -116.037, 3.431, 1.211, 0.082, 0x777974);
  b.box(198.526, 1.412, -115.989, 3.362, 1.138, 0.029, 0xe4e2d7);
  b.box(198.526, 0.834, -115.938, 3.313, 0.026, 0.113, 0xb3b1ac);
}

function printer(b) {
  // Shelf-style output tray, angled control and a separate reader to
  // the right. The campus W Print training clip shows all three.
  const x = 231.103,
    z = -107.859;
  const panel = (u, y, v, w, h, d, c, tilt = 0, m) =>
    b.box(x + v, y, z - u, w, h, d, c, PI / 2, tilt, 0, m);
  panel(0, 0.092, 0, 0.705, 0.163, 0.652, charcoal);
  panel(0, 0.394, 0, 0.751, 0.54, 0.702, 0xe1e1da);
  panel(0, 0.451, 0.344, 0.711, 0.498, 0.044, 0x343736);
  for (const h of [0.298, 0.449, 0.594]) {
    panel(0, h, 0.372, 0.668, 0.138, 0.027, 0x494e4d);
    panel(0, h + 0.033, 0.389, 0.381, 0.023, 0.012, 0x202526);
  }
  panel(0, 0.714, 0.142, 0.807, 0.083, 0.565, 0x373837);
  panel(0, 0.723, 0.42, 0.716, 0.048, 0.214, 0x282928);
  panel(0, 0.768, 0.394, 0.338, 0.009, 0.26, 0xd6d2c7);
  for (const s of [-1, 1]) {
    panel(s * 0.329, 0.853, -0.09, 0.085, 0.312, 0.526, 0xa7a9a5);
    panel(s * 0.329, 0.902, 0.203, 0.085, 0.154, 0.16, 0x343638);
  }
  panel(0, 0.912, -0.163, 0.696, 0.136, 0.277, 0x252729);
  panel(0, 1.012, -0.019, 0.791, 0.148, 0.711, 0xe6e3da);
  panel(0, 1.113, -0.037, 0.767, 0.074, 0.659, 0x373938);
  panel(-0.072, 1.157, -0.174, 0.497, 0.044, 0.364, 0x90928d, -0.138);
  panel(-0.241, 1.203, -0.148, 0.12, 0.107, 0.343, 0xd9d9d3);
  for (const side of [-1, 1])
    panel(0.012 + side * 0.101, 1.175, -0.16, 0.028, 0.057, 0.254, charcoal);
  panel(0.061, 0.962, 0.365, 0.324, 0.169, 0.063, 0x28292b, -0.62);
  panel(0.061, 0.984, 0.39, 0.273, 0.124, 0.023, 0x95b6ca, -0.62, t.sidelight);
  panel(0.277, 0.973, 0.369, 0.079, 0.133, 0.048, 0x222326, -0.62);
  panel(0.166, 1.069, 0.383, 0.018, 0.01, 0.016, 0x4860e9);
  b.walls.rect(x + 0.08, z, 0.943, 0.793, false);
  b.contact(x, z, 1.591, 1.463, 0.008);
  // Return work surface and wall sign, viewed on the way out to the
  // journal ranges. The room behind this enclosure stays closed.
  b.box(230.925, 0.828, -106.693, 0.754, 0.054, 1.228, ash);
  b.box(230.627, 0.491, -106.693, 0.162, 0.667, 1.147, steel);
  b.walls.rect(230.933, -106.693, 0.751, 1.223, false);
  b.box(230.533, 0.892, -107.157, 0.083, 1.783, 2.399, 0xd2d0ca);
  b.box(230.595, 1.468, -107.851, 0.051, 0.425, 0.733, 0x181b1c);
  b.panel(
    230.627,
    1.468,
    -107.851,
    0.731,
    0.418,
    PI / 2,
    (g, w, h) => {
      g.fillStyle = "#1f2528";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffc812";
      g.fillRect(w * 0.08, h * 0.783, w * 0.841, h * 0.063);
      g.fillStyle = "#edf0ee";
      g.font = "bold 49px Arial";
      g.fillText("W PRINT", w * 0.076, h * 0.397);
      g.font = "bold 21px Arial";
      g.fillText("SELF-SERVE", w * 0.083, h * 0.642);
    },
    256,
  );
}

function studySigns(b) {
  const plates = [];
  for (const [x, z, a, group] of [
    [201.859, -91.171, PI / 2, 1],
    [208.905, -91.461, PI, 1],
    [216.235, -106.594, PI, 1],
    [223.287, -106.313, -PI / 2, 1],
    [230.607, -101.261, -PI / 2, 0],
    [201.286, -101.279, -PI / 2, 0],
    [201.853, -111.275, PI / 2, 0],
  ]) {
    const material = (plates[group] ??= vinyl(128, 128, (g, w, h) => {
      g.fillStyle = "#171a19";
      g.fillRect(0, 0, w, h);
      g.fillStyle = group ? "#acb9c4" : "#c7ca35";
      g.fillRect(3, 3, w - 6, h - 6);
      g.fillStyle = "#1b1b1b";
      g.textAlign = "center";
      g.font = "bold 26px Arial";
      g.fillText(group ? "GROUP" : "QUIET", 64, 60);
      g.fillText("STUDY", 64, 96);
    }));
    pane(b, x, 1.584, z, 0.284, 0.284, material, 0xffffff, a);
  }
}

function screenGeometry() {
  // Upholstered wrap on the individual study pods. The two returns
  // slope down towards the desk and the back has radiused corners.
  const profile = [
    [-0.433, 0.519, 0.918],
    [-0.457, 0.347, 1.273],
    [-0.469, -0.215, 1.36],
    [-0.436, -0.357, 1.368],
    [-0.351, -0.443, 1.368],
    [-0.198, -0.471, 1.368],
    [0.198, -0.471, 1.368],
    [0.351, -0.443, 1.368],
    [0.436, -0.357, 1.368],
    [0.469, -0.215, 1.36],
    [0.457, 0.347, 1.273],
    [0.433, 0.519, 0.918],
  ];
  const pts = [],
    idx = [];
  for (const [i, [u, v, h]] of profile.entries()) {
    pts.push(
      u,
      0.193,
      v,
      u,
      h,
      v,
      0.961 * u,
      h + 0.008,
      0.962 * v,
      0.958 * u,
      0.192,
      0.961 * v,
    );
    if (!i) continue;
    const j = i * 4;
    for (const k of [0, 1, 2])
      idx.push(j + k - 4, j + k, j + k + 1, j + k - 4, j + k + 1, j + k - 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function lounge(b, actions) {
  const soft = screenGeometry();
  for (const [z, colour, a] of [
    [-102.766, 0x98af62, 0.087],
    [-103.902, 0x8aa454, -0.047],
  ]) {
    const x = 231.249,
      r = PI / 2 + a;
    b.shape(soft, x, 0, z, 1, 1, 1, colour, r, 0, 0, shell);
    b.box(x - 0.229, 0.278, z, 0.348, 0.44, 0.793, 0x55644b, r);
    b.box(x - 0.182, 0.472, z, 0.752, 0.114, 0.514, 0x8ca15b, r);
    b.box(x + 0.267, 0.757, z, 0.68, 0.041, 0.409, 0xddd9c4, r);
    b.box(x + 0.272, 0.5, z - 0.259, 0.05, 0.491, 0.086, steel, r);
    b.walls.rect(x, z, 1.081, 1.039, false);
    b.contact(x, z, 1.657, 1.45, 0.003);
  }
  for (const [x, z, angle, scale] of [
    [205.347, -99.037, PI / 2, 1],
    [205.347, -99.792, PI / 2, 1],
    [205.347, -104.341, PI / 2, 1],
    [205.347, -105.092, PI / 2, 1],
    [227.076, -99.041, -PI / 2, 1],
    [227.076, -99.795, -PI / 2, 1],
    [227.076, -104.314, -PI / 2, 1],
    [227.076, -105.114, -PI / 2, 1],
    [231.212, -100.218, PI / 2, 1.09],
    [231.569, -101.186, PI / 2, 1.09],
  ]) {
    b.shape(
      soft,
      x,
      0,
      z,
      0.713 * scale,
      0.674,
      0.662,
      0x435a6e,
      angle,
      0,
      0,
      shell,
    );
    b.box(x, 0.258, z, 0.591 * scale, 0.367, 0.526, 0x384958, angle);
    b.box(x, 0.482, z, 0.599 * scale, 0.129, 0.544, 0x677a87, angle);
    b.walls.rect(x, z, 0.627, 0.677 * scale, false);
  }
  // Carrels at the two high bays are different lengths. Keep the
  // main route along the end wall continuous at both stairs.
  for (const [x, z, count, side] of [
    [199.696, -101.131, 3, 1],
    [199.744, -103.861, 4, -1],
    [195.937, -103.623, 2, 0],
    [236.587, -103.128, 3, 0],
  ]) {
    const length = count * 0.945,
      angle = side ? 0 : PI / 2;
    const c = Math.cos(angle),
      s = Math.sin(angle),
      v = side || (x < 210 ? 1 : -1);
    b.box(x, 0.754, z, length, 0.054, 0.716, ash, angle);
    b.box(
      x - 0.306 * s * v,
      0.737,
      z - 0.306 * c * v,
      length,
      0.982,
      0.045,
      edging,
      angle,
    );
    for (let i = 0; i <= count; i++) {
      const u = (i - count / 2) * 0.945;
      b.box(x + c * u, 0.599, z - s * u, 0.032, 1.167, 0.726, 0xc8905a, angle);
      if (i < count)
        libraryChair(
          b,
          x + c * (u + 0.472) + s * 0.514 * v,
          z - s * (u + 0.472) + c * 0.514 * v,
          angle + (v < 0 ? PI : 0),
          0x334553,
        );
    }
    b.walls.rect(x, z, side ? length : 1.023, side ? 1.02 : length, false);
  }
  for (const [x, z] of [
    [232.032, -103.259],
    [200.039, -101.262],
    [199.417, -104.084],
    [236.054, -101.824],
  ]) {
    actions.push({ building: "DC", name: "Study at DC", x, y: basement, z });
  }
}
export function studyAreas(b, actions) {
  groupTables(b, actions);
  printer(b);
  studySigns(b);
  lounge(b, actions);
}
