// The third floor and the upper teaching floors are drawn with the Rock
// Garden on the right. Register 3084B against the stair at (35.71,-75.28).
import { axes } from "./plan.js";
export const mcGrid = axes(60.38, -101.58, -Math.PI / 2);
export const third = 6.34;
export const mcRoom = (u, v, angle = 0) =>
  axes(...mcGrid.point(u, v), mcGrid.angle + angle);
export const fourth = 10.16;
