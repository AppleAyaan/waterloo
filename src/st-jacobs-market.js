import * as T from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";

const images = {
  south: [0, 0, 13, 5], name: [13, 0, 12, 3], hours: [25, 0, 7, 4], white: [25, 4, 1, 1],
  fascia: [26, 4, 6, 2], ribbon: [0, 5, 13, 3], lantern: [13, 3, 12, 3], pedName: [13, 6, 10, 2],
  eastHours: [23, 6, 9, 2], tent: [0, 8, 16, 4], stone: [16, 8, 8, 5], glass: [24, 8, 8, 5],
  single: [0, 12, 5, 6], pair: [5, 12, 4, 6], bank: [9, 12, 7, 6], roll: [16, 13, 7, 5],
  ped: [23, 13, 9, 5], red: [0, 18, 8, 6], siding: [8, 18, 7, 6], roof: [15, 18, 7, 6],
  door: [22, 18, 5, 6], other: [27, 18, 5, 6], soffit: [0, 24, 6, 5], vent: [6, 24, 4, 5],
  metal: [10, 24, 6, 5], barn: [16, 24, 5, 5], vinyl: [21, 24, 5, 5], grille: [26, 24, 6, 5],
  batten: [0, 29, 8, 3], plinth: [8, 29, 8, 3], concrete: [16, 29, 8, 3], summer: [24, 29, 8, 3],
};

// Local axes follow the replacement hall. Roof stations come from the
// Lake Erie 2018 point cloud and the City's spring 2024 orthophoto.
const cos = Math.cos(0.613), sin = Math.sin(0.613);
const world = (x, z) => [1198.65 + x * cos - z * sin, -4355.85 + x * sin + z * cos];
const at = (x, z) => [x, z];
const face = (m, x, z, u, v) => m.face(at(x, z), at(u, v));
const trim = 0xb9b5ab, frame = 0x837a70, shadow = 0xbcb6ae;
const foot = -0.15;
let material;

function pitch(m, a, b, c, d, skin = "roof", soffit = 0, tint) {
  if ((b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0])) [a, b, c, d] = [b, a, d, c];
  const u = at(...a), v = at(...b), w = at(...c), x = at(...d);
  m.quad(u, v, w, x, [a[2], b[2]], [c[2], d[2]], skin, tint);
  if (soffit) m.quad(v, u, x, w, [b[2] - soffit, a[2] - soffit], [d[2] - soffit, c[2] - soffit], "soffit");
}

function rake(m, f, l, r, h, j, width = 0.16) {
  const a = f.point(l), b = f.point(r);
  m.quad(a, b, b, a, [h - width, j - width], [j, h], "fascia");
}

function post(m, f, x, y, width = 0.21) {
  const a = x - width * 0.5, b = x + width * 0.5;
  f.box(a, b, foot, y + 0.07, -width, 0, frame, frame, true);
  const p = f.point(x, -width * 0.5);
  m.collision(p, p, width * 0.61, foot, y);
  for (const d of [-1, 1]) {
    if ((d < 0 ? x : f.length - x) < 0.87) continue;
    const u = d < 0 ? a - 0.76 : b, v = u + 0.76;
    const h = d < 0 ? y : y - 0.74, t = d < 0 ? y - 0.74 : y;
    const l = f.point(u, -0.024), r = f.point(v, -0.024), q = f.point(v, -0.16), s = f.point(u, -0.16);
    m.quad(l, r, r, l, [h - 0.1, t - 0.1], [t + 0.1, h + 0.1], trim);
    m.quad(q, s, s, q, [t - 0.1, h - 0.1], [h + 0.1, t + 0.1], frame);
    m.quad(r, l, s, q, [t - 0.1, h - 0.1], [h - 0.1, t - 0.1], frame);
    m.quad(l, r, q, s, [h + 0.1, t + 0.1], [t + 0.1, h + 0.1], trim);
  }
}

function doors(f, c, y = 0.032, h = 2.22) {
  f.panel(c - 1, c, y, y + h, "other");
  f.panel(c, c + 1, y, y + h, "door");
}

function boards(f, l, r, y, top, skin = "red", size = 4.3, tint) {
  if (r > l) f.bays(l, r, y, top, Math.ceil((r - l) / size), 1, skin, 0, tint);
}

