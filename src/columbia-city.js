import { trimTile } from "./city-overlap.js";

// Retain the source outlines on the map. The duplicated canopy boxes,
// driveways and crosswalks are superseded in the 3D scene only.
export function columbiaTile(key, data) {
  if (key === "1_-2") {
    return trimTile(key, data, {
      buildings: [
        [748, -509.5],
        [780.4, -510],
        [743, -424.5],
        [764.4, -425.7],
        [781.3, -425.7],
        [568.3, -548.7],
        [656.5, -542.2],
        [720.5, -491.5],
        [645.2, -477.6],
        [616.2, -474.1],
        [635.8, -498.6],
      ],
      areas: [
        [751.6, -511.1],
        [665.9, -538.1],
        [604, -519.9],
        [499.8, -540.7],
        [470.9, -567.5],
      ],
      roads: [
        [760.7, -516.1],
        [742.4, -516.1],
        [569.6, -502.5],
        [506, -593],
        [518.8, -514],
        [520.9, -532.4],
        [724.4, -446.5],
        [725.8, -535.7],
        [692.1, -535.9],
        [709.2, -535.8],
        [631.1, -512.4],
        [593.3, -561],
        [798.3, -446],
        [795.4, -513.1],
        [607.5, -459.9],
        [582.8, -469.3],
        [660.9, -436.5],
        [790.4, -435.8],
        [602.6, -468.1],
        [607.7, -458.4],
        [672.9, -447],
        [604, -460.8],
        [654.3, -447.2],
        [653.7, -480.3],
        [619.2, -480.1],
        [628.7, -477.7],
        [638, -477.6],
        [611.4, -494.7],
        [635.9, -494.5],
        [653.2, -467.1],
        [628.6, -480.3],
        [628.9, -470.5],
        [637.8, -480.4],
        [638.1, -470.4],
      ],
    });
  }
  if (key !== "2_-2") return data;
  // Retain the continuation at 830.8,−454.8 and replace the footpath
  // that used to climb straight through the commercial block.
  data = trimTile(key, data, {
    buildings: [
      [898.2, -504.6],
      [898.8, -542.8],
      [865.8, -543.1],
      [823.4, -543.5],
      [841, -482.9],
      [878.1, -543],
      [844.5, -543.3],
    ],
    roads: [
      [830.8, -469.8],
      [830.7, -482.9],
      [830.8, -463.2],
      [830.8, -454.8, (r) => r[3] === 308],
    ],
  });
  return {
    ...data,
    r: data.r.map((r) => {
      // Local decimetres from 800,−800. Join the old centreline and
      // both footways to the east end of the measured Lester approach.
      if (r[1] === 1632 && r[2] === 3568) return [...r.slice(0, -2), 607, 3550];
      if (r[1] === 308 && r[2] === 3452 && r[3] === 600)
        return [r[0], 607, 3460, ...r.slice(5)];
      if (r[1] === 42 && r[2] === 3645) return [r[0], 607, 3642, ...r.slice(5)];
      return r;
    }),
  };
}
