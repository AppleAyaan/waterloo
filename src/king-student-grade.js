import { axes } from "./plan.js";

export const king = axes(1823.5, -400, -Math.asin(0.3101578));
export const commons = {
  west: -34.5, east: -13.04,
  north: 426.3, rise: 436.4, fall: 514.8, south: 522.9,
  stair: 476.4, end: 480.2, tread: 0.35, steps: 6, walk: -12.5,
  base: 0.036, top: 1.036,
};

export function kingStudentLevel(x, z) {
  if (x < 1628 || x > 1680 || z < -6 || z > 94) return;
  const [u, s] = king.local(x, z);
  const c = commons;
  if (u < c.west || u > c.walk || s < c.north || s > c.south) return;
  if (s >= c.stair && s <= c.end) {
    if (u > c.east) return 0.019 + (c.base - 0.019) * (c.walk - u) / (c.walk - c.east);
    const step = Math.min(c.steps, Math.ceil((c.east - u) / c.tread));
    return c.base + (c.top - c.base) * step / c.steps;
  }
  if (u > c.east) return;
  const ramp = Math.min(1, (s - c.north) / (c.rise - c.north), (c.south - s) / (c.south - c.fall));
  return c.base + (c.top - c.base) * ramp;
}
