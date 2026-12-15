import { frederickLevel } from "./frederick-floor.js";
import { centralLevel } from "./grt-central-floor.js";
import { kingNorthPavement } from "./king-north-lots.js";
import { kingStudentLevel } from "./king-student-grade.js";
import { kingUptownLevel } from "./king-uptown-grade.js";
import { kingWeberLevel, weberPavement } from "./king-weber-grade.js";

export function kingFrontageLevel(x, z, height) {
  if (z > 4100) return frederickLevel(x, z);
  return centralLevel(x, z) ?? kingStudentLevel(x, z, height) ??
    kingWeberLevel(x, z) ?? kingUptownLevel(x, z, height);
}

export function kingFrontageLot(x, z) {
  if (z > 4100) return frederickLevel(x, z) !== undefined;
  return centralLevel(x, z) !== undefined || weberPavement(x, z) || kingNorthPavement(x, z);
}
