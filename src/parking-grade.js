import { Matrix4, Quaternion, Vector3 } from "three";
import { eastGrade } from "./east-grade.js";

const up = new Vector3(0, 1, 0);
// Fit one plane through the four tyre contacts. A single derivative at
// the centre would tip a car near a change in the asphalt crossfall.
export function axlePlane(x, z, a) {
  const s = Math.sin(a),
    c = Math.cos(a),
    halfTrack = 0.786,
    halfBase = 1.35;
  const foot = (i, j) =>
    eastGrade(
      x + c * i * halfTrack + s * j * halfBase,
      z - s * i * halfTrack + c * j * halfBase,
    );
  const lf = foot(-1, 1),
    rf = foot(1, 1),
    lr = foot(-1, -1),
    rr = foot(1, -1);
  const side = (rf + rr - lf - lr) / (4 * halfTrack),
    forward = (lf + rf - lr - rr) / (4 * halfBase);
  const normal = new Vector3(
    -c * side - s * forward,
    1,
    s * side - c * forward,
  ).normalize();
  const slope = new Matrix4().makeRotationFromQuaternion(
    new Quaternion().setFromUnitVectors(up, normal),
  );
  return { slope, height: (lf + rf + lr + rr) / 4 };
}
export function parkOnSlope(world, parking, shadows, m, x, z, a, paint) {
  const { slope, height } = axlePlane(x, z, a);
  parking[m].push([x, z, a, 0.966, paint, height + 0.032, slope]);
  shadows.contact(x, z, 3.416, 6.12, height + 0.05, a, slope);
  const sx = 1.321 * Math.sin(a),
    sz = 1.321 * Math.cos(a);
  world.walls
    .between(height - 0.27, height + 1.748)
    .add([x - sx, z - sz], [x + sx, z + sz], 0.916);
}
