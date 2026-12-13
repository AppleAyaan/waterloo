import { axes } from "./plan.js";
import { eastGrade } from "./east-grade.js";

export const pizzaPlot = axes(750.8, 197.5, 0.2165);
export const pizzaFloor = 5.65;
export const pizzaAprons = [
  [4.11, 6.96],
  [13.23, 16.14],
];

export function entryHeight(plot, u, v, floor, length) {
  const grade = (eastGrade(...plot.point(u, -length)) ?? 0) + 0.053;
  return floor + ((floor - grade) * Math.min(v, 0)) / length;
}

// Shared local coordinates with UniversityResidences.blend. The apartment
// lobby and the smaller retail unit open through two separate door pairs.
export function retailLevel(x, z, h) {
  if (x >= 749 && x <= 772 && z >= 190 && z <= 208) {
    const [u, v] = pizzaPlot.local(x, z);
    if (u >= 0.95 && u <= 17.32 && v >= 0 && v <= 9.73) return pizzaFloor;
    if (v >= -3.16 && v < 0 && pizzaAprons.some(([l, r]) => u >= l && u <= r))
      return entryHeight(pizzaPlot, u, v, pizzaFloor, 3.16);
  }
}
export function retailRoom(x, z, h) {
  if (x >= 749 && x <= 772 && z >= 190 && z <= 208) {
    const [u, v] = pizzaPlot.local(x, z);
    if (u >= 0.95 && u <= 17.32 && v >= 0 && v <= 9.73)
      return u > 8.37 ? "Pizza Depot" : "131 University Avenue West";
  }
}
