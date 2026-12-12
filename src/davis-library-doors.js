import { Build, textures as t, PI } from "./build";
import { hingedLeaves, hinges, pane, rail, vinyl } from "./door-joinery";

const navy = 0x142a54;
const alloy = 0xb9b6aa;
let caution;
function cautionLabel() {
  return (caution ??= vinyl(128, 160, (g, w, h) => {
    g.fillStyle = "#25538e";
    g.fillRect(3, 93, 122, 65);
    g.fillStyle = "#edb317";
    g.beginPath();
    g.arc(64, 59, 58, 0, 2 * PI);
    g.fill();
    g.fillStyle = "#28231c";
    g.fillRect(8, 44, 112, 27);
    g.textAlign = "center";
    g.font = "bold 13px Arial";
    g.fillText("AUTOMATIC", 64, 38);
    g.fillText("DOOR", 64, 91);
    g.fillStyle = "#fffcec";
    g.font = "bold 19px Arial";
    g.fillText("CAUTION", 64, 64);
    g.font = "bold 12px Arial";
    g.fillText("ACTIVATE", 64, 132);
    g.fillText("SWITCH", 64, 148);
  }));
}

function lever(b, s, x, y) {
  for (const f of [-1, 1]) {
    b.box(x, y, f * 0.032, 0.058, 0.237, 0.018, 0x898783, 0, 0, 0, t.zinc);
    b.box(x, y + 0.016, f * 0.059, 0.032, 0.036, 0.052, alloy, 0, 0, 0, t.zinc);
    b.box(
      x + s * 0.051,
      y + 0.016,
      f * 0.082,
      0.139,
      0.025,
      0.028,
      alloy,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      x + s * 0.111,
      y + 0.016,
      f * 0.071,
      0.021,
      0.024,
      0.028,
      0xb4b0a1,
      0,
      0,
      0,
      t.zinc,
    );
  }
}

// KWLUG's straight-on 2025 photograph resolves the two narrow blue
// leaves, individually glazed lower lights and low inset lever sets.
function libraryLeaf(b, w, s) {
  const c = (-s * w) / 2,
    gap = w - 0.242,
    mid = (-s * (w - 0.018)) / 2;
  for (const [u, m] of [
    [0.056, 0.112],
    [w - 0.065, 0.13],
  ])
    rail(b, -s * u, 1.079, 0, m, 2.126, 0.052, navy);
  for (const [a, z] of [
    [0.016, 0.247],
    [0.882, 1.096],
    [1.941, 2.142],
  ]) {
    rail(b, mid, (a + z) / 2, 0, gap, z - a, 0.051, navy);
  }
  for (const [a, z] of [
    [0.247, 0.882],
    [1.096, 1.941],
  ]) {
    pane(b, mid, (a + z) / 2, 0, gap, z - a, t.insideGlass, 0xc1d2cc);
    for (const h of [a + 0.008, z - 0.008])
      b.box(mid, h, 0, gap, 0.016, 0.034, 0x101e33);
  }
  hinges(b, s, 1, 0.016, 2.142, alloy);
  lever(b, s, -s * (w - 0.074), 1.025);
  pane(b, mid, 1.244, 0.014, 0.161, 0.202, cautionLabel());
  b.box(c, 0.029, -0.024, w - 0.012, 0.017, 0.009, 0x0f1726);
}

function studyLeaf(b, w, s) {
  const x = (-s * w) / 2;
  // The classroom door has a framed light. A lower solid panel and
  // kick plate protect the bottom of the leaf on both faces.
  const gap = w - 0.265;
  b.box(x, 0.489, 0, w, 0.946, 0.047, 0x12223a);
  b.box(x, 2.042, 0, w, 0.201, 0.047, 0x12223a);
  for (const [at, span] of [
    [0.059, 0.118],
    [w - 0.0735, 0.147],
  ])
    b.box(-s * at, 1.452, 0, span, 0.98, 0.047, 0x12223a);
  pane(
    b,
    -s * (0.118 + gap / 2),
    1.452,
    0,
    gap,
    0.979,
    t.insideGlass,
    0xcedde4,
  );
  for (const f of [-1, 1])
    b.box(x, 0.12, f * 0.026, w - 0.013, 0.189, 0.01, alloy, 0, 0, 0, t.zinc);
  hinges(b, s, -1, 0.016, 2.142, alloy);
  lever(b, s, -s * (w - 0.073), 0.976);
}

export function libraryDoors(pivot, d) {
  const b = new Build(Infinity),
    study = d.kind === "study";
  const width = (d.width - d.clear) / 2;
  for (const side of [-1, 1])
    b.box((side * (d.clear + width)) / 2, 1.075, 0, width, 2.15, 0.126, navy);
  b.box(0, 2.188, 0, d.width, 0.076, 0.128, navy);
  b.box(0, 0.006, 0, d.clear, 0.011, 0.14, alloy, 0, 0, 0, t.zinc);
  if (!study) {
    // Operators are on the library side of the transom. The right
    // opening, looking into the library, has the brushed metal fascia.
    b.box(
      0,
      2.238,
      -0.071,
      d.width - 0.022,
      0.158,
      0.14,
      alloy,
      0,
      0,
      0,
      t.zinc,
    );
  }
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (s, w) => {
    const leaf = new Build(Infinity);
    if (study) studyLeaf(leaf, w, s);
    else libraryLeaf(leaf, w, s);
    return leaf.finish();
  });
}
