import { onPlan } from "./plan.js";
const north = [
  [-7.39, -309.82],
  [-1.61, -305.092],
  [35.061, -306.09],
  [35.449, -307.609],
  [48.803, -322.154],
  [33.94, -335.533],
  [31.487, -341.413],
];
const south = [
  [-14.862, -304.035],
  [-8.028, -303.61],
  [-3.28, -301.316],
  [28.187, -302.033],
  [28.213, -302.97],
  [33.588, -302.97],
];
const east = [
  [37.57, -302.963],
  [38.981, -306.564],
  [53.683, -322.412],
  [36.488, -337.936],
  [34.096, -339.639],
];
export const healthSides = [north, south, east];
export const healthFoyer = [
  [-37.996, -318.566],
  [-19.4, -318.566],
  [-19.4, -322.258],
  [-9.74, -312.012],
  [-7.391, -309.821],
  [-14.869, -304.118],
  [-17.262, -303.921],
  [-17.268, -299.459],
  [-23.756, -299.465],
  [-23.748, -302.214],
  [-37.563, -302.235],
];
export const healthHall = [
  ...north,
  ...east.slice().reverse(),
  ...south.slice().reverse(),
];
const { PI } = Math;
export const healthDoors = [
  [-22.54, -358.07, PI, 2.48],
  [-19.92, -358.07, PI, 2.39],
  [-37.62, -303.43, -PI / 2 + 0.026, 2.466],
  [-21.85, -299.45, 0, 2.24],
  [-19.26, -326.554, PI / 2 - 0.0278, 2.896],
  [35.591, -302.994, 0.002, 2.355],
  [32.658, -340.959, 2.389, 2.478],
].map(([x, z, angle, width]) => ({
  x,
  z,
  angle,
  width,
  y: healthHeight(x, z) || 0.045,
  building: x < 0 ? "AHS" : "BMH",
}));
// The terrace stair and the sloping foyer share the same landing.
export function healthHeight(x, z) {
  if (x < -38.2 || x > 54 || z < -358.09 || z > -298.7) return 0;
  if (z >= -328.14 && z <= -324.926 && x >= -19.32 && x < -17.788)
    return 0.029 + 0.631 * Math.min(1, (-17.788 - x) / 1.34);
  if (x >= -17.788 && x < -11.72 && z >= -328.14 && z <= -324.926) return 0.029;
  if (x >= -24.58 && x <= -18.39 - 0.0278 * (z + 358.056) && z < -318.566)
    return (
      0.045 +
      0.615 *
        Math.max(0, Math.min(1, (z + 348.14) / 10.184, (-318.566 - z) / 6.363))
    );
  return healthLocation(x, z) ? 0.045 : 0;
}
export function healthLocation(x, z) {
  if (x < -38.04 || x > 54 || z < -358.071 || z > -299.2) return "";
  if (
    x < -18.39 &&
    x > -24.511 &&
    z < -318.556 &&
    x <= -18.39 - 0.0278 * (z + 358.056)
  )
    return "Health Expansion · Promenade";
  if (onPlan(x, z, healthFoyer))
    return x < -17.235
      ? "Health Expansion · Foyer"
      : "Health Expansion · Atrium";
  if (onPlan(x, z, healthHall)) return "B.C. Matthews Hall · Main floor";
  return "";
}
