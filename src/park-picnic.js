import { axes } from "./plan.js";

const frame = axes(823.629, 835.215, -Math.PI / 2 - 0.011);
const swings = [-2.641, -0.952, 0.952, 2.641].map((u, i) => {
  const [x, z] = frame.point(u, 0);
  return {
    id: "swing/" + i,
    x,
    z,
    y: 2.983,
    angle: frame.angle,
    approach: [...frame.point(u, 0.674), [2.525, 2.52, 2.52, 2.514][i]],
  };
});

export function picnicSeatNear(x, z, y) {
  if (x < 822 || x > 824 || z < 832 || z > 839) return;
  for (const seat of swings) {
    const [a, b, h] = seat.approach;
    if (Math.abs(y - h) < 0.28 && (x - a) ** 2 + (z - b) ** 2 < 0.49 ** 2)
      return seat;
  }
}
