import { onPlan } from "./plan.js";

export const lobby = 2.78;

// Paired contours of Columbia Place's podium, including the drop-off lane.
// The rendering and the player's ground use the same diagonal in every quad.
const toe = [
  [1756.5, -555], [1758.2, -494], [1777, -493.8], [1785, -497.6],
  [1808, -497.5], [1837.357, -492.985], [1839.45, -499.56], [1846.1, -521],
  [1849.7, -532.76], [1830, -534.5], [1830, -552], [1813, -555],
];
const crest = [
  [1765, -548], [1765, -502], [1777, -502], [1786, -501],
  [1807, -501], [1811, -501.9], [1812, -508.6], [1823, -508.8],
  [1824.2, -529], [1824.2, -532.76], [1824.2, -548], [1813, -548],
];

export const slopes = toe.map((a, i) => {
  const next = (i + 1) % toe.length;
  return [a, toe[next], crest[next], crest[i], i === 5 ? "asphalt" : "grass"];
});

function cross(a, b, x, z) {
  return (x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0]);
}

function ratio(a, b, c, x, z) {
  const t = cross(a, b, x, z);
  if (t < -1e-8 || cross(b, c, x, z) < -1e-8 || cross(c, a, x, z) < -1e-8) return;
  return Math.max(0, Math.min(1, t / cross(a, b, ...c)));
}

export function kingWeberLevel(x, z) {
  if (x < 1756 || x > 1850 || z < -555 || z > -492) return;
  for (const [a, b, c, d] of slopes) {
    const up = ratio(a, b, c, x, z);
    if (up !== undefined) return lobby * up;
    const down = ratio(c, d, a, x, z);
    if (down !== undefined) return lobby * (1 - down);
  }
  if (onPlan(x, z, crest)) return lobby;
}

// prettier-ignore
export const lots = {
  garage: [[1830, -534.5], [1830, -551], [1846, -551], [1849.8, -544.9],
    [1853.535, -543.931], [1850.051, -532.866], [1849.7, -532.76]],
  bianca: [[1776.5, -461], [1814.5, -460.7], [1818.72, -475.4],
    [1830.42, -472.051], [1832.535, -478.305], [1822.15, -480.96],
    [1824.3, -489.4], [1805.7, -493.33], [1797.35, -470], [1776.5, -470.55]],
};

const parking = Object.values(lots);
export function weberPavement(x, z) {
  if (x < 1756 || x > 2094 || z > -451 || z < -1020) return false;
  return onPlan(x, z, toe) || parking.some((lot) => onPlan(x, z, lot));
}
