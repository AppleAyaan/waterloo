import { axes } from "./plan.js";
import { lecture271 } from "./biology-one-floor.js";
import { seminar350 } from "./biology-two-floor.js";
import { biologyFloors } from "./science-levels.js";

const [g, m, h] = biologyFloors;
const seats = [];

// Preserve the aisle point and its own tread height when standing up.
// The end of a curved row sits a little nearer the stage than its centre.
const { front, back, center, rows, north, south } = lecture271;
for (let i = 0; i < rows; i++) {
  const step = (back - front) / rows,
    rise = (m - g) / rows;
  for (const side of [-1, 1]) {
    const q = side * (4.4895 - 4.4895 / (i > 8 ? 18 : 17));
    const angle = -Math.PI / 2 - 0.0554 * q;
    const x = front + step * i + 0.326 + 0.523 * (1 - (q / 4.49) ** 2);
    seats.push({
      id: "B1/271/" + i + "/" + side,
      x: x + 0.064 * Math.sin(angle),
      z: center + q + 0.064 * Math.cos(angle),
      y: g + rise * (i + 1) + 0.475,
      angle,
      approach: [
        x,
        side < 0 ? north : south,
        g + ((m - g) * (x - front)) / (back - front),
      ],
    });
  }
}

// Both ends of the paired tables leave a clear path across the pods.
// The backs of the mobile chairs follow the individual table angles.
const skew = [0.048, -0.043, 0.066, -0.084, 0.038, 0.018, -0.043, 0.021];
for (const [i, [px, pz]] of seminar350.entries()) {
  const a = skew[i],
    frame = axes(px, pz, a);
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const v = side * (0.868 + 0.041 * Math.sin(px * end + pz + side));
      const [x, z] = frame.point(0.633 * end, v);
      seats.push({
        id: "B2/350/" + i + "/" + side + "/" + end,
        x,
        z,
        y: h + 0.485,
        angle:
          a + (side > 0 ? Math.PI : 0) + 0.073 * Math.sin(pz + side + end * 4),
        approach: [px + end * 1.582, z, h],
      });
    }
}

export function scienceSeatNear(x, z, y) {
  if (x < -26.3 || x > 59.9 || z < 14.55 || z > 86.5) return;
  let best,
    distance = 0.603 ** 2;
  for (const seat of seats) {
    const [ax, az, feet] = seat.approach;
    if (Math.abs(feet - y) > 0.31) continue;
    const d = (ax - x) ** 2 + (az - z) ** 2;
    if (d < distance) {
      best = seat;
      distance = d;
    }
  }
  return best;
}
