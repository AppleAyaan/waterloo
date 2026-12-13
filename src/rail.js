import { eastGrade } from "./east-grade.js";
import { fitTrack, location, boardingCentre } from "./island.js";
import { CatmullRomCurve3, Vector3 } from "three";
export const wheelbase = 6.04;

// Build an arc-length table for each *running line*. The source ways have
// duplicated endpoints and wildly different vertex spacing. Interpolating
// curve parameter directly makes a short vehicle pulse at every survey point.
export function railLine(ways, offset) {
  const points = ways
    .flat()
    .filter(([, z]) => z > -930 && z < 900)
    .sort((a, b) => a[1] - b[1])
    .filter(([, z], i, a) => !i || z - a[i - 1][1] > 0.05)
    .map(([x, z]) => new Vector3(x, 0, z));
  const center = new CatmullRomCurve3(points);
  center.arcLengthDivisions = 16384;
  const n = Math.ceil(center.getLength() * 4),
    table = [],
    distance = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      pt = center.getPointAt(u),
      v = center.getTangentAt(u);
    pt.x += v.z * offset;
    pt.z -= v.x * offset;
    fitTrack(pt, offset < 0);
    pt.y = eastGrade(pt.x, pt.z) ?? 0;
    distance.push(i ? distance[i - 1] + pt.distanceTo(table[i - 1]) : 0);
    table.push(pt);
  }
  function sample(d, out = new Vector3()) {
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (distance[mid] <= d) lo = mid;
      else hi = mid;
    }
    return out.lerpVectors(
      table[lo],
      table[hi],
      (d - distance[lo]) / (distance[hi] - distance[lo]),
    );
  }
  // A common longitudinal datum, independent of the sampling table
  // and the stagger in world Z between the two platform edges.
  const edge = table.findIndex((p) => p.z >= -134);
  const q = table[edge];
  const station = distance[edge] + boardingCentre - location(q.x, q.z)[0];
  return {
    sample,
    length: distance[n],
    station,
  };
}
export function articulated(line) {
  const axles = Array.from({ length: 6 }, () => new Vector3());
  return (d) => {
    line.sample(d, axles[0]);
    for (let i = 1; i < axles.length; i++) {
      const prev = axles[i - 1],
        next = axles[i];
      d -= wheelbase;
      // Find the fixed length chord. Both ends of each articulation are
      // represented by the same point, even through changes of curvature.
      for (let j = 0; j < 3; j++) {
        line.sample(d, next);
        const error = prev.distanceTo(next) - wheelbase;
        if (Math.abs(error) < 1e-7) break;
        d += error;
      }
    }
    return axles;
  };
}
// Analytically integrated smooth acceleration. Zero velocity during dwell,
// zero acceleration at both ends of the ramp.
export function displacement(time) {
  const t = Math.max(0, Math.abs(time) - 4),
    ramp = 12,
    v = 11.7,
    u = t / ramp;
  return (
    Math.sign(time) *
    v *
    (t < ramp ? ramp * u ** 3 * (1 - u * 0.5) : t - ramp / 2)
  );
}
