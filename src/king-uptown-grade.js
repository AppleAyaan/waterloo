import { axes } from "./plan.js";

export const hotel = axes(1274.1624, 1158.30984, -Math.asin(0.285001746));
export const twin = axes(1329.86943, 1209.35397, -1.84749553);
export const foyer = {
  width: 19.49483, left: 8.32, right: 11.46, depth: 6.08, floor: 0.028,
};
export const portal = {
  left: 11.25, right: 13.83, back: -1.38, front: 0.42, step: 0.07,
  base: 0.028, landing: 0.368,
};
export const studio = { south: -45.65, north: -66.93, east: 43.3 };
export const patio = {
  left: 15.64, edge: 40.05, back: -21.62, north: -29.43,
  start: 43.48, top: 37.32, steps: 22, leftRail: -25.21, rightRail: -27.13,
  base: 0.028, floor: 3.916,
};

export function kingUptownLevel(x, z, height = 0) {
  if (x < 1273 || x > 1336 || z < 1104 || z > 1229) return;
  if (z > 1208 && x > 1322) {
    const [u, d] = twin.local(x, z);
    if (u >= foyer.left && u <= foyer.right && d <= 0 && d >= -foyer.depth)
      return foyer.floor;
    return;
  }
  if (z > 1172) return;
  const [u, d] = hotel.local(x, z);
  const p = portal, t = patio;
  if (d < t.north) {
    if (d >= studio.south && u >= t.left && u <= 43.5) return t.base;
    if (d >= studio.north && u >= studio.east - 0.65 && u <= studio.east + 0.5) return t.base;
    return;
  }
  if (d >= p.back && d <= p.front && u >= p.left && u <= p.right)
    return d <= p.step ? p.landing : (p.base + p.landing) / 2;
  if (u < t.left || u > t.start || d < t.north || d > t.back) return;
  if (d <= t.leftRail && d >= t.rightRail && u >= t.top) {
    const step = Math.ceil((t.start - u) * t.steps / (t.start - t.top));
    return t.base + (t.floor - t.base) * step / t.steps;
  }
  if (u <= t.edge) return height > 2.3 ? t.floor : t.base;
}
