import { alleyCut } from "./plaza-grade.js";
import { eastGrade, eastCut, transects as eastern } from "./east-grade.js";
import { ShapeUtils, Vector2 } from "three";
import {
  contours as porterRows,
  transects as porterX,
  westGrade,
} from "./porter-grade.js";
import {
  chemistryRows,
  chemistryX,
  chemistryGrade,
} from "./chemistry-grade.js";
// Clip each paving triangle on a surveyed grade break. Keeping the same
// breaklines in both surfaces prevents the paths vanishing into the hill.
function halves(ring, offset) {
  const a = [],
    b = [];
  let p = ring.at(-1),
    s = offset(p);
  for (const q of ring) {
    const h = offset(q);
    if (s * h < 0) {
      const f = s / (s - h),
        r = [p[0] + f * (q[0] - p[0]), p[1] + f * (q[1] - p[1])];
      a.push(r);
      b.push(r);
    }
    if (h >= 0) a.push(q);
    if (h <= 0) b.push(q);
    p = q;
    s = h;
  }
  return [a, b];
}
// Trim the apron at the four sides of a sunken drive *after* expanding the
// centreline to its full width. A curved approach can leave two pieces.
export function outsideCut(points, [[west, north], , [east, south]]) {
  const patches = [];
  let inside = points;
  for (const distance of [
    ([x]) => x - west,
    ([x]) => east - x,
    ([, z]) => z - north,
    ([, z]) => south - z,
  ]) {
    const [next, outer] = halves(inside, distance);
    if (outer.length >= 3) patches.push(outer);
    if (next.length < 3) break;
    inside = next;
  }
  return patches;
}
export function drape(b, points, h, m, cut, clipped = false) {
  if (cut) {
    for (const patch of outsideCut(points, cut)) drape(b, patch, h, m);
    return;
  }
  const chemistry = points.some(
    ([x, z]) => x >= 85 && x < 184 && z >= -142 && z <= -22,
  );
  const across =
    points.some(([x, z]) => x > eastCut[0][0]) &&
    points.some(([x]) => x < eastCut[2][0]) &&
    points.some(([, z]) => z > eastCut[0][1]) &&
    points.some(([, z]) => z < eastCut[2][1]);
  const contours = chemistry ? chemistryRows : porterRows;
  const transects = chemistry ? chemistryX : porterX;
  const grade = across ? eastGrade : chemistry ? chemistryGrade : westGrade;
  const east = transects.at(-1),
    west = transects[0],
    north = contours[0][0],
    south = contours.at(-1)[0];
  const minX = Math.min(...points.map((p) => p[0])),
    maxX = Math.max(...points.map((p) => p[0]));
  const minZ = Math.min(...points.map((p) => p[1])),
    maxZ = Math.max(...points.map((p) => p[1]));
  if (
    !clipped &&
    across &&
    maxX > alleyCut[0][0] &&
    minX < alleyCut[2][0] &&
    maxZ > alleyCut[0][1] &&
    minZ < alleyCut[2][1]
  ) {
    // Clip triangles individually. The parking outline wraps around three
    // retail blocks, so a single pass on the ring would join separate lots.
    for (const tri of ShapeUtils.triangulateShape(
      points.map((p) => new Vector2(...p)),
      [],
    )) {
      for (const patch of outsideCut(
        tri.map((i) => points[i]),
        alleyCut,
      )) {
        drape(b, patch, h, m, undefined, true);
      }
    }
    return;
  }
  if (
    !across &&
    (minX >= east ||
      maxX <= west ||
      minZ >= south ||
      maxZ <= north ||
      (minX >= 36.37 && minZ >= 163.803))
  ) {
    b.floor(points, h, m);
    return;
  }
  const sourceHeight = ([x, z]) => [x, (grade(x, z) ?? 0) + h, z];
  const pieces = [];
  function faceArea(a, c, d) {
    const x = Math.fround(a[0]),
      z = Math.fround(a[1]);
    return (
      (Math.fround(c[0]) - x) * (Math.fround(d[1]) - z) -
      (Math.fround(d[0]) - x) * (Math.fround(c[1]) - z)
    );
  }
  function patch(poly) {
    if (poly.length < 3) return;
    const tris = [];
    for (let j = 2; j < poly.length; j++) {
      const a = poly[0],
        c = poly[j - 1],
        d = poly[j];
      // The vertex buffer uses floats. Remove clipped slivers that
      // collapse or reverse when two points round to the same location.
      if (faceArea(a, c, d) > 0) tris.push(0, j, j - 1);
    }
    if (tris.length) pieces.push([poly.map(sourceHeight), poly, tris]);
  }
  // The survey includes sections which are level for many panels, in
  // particular along the station apron and E7. If all the clipped vertices
  // agree with one plane, keeping the original face is exact. Checking only
  // its three corners could bridge an unseen grade break.
  function emit(ring) {
    if (pieces.length > 1) {
      const p = ring.map(sourceHeight);
      const [[x, y, z], [u, v, w], [r, s, t]] = p;
      const det = (u - x) * (t - z) - (w - z) * (r - x);
      if (det > 1e-7 && faceArea(...ring) > 0) {
        const dx = ((v - y) * (t - z) - (w - z) * (s - y)) / det;
        const dz = ((u - x) * (s - y) - (v - y) * (r - x)) / det;
        if (
          pieces.every(([row]) =>
            row.every(
              ([a, b, c]) =>
                Math.abs(b - y - dx * (a - x) - dz * (c - z)) < 1e-7,
            ),
          )
        ) {
          b.face(p, m, ring, [0, 2, 1]);
          return;
        }
      }
    }
    for (const [poly, uv, index] of pieces) b.face(poly, m, uv, index);
  }
  for (const tri of ShapeUtils.triangulateShape(
    points.map(([x, z]) => new Vector2(x, z)),
    [],
  )) {
    const ring = tri.map((i) => points[i]);
    pieces.length = 0;
    let tail = ring;
    const count = across ? eastern.length : contours.length;
    for (let j = 0; j < count && tail.length >= 3; j++) {
      const z = across ? eastern[j].z : contours[j][0];
      if (z < minZ) continue;
      let row;
      [tail, row] = halves(tail, (p) => p[1] - z);
      if (j === 0) {
        patch(row);
        continue;
      }
      const n = across ? eastern[j - 1].z : contours[j - 1][0],
        dz = z - n;
      const a = across ? eastern[j - 1].points : null,
        c = across ? eastern[j].points : null;
      const width = across ? c.length : transects.length;
      for (let i = 0; i < width && row.length >= 3; i++) {
        const x = across ? c[i][0] : transects[i];
        const u = across ? a[i][0] : x;
        if (Math.max(x, u) < minX) continue;
        if (
          i &&
          Math.min(
            across ? a[i - 1][0] : transects[i - 1],
            across ? c[i - 1][0] : transects[i - 1],
          ) > maxX
        )
          break;
        let slice;
        [row, slice] = halves(
          row,
          (p) => (p[0] - x) * dz - (p[1] - z) * (x - u),
        );
        if (!i || slice.length < 3) {
          patch(slice);
          continue;
        }
        const dx = x - (across ? a[i - 1][0] : transects[i - 1]);
        const both = halves(slice, (p) => (p[0] - x) * dz - (p[1] - z) * dx);
        patch(both[0]);
        patch(both[1]);
      }
      patch(row);
    }
    patch(tail);
    emit(ring);
  }
}

