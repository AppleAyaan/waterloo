import { southGrade } from "./south-grade.js";
import { dweGrade } from "./dwe-grade.js";
import { e2Grade } from "./e2-grade.js";
import { eastGrade } from "./east-grade.js";

// The bend at Pollock crosses all four ground meshes. Keep its poured
// edges and street furniture on the same survey as the pavement below.
export function ringGrade(x, z) {
  return southGrade(x, z) ?? dweGrade(x, z) ?? e2Grade(x, z) ?? eastGrade(x, z);
}