function gable(m, f, base, eave, ridge, skin = "red", n = 2) {
  const w = f.length, step = w / n;
  const height = x => eave - 0.16 + (ridge - eave) * (1 - Math.abs(2 * x / w - 1));
  for (let i = 0; i < n; i++) {
    const a = f.point(i * step), b = f.point((i + 1) * step);
    m.quad(a, b, b, a, base, [height((i + 1) * step), height(i * step)], skin);
  }
  rake(m, f, 0, w / 2, eave, ridge);
  rake(m, f, w / 2, w, ridge, eave);
}

function cupola(m, z, h) {
  const x = 0.25;
  const ring = d => [[x - d, z - d], [x - d, z + d], [x + d, z + d], [x + d, z - d]];
  const wall = ring(1.27), rim = ring(1.66), cap = ring(0.065);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = at(...wall[i]), b = at(...wall[j]), c = at(...rim[i]), d = at(...rim[j]);
    m.wall(a, b, h - 2.45, h, "vent");
    m.quad(a, b, d, c, h, h, frame);
    m.wall(c, d, h, h + 0.13, frame);
    m.quad(c, d, at(...cap[j]), at(...cap[i]), h + 0.13, h + 0.83, "roof");
  }
  m.cap(cap.map(p => at(...p)), h + 0.83, frame);
}

function hallRoof(m) {
  // The transept meets the lower slopes below the ridge. The four
  // trapezoids on either side share the exact same valley edges.
  const peak = 12.76, eave = 8.33, cross = 11.48, lip = 6.9, center = 1.13;
  const low = -34.62, high = 36.94;
  const meet = 13.3 * (peak - cross) / (peak - eave);
  const half = 7.88 * (cross - eave) / (cross - lip);
  for (const side of [-1, 1]) {
    const x = 0.25 + side * 13.3, edge = side < 0 ? -21.52 : 16.5;
    const valley = 0.25 + side * meet;
    pitch(m, [0.25, low, peak], [0.25, high, peak], [valley, high, cross], [valley, low, cross]);
    for (const end of [-1, 1]) {
      const z = end < 0 ? low : high;
      const corner = center + half * end, wall = center + 7.88 * end;
      pitch(m, [valley, z, cross], [valley, center, cross], [x, corner, eave], [x, z, eave]);
      pitch(m, [valley, center, cross], [edge, center, cross], [edge, corner, eave], [x, corner, eave]);
      pitch(m, [x, corner, eave], [edge, corner, eave], [edge, wall, lip], [x, wall, lip]);
      const f = end === side ? face(m, x, wall, edge, wall) : face(m, edge, wall, x, wall);
      boards(f, 0, f.length, side < 0 ? foot : 4.71, lip - 0.16, "siding");
      f.panel(0, f.length, lip - 0.16, lip, "fascia");
      if (side < 0) f.stop(0, f.length, 0, 0.04, foot, lip);
      const flank = side < 0 ? face(m, x, Math.min(z, wall), x, Math.max(z, wall))
        : face(m, x, Math.max(z, wall), x, Math.min(z, wall));
      const sign = side < 0 && end > 0, w = flank.length;
      boards(flank, 0, w, side < 0 ? 5.57 : 4.71, 5.86, "batten");
      boards(flank, 0, sign ? w * 0.75 : w, 5.86, 8.01, "ribbon", 7.2);
      if (sign) flank.panel(w * 0.75, w, 5.86, 8.01, "hours");
      flank.panel(0, w, 8.01, eave, "fascia");
    }
    const f = side < 0 ? face(m, -2.1, -4.92, -2.1, 7.18) : face(m, 2.6, 7.18, 2.6, -4.92);
    f.panel(0, f.length, 11.84, 14.44, "lantern");
    f.panel(0, f.length, 14.44, 14.6, frame);
    pitch(m, [0.25, -4.92, 15.44], [0.25, 7.18, 15.44],
      [0.25 + side * 2.35, 7.18, 14.6], [0.25 + side * 2.35, -4.92, 14.6]);
  }
  gable(m, face(m, 2.6, -4.92, -2.1, -4.92), 11.84, 14.6, 15.44);
  gable(m, face(m, -2.1, 7.18, 2.6, 7.18), 11.84, 14.6, 15.44);
  cupola(m, -29.9, 14.14);
  cupola(m, 32.18, 14.14);
  cupola(m, 1.13, 15.86);
}

