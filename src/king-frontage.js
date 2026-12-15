import { evolv1 } from "./evolv1.js";
import { factorySquare } from "./factory-square.js";
import { frederickStation } from "./frederick-station.js";
import { frederickCorners } from "./frederick-corners.js";
import { centralStop } from "./grt-central.js";
import { kingNorthShops } from "./king-north-shops.js";
import { kingStudent } from "./king-student.js";
import { kingUptown } from "./king-uptown.js";
import { kingSouth } from "./king-south.js";
import { kingWeber } from "./king-weber.js";

const sections = [factorySquare, kingStudent, kingSouth, kingWeber, kingUptown, kingNorthShops, evolv1];

// A section replaces only the rendered blocks. Keep the original outlines
// for the chart, street compiler and tree clearance.
export function kingFrontage(key, data, group, edges, details, road) {
  frederickCorners(key, road);
  if (key === "6_8") centralStop(group, edges, details, road);
  if (key === "7_10") frederickStation(group, edges);
  for (const build of sections) data = build(key, data, group, edges, details, road);
  return data;
}
