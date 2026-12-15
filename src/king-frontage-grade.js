import { frederickLevel } from "./frederick-floor.js";
import { kingNorthPavement } from "./king-north-lots.js";
import { kingStudentLevel } from "./king-student-grade.js";
import { kingUptownLevel } from "./king-uptown-grade.js";
import { kingWeberLevel, weberPavement } from "./king-weber-grade.js";

export function kingFrontageLevel(x, z, height) {
  if (z > 4100) return frederickLevel(x, z);
  return kingStudentLevel(x, z, height) ?? kingWeberLevel(x, z) ?? kingUptownLevel(x, z, height);
}

export function kingFrontageLot(x, z) {
  if (z > 4100) return frederickLevel(x, z) !== undefined;
  if (x > -7 && x < 2 && z > 1199 && z < 1205) return true;
  return weberPavement(x, z) || kingNorthPavement(x, z);
}