function entrance(m) {
  const f = face(m, -21.52, -6.75, -21.52, 9.01), c = 7.88;
  for (const [l, r] of [[0, 5.18], [10.58, 15.76]]) {
    f.stop(l, r, 0, 0.06, foot, 6.9);
    f.bays(l, r, foot, 3.35, 2, 2, "stone");
  }
  const a = f.point(c - 2.7), b = f.point(c + 2.7);
  const u = f.point(c - 2.7, -1.4), v = f.point(c + 2.7, -1.4);
  m.wall(a, u, foot, 3.35, "stone", shadow);
  m.wall(v, b, foot, 3.35, "stone", shadow);
  m.collision(a, u);
  m.collision(v, b);
  f.deck(c - 2.7, c + 2.7, 0, -1.4, 3.35, "soffit");
  f.stop(c - 2.7, c + 2.7, -1.4, 0.06, foot, 3.35);
  f.bays(c - 2.7, c + 2.7, foot, 2.83, 2, 1, "glass", -1.4);
  f.panel(c - 2.7, c + 2.7, 2.83, 3.35, "siding", -1.4);
  f.panel(0, f.length, 3.35, 3.61, trim);
  f.panel(0, 1.86, 3.61, 4.82, "red");
  f.panel(1.86, 13.9, 3.61, 4.82, "name");
  f.panel(13.9, f.length, 3.61, 4.82, "red");
  const cuts = [0, 1.1, 3.77, 4.13, 5.86, 6.08, 9.68, 9.9, 11.63, 11.99, 14.66, 15.76];
  const height = u => 11.32 - Math.abs(u - c) * 4.58 / c;
  const upper = (l, r, h) => {
    const a = f.point(l), b = f.point(r);
    m.quad(a, b, b, a, h, [height(r), height(l)], "red");
  };
  for (let i = 0; i < 11; i++) {
    const l = cuts[i], r = cuts[i + 1];
    if (i === 5) {
      f.panel(l, r, 4.82, 8.12, "bank");
      f.panel(l, r, 8.12, 8.55, "red");
      f.panel(l, c - 0.76, 8.55, 10.21, "red");
      f.panel(c - 0.76, c + 0.76, 8.55, 10.21, "vent");
      f.panel(c + 0.76, r, 8.55, 10.21, "red");
      upper(l, c, 10.21);
      upper(c, r, 10.21);
    } else if (i % 2) {
      const pair = i === 1 || i === 9;
      const top = pair ? 7.06 : 7.46;
      f.panel(l, r, 4.82, top, pair ? "pair" : "single");
      upper(l, r, top);
    } else upper(l, r, 4.82);
  }
  const trimCuts = [...cuts.slice(0, 6), c, ...cuts.slice(6)];
  for (let i = 1; i < trimCuts.length; i++) {
    const a = trimCuts[i - 1], b = trimCuts[i];
    rake(m, f, a, b, height(a) + 0.16, height(b) + 0.16);
  }
}

