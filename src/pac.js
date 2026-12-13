import { axes } from "./plan.js";

// PAC's pool, main court and Red South stairs follow a diagonal grid.
// The stepped edges are the exterior faces of the Blender model, including
// the recess at Blue North and the setback between the two south doors.
export const pacFrame = axes(-97, -206, -0.754);
export const courtPoint = pacFrame.point;
export function pacWalls(walls) {
  const run = (...points) =>
    walls.poly(points.map(([u, v]) => courtPoint(u, v)));
  run(
    [-13.62, -75.18],
    [17.98, -75.18],
    [17.98, -35.51],
    [29.025, -35.51],
    [29.025, -32.794],
    [37.86, -32.794],
    [37.86, -32.48],
  );
  // The main lobby connects directly to the SLC atrium beneath its gallery.
  run(
    [37.86, -20.39],
    [37.86, -19.95],
    [48.65, -19.95],
    [48.65, 22.428],
    [38.222, 22.428],
    [38.222, 22.953],
    [38.222, 25.201],
    [38.222, 36.51],
    [21, 36.51],
    [21, 39.811],
    [-16, 39.811],
    [-16, 36.51],
    [-34.06, 36.51],
    [-34.06, 19.04],
    [-32.2, 19.04],
    [-32.2, -18.03],
    [-34.06, -18.03],
    [-34.06, -35.51],
    [-25.505, -35.51],
    [-25.505, -34.51],
    [-19.694, -34.51],
    [-19.694, -35.51],
    [-13.62, -35.51],
    [-13.62, -75.18],
  );
}
