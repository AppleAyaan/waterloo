import { kingStudent } from "./king-student.js";
import { kingUptown } from "./king-uptown.js";
import { kingSouth } from "./king-south.js";

const sections = [kingStudent, kingUptown, kingSouth];

// A section replaces only the rendered blocks. Keep the original outlines
// for the chart, street compiler and tree clearance.
export function kingFrontage(key, data, group, edges, details) {
  for (const build of sections) data = build(key, data, group, edges, details);
  return data;
}
