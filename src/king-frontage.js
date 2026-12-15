import { kingStudent } from "./king-student.js";

const sections = [kingStudent];

// A section replaces only the rendered blocks. Keep the original outlines
// for the chart, street compiler and tree clearance.
export function kingFrontage(key, data, group, edges, details) {
  for (const build of sections) data = build(key, data, group, edges, details);
  return data;
}