function veranda(m, end) {
  const south = end > 0, z = south ? 36.94 : -34.62, out = south ? 40.76 : -38.26;
  const wall = south ? 9.01 : -6.75, edge = -19.38;
  const a = Math.min(z, wall), b = Math.max(z, wall), w = b - a;
  const f = face(m, -13.05, a, -13.05, b);
  boards(f, 0, w, foot, 5.57, "red", 3.86, shadow);
  f.stop(0, w, 0, 0.04, foot, 5.57);
  const row = face(m, edge, Math.min(out, wall), edge, Math.max(out, wall));
  const corner = [edge, out, 3.55], hip = [-13.05, z, 5.57];
  pitch(m, [edge, wall, 3.55], corner, hip, [-13.05, wall, 5.57], "roof", 0.18);
  row.panel(0, row.length, 3.27, 3.55, "fascia");
  const posts = face(m, edge + 0.58, Math.min(out, wall), edge + 0.58, Math.max(out, wall));
  for (let i = 0; i <= 5; i++) post(m, posts, 0.99 + (posts.length - 1.98) * i / 5, 3.56);
  const g = south ? face(m, -13.05, z, 13.55, z) : face(m, 13.55, z, -13.05, z);
  const width = g.length, c = width * 0.5;
  const entries = south ? [c] : [3.1, width - 3.1];
  let l = 0;
  for (const u of entries) {
    const d = south ? 2.62 : 1.46;
    boards(g, l, u - d, foot, 5.57, "red", 4.15, shadow);
    g.bays(u - d, u + d, foot, 2.89, south ? 2 : 1, 1, "glass");
    g.panel(u - d, u + d, 2.89, 5.57, "red", 0, shadow);
    l = u + d;
  }
  boards(g, l, width, foot, 5.57, "red", 4.15, shadow);
  g.stop(0, width, 0, 0.04, foot, 8.33);
  for (const [l, r] of [[0, c - 7.32], [c + 7.32, width]]) {
    const a = g.point(l), b = g.point(r);
    const top = u => 12.6 - Math.abs(u - c) * 4.43 / c;
    m.quad(a, b, b, a, 5.57, [top(r), top(l)], "red");
  }
  if (south) g.panel(c - 7.32, c + 7.32, 5.57, 9.74, "south");
  else {
    const cuts = [-7.32, -4.29, -2.03, 2.03, 4.29, 7.32];
    for (let i = 0; i < 5; i++) g.panel(c + cuts[i], c + cuts[i + 1], 5.57, 8.51,
      i === 2 ? "bank" : i % 2 ? "single" : "pair");
    boards(g, c - 7.32, c + 7.32, 8.51, 9.74);
  }
  const mid = m.face(g.point(c - 7.32), g.point(c + 7.32));
  gable(m, mid, 9.74, 12.76 - 7.32 * 4.43 / c, 12.76, "red", 4);
  rake(m, g, 0, c - 7.32, 8.33, 12.76 - 7.32 * 4.43 / c);
  rake(m, g, c + 7.32, width, 12.76 - 7.32 * 4.43 / c, 8.33);
  const front = south ? face(m, edge, out, 20.49, out) : face(m, 20.49, out, edge, out);
  const entry = south ? 0.25 : 10.45, left = entry - 3.21, right = entry + 3.21;
  pitch(m, corner, [left, out, 3.55], [left, z, 5.57], hip, "roof", 0.18);
  pitch(m, [right, out, 3.55], [20.49, out, 3.55], [20.49, z, 5.57], [right, z, 5.57], "roof", 0.18);
  const c1 = south ? entry - edge : 20.49 - entry;
  front.panel(0, c1 - 3.21, 3.27, 3.55, "fascia");
  front.panel(c1 + 3.21, front.length, 3.27, 3.55, "fascia");
  for (const x of [left, right]) {
    pitch(m, [x, out, 3.55], [entry, out, 5.34], [entry, z, 5.57], [x, z, 5.57], "roof", 0.18);
  }
  const tip = m.face(front.point(c1 - 3.21), front.point(c1 + 3.21));
  gable(m, tip, 3.27, 3.55, 5.34, "soffit");
  for (const u of [3.3, 9.05, 15.46, 22.67, 28.89, 34.78]) {
    const x = south ? u : front.length - u;
    if (Math.abs(x - c1) < 2.91) continue;
    const h = m.face(front.point(x - 1, -0.56), front.point(x + 1, -0.56));
    post(m, h, 1, 3.61);
  }
  const closure = face(m, 20.49, Math.max(z, out), 20.49, Math.min(z, out));
  rake(m, closure, 0, closure.length, south ? 3.55 : 5.57, south ? 5.57 : 3.55, 0.18);
}

