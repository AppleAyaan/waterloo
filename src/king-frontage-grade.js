import { kingNorthPavement } from "./king-north-lots.js";
import { kingStudentLevel } from "./king-student-grade.js";
import { kingUptownLevel } from "./king-uptown-grade.js";
import { kingWeberLevel, weberPavement } from "./king-weber-grade.js";

export function kingFrontageLevel(x, z, height) {
  return kingStudentLevel(x, z, height) ?? kingWeberLevel(x, z) ?? kingUptownLevel(x, z, height);
}

export function kingFrontageLot(x, z) {
  return weberPavement(x, z) || kingNorthPavement(x, z);
}