// Subdivide curbs and painted lines where the lane changes slope.
// A single horizontal box would disappear into the uphill pavement.
export function roadLine(b, a, c, y, w, h, colour) {
  if (
    Math.max(a[0], c[0]) < eastCut[0][0] ||
    Math.min(a[0], c[0]) > eastCut[2][0] ||
    Math.min(a[1], c[1]) > eastCut[2][1] ||
    Math.max(a[1], c[1]) < eastCut[0][1]
  ) {
    b.line(a, c, y, w, h, colour);
    return;
  }
  const dx = c[0] - a[0],
    dz = c[1] - a[1],
    len = Math.hypot(dx, dz);
  const mx = (a[0] + c[0]) / 2,
    mz = (a[1] + c[1]) / 2;
  const l = eastGrade(...a) ?? 0,
    r = eastGrade(...c) ?? 0;
  if (
    len > 8 ||
    (len > 0.15 && Math.abs((eastGrade(mx, mz) ?? 0) - (l + r) / 2) > 0.004)
  ) {
    roadLine(b, a, [mx, mz], y, w, h, colour);
    roadLine(b, [mx, mz], c, y, w, h, colour);
  } else
    b.box(
      mx,
      y + (l + r) / 2,
      mz,
      Math.hypot(len, r - l) + 0.003,
      h,
      w,
      colour,
      -Math.atan2(dz, dx),
      0,
      Math.atan2(r - l, len),
    );
}