function service(m) {
  const rear = face(m, 20.49, 36.94, 20.49, -34.62);
  const w = rear.length, c = w / 2;
  rear.stop(0, w, 0, 0.05, foot, 4.71);
  boards(rear, 0, c - 3.1, foot, 4.71, "siding");
  boards(rear, c + 3.1, w, foot, 4.71, "siding");
  rear.panel(c - 3.1, c + 3.1, foot, 3.79, "roll");
  rear.panel(c - 3.1, c + 3.1, 3.79, 4.71, "siding");
  rear.deck(0, w, -6.94, 0, 4.71, "concrete");
  for (const end of [-1, 1]) {
    const z = end < 0 ? -34.62 : 36.94;
    const f = end < 0 ? face(m, 20.49, z, 13.55, z) : face(m, 13.55, z, 20.49, z);
    f.stop(0, f.length, 0, 0.04, foot, 5.57);
    boards(f, 0, f.length, foot, 5.57, "siding");
    boards(m.face(f.point(f.length), f.point(0)), 0, f.length, 4.71, 5.57, "metal");
    const l = end < 0 ? c + 8 : 0, r = end < 0 ? w : c - 8;
    rear.panel(l, r, 4.71, 5.09, trim);
    const h = end < 0 ? r - 12.2 : l;
    rear.panel(h, h + 12.2, 5.09, 7.34, "eastHours");
    rear.panel(h + 12.2, h, 5.09, 7.34, "siding");
    for (let i = 0; i < 4; i++) {
      const x = l + 1.36 + i * 6.75;
      rear.box(x, x + (i % 2 ? 3.68 : 4.65), 4.64, i % 2 ? 6.44 : 6.9, -5.91, -1.31, "grille", "metal", true);
    }
  }
  gable(m, face(m, 16.5, 9.01, 16.5, -6.75), 4.71, 6.9, 11.48, "siding", 4);
}

function dormer(m) {
  const center = -16.66, front = 9.18;
  const f = face(m, center - 1.96, front, center + 1.96, front);
  f.panel(0, f.length, 6.72, 7.95, "barn");
  gable(m, f, 7.95, 8.18, 9.27);
  for (const dx of [-1.96, 1.96]) {
    const edge = center + dx, back = 9.01 - 1.28 * 7.88 / 4.58;
    pitch(m, [edge, front, 8.18], [center, front, 9.27], [center, 4.91, 9.27], [edge, back, 8.18]);
    const a = at(edge, front), b = at(edge, back);
    m.wall(dx < 0 ? b : a, dx < 0 ? a : b, 6.72, 8.18, "siding");
  }
  f.deck(0, f.length, 0, -0.18, 6.72, frame);
}

function hall(m) {
  hallRoof(m);
  entrance(m);
  veranda(m, -1);
  veranda(m, 1);
  service(m);
  dormer(m);
}

const tentWest = -121.15, tentEast = -40.85;
const tentNorth = -126.55, tentSouth = -106.27;

function tentSide(m, north) {
  const z = north ? tentNorth : tentSouth;
  const f = north ? face(m, tentEast, z, tentWest, z) : face(m, tentWest, z, tentEast, z);
  const doorsAt = north ? [-54.8, -82.84, -106.85] : [-106.85, -54.8];
  function curtain(l, r) {
    boards(f, l, r, foot, 0.69, "concrete", 7.2);
    boards(f, l, r, 0.69, 4.05, "vinyl", 3.7);
    f.stop(l, r, 0, 0.05, foot, 4.05);
  }
  let left = 0;
  for (const x of doorsAt) {
    const c = north ? tentEast - x : x - tentWest;
    const w = 2.13, d = 2.85;
    curtain(left, c - w);
    const a = f.point(c - w, d), b = f.point(c + w, d);
    const door = m.face(a, b);
    door.stop(0, 2 * w, 0, 0.04, foot, 2.7);
    doors(door, w, foot, 2.49);
    door.panel(0, w - 1, foot, 2.49, "batten");
    door.panel(w + 1, 2 * w, foot, 2.49, "batten");
    door.panel(w - 1, w + 1, 2.34, 2.49, "fascia");
    gable(m, door, 2.49, 2.79, 3.7, "siding");
    for (const sign of [-1, 1]) {
      const h = c + w * sign, edge = f.point(h), tip = f.point(h, d);
      m.wall(sign < 0 ? edge : tip, sign < 0 ? tip : edge, foot, 2.79, "siding");
      m.collision(edge, tip, 0.04, foot, 2.79);
      const u = f.point(c), v = f.point(c, d);
      pitch(m, [...edge, 2.79], [...tip, 2.79], [...v, 3.7], [...u, 3.7]);
      const l = Math.min(h, c), r = Math.max(h, c);
      m.quad(f.point(l), f.point(r), f.point(r), f.point(l),
        sign < 0 ? [2.79, 3.7] : [3.7, 2.79], 4.05, "vinyl");
    }
    left = c + w;
  }
  curtain(left, f.length);
}

