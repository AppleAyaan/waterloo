import { trimTile } from "./city-overlap.js";

// Retain the source outlines on the map. The duplicated canopy boxes,
// driveways and crosswalks are superseded in the 3D scene only.
export function columbiaTile(key, data) {
  if (key === "1_-2") {
    return trimTile(key, data, {
      buildings: [
        [568.3, -548.7],
        [656.5, -542.2],
        [720.5, -491.5],
        [645.2, -477.6],
        [616.2, -474.1],
        [635.8, -498.6],
      ],
      areas: [
        [665.9, -538.1],
        [604, -519.9],
        [499.8, -540.7],
        [470.9, -567.5],
      ],
      roads: [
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
