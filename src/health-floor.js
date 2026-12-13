import { expDoors, expLevel, expLocation } from "./exp-floor.js";
import { healthGrade } from "./health-grade.js";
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
export const healthHall = [
  ...north,
  ...east.slice().reverse(),
  ...south.slice().reverse(),
];
const { PI } = Math;

export const healthDoors = [
  ...expDoors,
  ...[
    [35.591, -302.994, 0.002, 2.355],
    [32.658, -340.959, 2.389, 2.478],
  ].map(([x, z, angle, width]) => ({
    x,
    z,
    angle,
    width,
    y: 0.045,
    building: "BMH",
  })),
];
export function healthHeight(x, z, y = 0) {
  const exp = expLevel(x, z, y);
  if (exp !== undefined) return exp;
  if (x > -15 && z > -342.34 && z < -300 && onPlan(x, z, healthHall))
    return 0.045;
  return healthGrade(x, z) ?? 0;
}
export function healthLocation(x, z, y = 0) {
  if (x < -60 || x > 54 || z < -360 || z > -298.7) return "";
  return (
    expLocation(x, z, y) ||
    (onPlan(x, z, healthHall) ? "B.C. Matthews Hall · Main floor" : "")
  );
}