function tentEnd(m, west) {
  const x = west ? tentWest : tentEast;
  const f = west ? face(m, x, tentNorth, x, tentSouth) : face(m, x, tentSouth, x, tentNorth);
  f.stop(0, f.length, 0, 0.05, foot, 4.05);
  const c = 10.14, d = west ? 5.1 : 5.5;
  for (const sign of [-1, 1]) {
    const u = c + 4.67 * sign;
    const l = sign < 0 ? 0 : c + 2.14, r = sign < 0 ? c - 2.14 : 2 * c;
    doors(f, u, foot, 2.53);
    for (const [a, b] of [[l, u - 1], [u + 1, r]]) {
      f.panel(a, b, foot, 0.55, "concrete");
      boards(f, a, b, 0.55, 2.38, "siding");
    }
    boards(f, l, r, 2.38, 3.94, "siding");
  }
  f.panel(c - 2.14, c + 2.14, foot, 3.94, "roll");
  const l = 1.38, r = c * 2 - l;
  const header = m.face(f.point(l, d), f.point(r, d)), w = header.length;
  header.panel(0, w, 4.77, 5.05, "fascia");
  header.panel(0, w, 5.05, 7.13, west ? "tent" : "summer");
  header.panel(0, w, 7.13, 7.3, "fascia");
  if (west) header.box(5.9, w - 5.9, 7.25, 7.98, -0.37, -0.04, "batten", frame, true);
  f.deck(l, r, d, 0, 4.77, "soffit");
  f.deck(l, r, 0, d, 7.3, "fascia");
  m.wall(f.point(l), f.point(l, d), 4.77, 7.3, "siding");
  m.wall(f.point(r, d), f.point(r), 4.77, 7.3, "siding");
  f.panel(r, l, 4.77, 7.3, "siding", 0.05);
  const legs = m.face(f.point(l, d - 0.18), f.point(r, d - 0.18));
  for (const u of [0.16, w / 3, 2 * w / 3, w - 0.16]) post(m, legs, u, 4.77, 0.25);
}

function marketTent(m) {
  tentSide(m, true);
  tentSide(m, false);
  tentEnd(m, true);
  tentEnd(m, false);
  const span = tentSouth - tentNorth, height = 5.55;
  const radius = (span * span / 4 + height * height) / (2 * height);
  const arc = t => 9.6 + Math.sqrt(radius * radius - (t - span / 2) ** 2) - radius;
  const ends = [face(m, tentWest, tentNorth, tentWest, tentSouth),
    face(m, tentEast, tentSouth, tentEast, tentNorth)];
  for (let i = 0; i < 16; i++) {
    const l = span * i / 16, r = span * (i + 1) / 16;
    const a = arc(l), b = arc(r);
    for (let j = 0; j < 13; j++) {
      const x = tentWest + (tentEast - tentWest) * j / 13, y = x + (tentEast - tentWest) / 13;
      pitch(m, [x, tentNorth + l, a], [y, tentNorth + l, a], [y, tentNorth + r, b],
        [x, tentNorth + r, b], "vinyl", 0, j % 3 ? 0xf4f2ee : 0xf9f9f5);
    }
    for (const f of ends) {
      const u = f.point(l), v = f.point(r);
      if (i > 0 && i < 15) {
        m.quad(u, v, v, u, 3.94, [b - 0.38, a - 0.38], "red");
        m.quad(u, v, v, u, [a - 0.38, b - 0.38], [b, a], "vinyl");
      } else m.quad(u, v, v, u, 3.94, [b, a], "vinyl");
    }
  }
}


const blocks = {
  "2_-12": [2735050947, marketTent, "Market Tent"],
  "2_-11": [2928370375, hall, "Market Building"],
};

export function stJacobsMarket(key, data, group, edges, details, road, path) {
  const section = blocks[key];
  if (!section) return data;
  const [id, build, name] = section;
  const block = data.b.find(row => wayID(row) === id);
  if (!block) return data;
  if (!material) {
    const map = texture("art/StJacobs");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.78 });
  }
  const walls = [];
  const m = frontageMesh(group, walls, { images, material });
  build(m, block);
  const mesh = m.finish("St. Jacobs " + name);
  mesh.rotation.y = -0.613;
  mesh.position.set(1198.65, 0, -4355.85);
  for (const [x, z, u, v, ...range] of walls) edges.push([...world(x, z), ...world(u, v), ...range]);
  return { ...data, b: data.b.filter(row => row !== block) };
}
