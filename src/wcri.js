import { fenwick } from "./wcri-fenwick.js";
import { houses } from "./wcri-houses.js";
import { court } from "./wcri-court.js";
import { textures as t, PI } from "./build";
import { floorWalls } from "./plan";
import {
  rows,
  entrances,
  decks,
  officeSteps,
  boardSteps,
} from "./wcri-floor.js";
import { MeshStandardMaterial } from "three";
import { canvas } from "./build";
const charcoal = 0x252623,
  timber = 0x9b7857,
  cap = 0xbeb3a5,
  plinth = 0x898171;
function stair(b, f, base, boards) {
  const pitch = f.run / f.steps;
  for (let i = 0; i < f.steps; i++) {
    const [x, z] = f.at((i + 0.5) * pitch, 0),
      h = f.surface((i + 1) * pitch);
    b.box(
      x,
      (h + base) * 0.5,
      z,
      pitch,
      h - base,
      f.width,
      boards ? timber : cap,
      f.angle,
      0,
      0,
      boards ? t.wood : t.stone,
    );
  }
}
function apartmentFronts(b) {
  const plates = new MeshStandardMaterial({
    map: canvas(512, 320, (g) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let i = 0; i < 4; i++) {
        const x = 128 * i;
        for (const [j, text] of ["KERSHAW", "CARVER"].entries()) {
          const y = 128 * j;
          g.fillStyle = "#b43727";
          g.font = "bold 27px Georgia";
          g.fillText(text, x + 64, y + 22, 114);
          g.font = "bold 49px Arial";
          g.fillText(String(i + 1), x + 98, y + 61, 40);
          g.fillStyle = "#b9ccbc";
          g.fillRect(x + 66, y + 89, 46, 19);
          g.fillStyle = "#758679";
          g.fillRect(x + 69, y + 92, 39, 2);
          g.fillRect(x + 69, y + 99, 28, 2);
        }
        g.fillStyle = "#f5f3ed";
        g.fillRect(x, 256, 128, 64);
        g.fillStyle = "#282927";
        g.font = "bold 42px Arial";
        g.fillText("CLAYFIELD " + (i + 1), x + 64, 289, 116);
      }
    }),
    alphaTest: 0.34,
  });
  for (const row of rows) {
    const w = floorWalls(b.walls.between(3, 25), row.frame);
    if (row !== rows[2]) w.rect(41.104, row.bays[3][4], 3.112, 8.104);
    for (const [l, r, u, h, v] of row.bays) {
      w.rect((l + r) / 2, v, r - l, 9.612);
      for (const dir of [-1, 1]) {
        w.rect(u, v + dir * 4.944, 3.191, 0.418);
        for (const s of [-1, 1]) {
          w.rect(u + s * 3.695, v + dir * 5.698, 4.31, 1.855);
          w.rect(u + s * 1.394, v + dir * 6.128, 0.093, 0.091);
        }
      }
    }
  }
  for (const { n, stair: f, at, angle, height, row, number } of entrances) {
    if (f) {
      stair(b, f, Math.min(f.low, height) - 0.407, false);
      const [x, z] = at(6.115);
      b.box(
        x,
        (height + f.low - 0.326) * 0.5,
        z,
        2.261,
        height - f.low + 0.32,
        0.828,
        plinth,
        angle,
        0,
        0,
        t.stone,
      );
      if (n >= 3) {
        const first = f.at(0.023, -1.046),
          last = f.at(f.run + 0.413, -1.046);
        const [u, v] = first,
          [a, c] = last;
        b.tube([u, f.low + 0.803, v], [a, f.high + 0.861, c], 0.043, charcoal);
        for (const [x, y, z] of [
          [u, f.low, v],
          [a, f.high, c],
        ])
          b.box(x, y + 0.383, z, 0.054, 0.931, 0.053, charcoal, angle);
        b.walls.add(first, last, 0.048, false);
      }
    }
    // Red vinyl on the left sidelight. The Clayfield numbers sit up
    // between the two upper rows of casements, visible across the lot.
    const outside = row === rows[2],
      idx = rows.indexOf(row);
    const [x, z] = at(outside ? 5.161 : 5.034);
    const l = outside ? -0.695 : -0.798,
      r = outside ? 0.695 : -0.132;
    const top = outside ? height + 7.78 : height + 1.939;
    const bottom = top - (outside ? 0.296 : 0.734);
    const pos = (u, y) => [x + Math.cos(angle) * u, y, z - Math.sin(angle) * u];
    const x1 = (number - 1 + 0.017) / 4,
      x2 = (number - 0.017) / 4;
    const y1 = 1 - (idx * 128 + (outside ? 62 : 126)) / 320,
      y2 = 1 - (idx * 128 + 2) / 320;
    b.face([pos(l, bottom), pos(r, bottom), pos(r, top), pos(l, top)], plates, [
      [x1, y1],
      [x2, y1],
      [x2, y2],
      [x1, y2],
    ]);
    if (outside && number === 2) {
      const [u, v] = at(6.367);
      b.sign(
        u,
        height + 2.393,
        v,
        1.014,
        0.252,
        angle,
        "OFFICE",
        "#f1ede3",
        "#292821",
      );
    }
  }
}
function office(b) {
  const wall = b.walls.between(7.6, 14.4);
  wall.rect(725.74, -93.561, 3.809, 4.878);
  wall.add([727.48, -101.915], [727.48, -85.186], 0.06);
  wall.add([727.49, -101.917], [730.642, -101.917], 0.037);
  wall.add([727.49, -85.182], [730.642, -85.182], 0.037);
  const landings = [-102.834, -84.212];
  for (const [j, a] of officeSteps.entries()) {
    stair(b, a, 7.871, false);
    const end = j === 0 ? 733.193 : 733.138;
    const side = j === 0 ? -1 : 1;
    const distance = j === 0 ? 1.951 : 1.763;
    b.box(
      (730.634 + end) * 0.5,
      9.718,
      landings[j],
      end - 730.634,
      3.674,
      1.876,
      cap,
      0,
      0,
      0,
      t.stone,
    );
    for (const side of [-1, 1]) {
      const [x, z] = a.at(0, side * 0.916),
        [u, v] = a.at(a.run, side * 0.916);
      b.tube([x, a.low + 0.952, z], [u, a.high + 0.952, v], 0.058, charcoal);
      for (const p of [0, 0.25, 0.5, 0.75, 1]) {
        const [x, z] = a.at(a.run * p, side * 0.916);
        b.box(
          x,
          a.surface(a.run * p) + 0.463,
          z,
          0.052,
          0.976,
          0.053,
          charcoal,
        );
      }
      wall.add([x, z], [u, v], 0.038);
    }
    // The portal is wider than the flight. Carry the outer turn of
    // the landing underneath the projecting post, up to the balcony.
    const outer = landings[j] + side * 0.938,
      back = landings[j] + side * distance;
    b.box(
      (730.634 + end) * 0.5,
      9.718,
      (outer + back) * 0.5,
      end - 730.634,
      3.674,
      distance - 0.938,
      cap,
      0,
      0,
      0,
      t.stone,
    );
    const rail = [
      [730.634, outer],
      [730.634, back],
      [end - 0.048, back],
    ];
    for (const [i, [x, z]] of rail.entries()) {
      if (!i) continue;
      const [u, v] = rail[i - 1];
      b.tube([u, 12.516, v], [x, 12.516, z], 0.054, charcoal);
      b.box(x, 12.036, z, 0.051, 0.984, 0.053, charcoal);
      wall.add([u, v], [x, z], 0.038);
    }
  }
  for (const z of [-99.958, -97.53, -89.592, -87.166])
    wall.rect(729.461, z, 0.511, 2.031, false);
  b.sign(
    727.365,
    12.176,
    -86.981,
    1.481,
    0.321,
    -PI / 2,
    "OFFICE",
    "#e2dfd4",
    "#252f2e",
  );
}
function boardwalk(b) {
  for (const [i, [l, n, r, s, y]] of decks.entries()) {
    if (i === 4) continue;
    const paving = i === 3;
    b.box(
      (r + l) / 2,
      y - (paving ? 0.988 : 0.281),
      (s + n) / 2,
      r - l,
      paving ? 1.928 : 0.514,
      s - n,
      paving ? 0xd4c9b5 : 0xbd9e7b,
      0,
      0,
      0,
      paving ? t.pavers : t.wood,
    );
    b.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      paving ? t.pavers : t.wood,
    );
  }
  b.box(
    643.377,
    6.068,
    -93.549,
    0.411,
    0.303,
    9.288,
    0xa58868,
    0,
    0,
    0,
    t.wood,
  );
  stair(b, boardSteps, 6.247, true);
  b.box(689.268, 7.297, -93.599, 1.923, 2.452, 9.163, timber, 0, 0, 0, t.wood);
  b.walls.add([688.361, -98.146], [688.361, -89.046], 0.093);
  // Two raised planting beds flank the brick patio. Leave a return
  // at both ends of the walk for the routes along the housing fronts.
  for (const [x, z, w, d] of [
    [689.077, -98.456, 2.117, 0.61],
    [689.077, -88.834, 2.117, 0.658],
    [690.479, -96.576, 0.61, 4.322],
    [690.479, -90.673, 0.616, 3.519],
  ]) {
    b.box(x, 8.528, z, w, 0.219, d, 0x967851, 0, 0, 0, t.wood);
    b.walls.rect(x, z, w, d, false);
  }
}
export function wcri(b, data) {
  fenwick(b, data);
  houses(b, data);
  apartmentFronts(b);
  office(b);
  court(b, data);
  boardwalk(b);
}
