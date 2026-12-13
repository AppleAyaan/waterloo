import { societyStations } from "./society-grade.js";
import { phillipX, phillipGrade } from "./phillip-grade.js";
import { wcriStations } from "./wcri-grade.js";
import { iconStations, iconEast } from "./icon-grade.js";

export const housingJoin = -251.67;
export const housingEnd = -35.766;

// Join the two surveys on the long retaining wall behind ICON. North
// of the towers the last level at Columbia tapers to the city edge.
function approach(z, far) {
  const l = phillipX(z),
    r = iconEast(z);
  const first = iconStations[0].points;
  const t = Math.max(0, Math.min(1, (z + 490) / 60));
  const low = phillipGrade(z) * t,
    high = far[1];
  return first.map(([x, y]) => {
    const u = (x - first[0][0]) / (first.at(-1)[0] - first[0][0]);
    return [l + u * (r - l), low + u * (high - low)];
  });
}
function tie(z, points) {
  const west =
    iconStations.find((row) => row.z === z)?.points ?? approach(z, points[0]);
  return { z, points: west.slice(0, -1).concat(points) };
}
export const towerGround = [
  tie(
    -490,
    societyStations[0].points.map(([x], i) => [i ? x : iconEast(-490), 0]),
  ),
  ...societyStations.map(({ z, points }) => tie(z, points)),
];
// The main street has a station between the two columns of the cafe.
// Split its frontage there to keep the sidewalk seam closed.
const south = towerGround.findIndex((row) => row.z > -430);
const left = towerGround[south - 1],
  right = towerGround[south];
const s = (-430 - left.z) / (right.z - left.z);
const cross = left.points.map(([x, y], i) => {
  const [u, h] = right.points[i];
  return [x + s * (u - x), y + s * (h - y)];
});
cross[0] = [phillipX(-430), phillipGrade(-430)];
towerGround.splice(south, 0, { z: -430, points: cross });

// Turn down the south bank to the first approach behind Elora. The last
// two points meet the old edge, leaving space for the Lester survey.
const end = phillipX(housingEnd);
const seam = wcriStations.at(-1);
const ramp = seam.points.map(([x], i) => {
  if (!i) return [end, phillipGrade(housingEnd)];
  if (i === seam.points.length - 1) return [832, 0];
  const u = i === 10 ? end + 46 : end + x - phillipX(seam.z);
  return [u, 4.97 * Math.min(1, (832 - u) / (832 - end - 46))];
});
const z = -38.062;
const t = (z - seam.z) / (housingEnd - seam.z);
const points = ramp.map(([x, y], i) => {
  const [u, h] = seam.points[i];
  return i
    ? [u + (x - u) * t, h + (y - h) * t]
    : [phillipX(z), phillipGrade(z)];
});
export const cooperative = [
  ...wcriStations,
  { z, points },
  { z: housingEnd, points: ramp },
];

export function housingGrade(x, z) {
  if (z > housingEnd || z < -490 || x < phillipX(z) || x > 832) return;
  const rows = z < housingJoin ? towerGround : cooperative;
  let lo = 0,
    hi = rows.length - 1;
  while (hi - lo > 1) {
    const k = (hi + lo) >> 1;
    if (rows[k].z > z) hi = k;
    else lo = k;
  }
  const { z: n, points: a } = rows[lo],
    { z: s, points: b } = rows[hi],
    t = (z - n) / (s - n);
  const at = (i) => a[i][0] + t * (b[i][0] - a[i][0]);
  let j = 0;
  while (j < a.length - 2 && x > at(j + 1)) j++;
  // Split every panel NW to SE, the same as the rendered grass and walks.
  const diag = a[j][0] + t * (b[j + 1][0] - a[j][0]);
  const side = x > diag ? a : b;
  const slope = (side[j + 1][1] - side[j][1]) / (side[j + 1][0] - side[j][0]);
  return a[j][1] * (1 - t) + b[j + 1][1] * t + (x - diag) * slope;
}
