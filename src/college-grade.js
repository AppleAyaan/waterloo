import { collegeBands, collegeX, collegeRows as surveyed } from "./college-survey.js";
import { stjGrade } from "./stj-grade.js";

const collegeRows = surveyed.map(([z, ...row]) => [
  z, ...row.map((y, i) => stjGrade(collegeX[i], z, y)),
]);

export { collegeCut } from "./college-survey.js";

// The grid ends in short steps around Laurel Creek, leaving the existing
// bridge abutments, shoreline, and Westmount homes on their own surfaces.
export function collegeSite(x, z) {
  if (
    x < collegeX[0] ||
    x > collegeX.at(-1) ||
    z < collegeRows[0][0] ||
    z > collegeRows.at(-1)[0]
  )
    return false;
  for (const [w, n, e, s] of collegeBands)
    if (x >= w && x <= e && z >= n && z <= s) return true;
  return false;
}
export function collegeGrade(x, z) {
  if (!collegeSite(x, z)) return;
  let i = 0,
    j = 0;
  while (collegeX[i + 1] < x) i++;
  while (collegeRows[j + 1][0] < z) j++;
  const a = collegeRows[j],
    c = collegeRows[j + 1];
  const u = (x - collegeX[i]) / (collegeX[i + 1] - collegeX[i]),
    v = (z - a[0]) / (c[0] - a[0]);
  // Match the northwest to southeast split used by drape.
  return (
    a[i + 1] * (1 - Math.max(u, v)) +
    c[i + 2] * Math.min(u, v) +
    (u > v ? a[i + 2] * (u - v) : c[i + 1] * (v - u))
  );
}

export function collegeGround(b, grass) {
  for (let j = 0; j + 1 < collegeRows.length; j++) {
    const a = collegeRows[j],
      c = collegeRows[j + 1];
    for (let i = 0; i + 1 < collegeX.length; i++) {
      const x = collegeX[i],
        u = collegeX[i + 1];
      if (!collegeSite((x + u) / 2, (a[0] + c[0]) / 2)) continue;
      const p = [
        [x, a[i + 1] - 0.018, a[0]],
        [u, a[i + 2] - 0.018, a[0]],
        [u, c[i + 2] - 0.018, c[0]],
        [x, c[i + 1] - 0.018, c[0]],
      ];
      b.face(
        p,
        grass,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
}
