import { textures as t } from "./build.js";
import { planWalls } from "./plan-walk.js";
import { layers, plaques } from "./south-courts-walls.js";

// Each court is laid out in metres parallel to the common long wing.
// The low brick entries and the courtyard returns have different setbacks.
const c = Math.cos(0.20965);
const s = Math.sin(0.20965);
export const waterloo = (u, v) => [613 + c * u + s * v, 429 - s * u + c * v];
export const woolwich = (u, v) => [738 + c * u + s * v, 413 - s * u + c * v];

export function residencePlaques(b, panels) {
  for (const [name, x, y, z, a] of panels)
    b.panel(
      x,
      y,
      z,
      0.86,
      0.49,
      a,
      (g, w, h) => {
        g.fillStyle = "#20242e";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#f2d275";
        g.font = "bold 22px Arial";
        g.fillText("UW PLACE", 7, 0.27 * h, w * 0.76);
        g.fillStyle = "#faf6ea";
        g.font = "bold 40px Arial";
        const [building, side] = name.split(" ");
        g.fillText(building, 7, 0.58 * h, w * 0.94);
        g.font = "bold 28px Arial";
        g.fillText(
          side === "Hall" ? side : "Court " + side,
          7,
          0.86 * h,
          w * 0.9,
        );
      },
      226,
    );
}

export function southCourts(b, p) {
  planWalls(b.walls, layers);
  residencePlaques(b, plaques);
  const walk = (frame, points, width, y) =>
    p.stripe(
      points.map(([u, v]) => frame(u, v)),
      width,
      t.path,
      y,
    );
  // The south pair of pavilions open onto their own small parking pads.
  // The diagonal links meet inside the courts, away from the stair returns.
  // prettier-ignore
  {
    walk(waterloo, [[-19.38,-37.86],[-19.38,-41.93]],4.01,.052);
    walk(waterloo, [[23,38.9],[23,42.1],[33,42.1],[39.58,41.18]],2.88,.052);
    walk(waterloo, [[40.2,-16.2],[17.83,-16.2],[6,-16.66],[-6.24,-22.2],[-7.1,-28.61]],2.22,.041);
    walk(waterloo, [[15.82,-31.91],[15.82,-16.17]],2.23,.032);
    walk(waterloo, [[6,-16.7],[3.75,-7.15],[3.48,8.47],[3.81,15.83],[-6.09,22.15],[-14.3,27.71],[-14.42,34.22]],2.39,.051);
    walk(waterloo, [[3.81,15.83],[12,23.68],[18.54,23.68]],2.31,.038);
    walk(woolwich, [[39.29,-21.31],[45.73,-21.31],[48.66,-22.7],[55.1,-23.14]],2.79,.052);
    walk(woolwich, [[-31.07,29.71],[-31.07,33.38],[-39.56,33.38],[-39.56,16.12]],2.42,.052);
    walk(woolwich, [[-39.56,33.38],[-55.81,32.71]],2.5,.042);
    walk(woolwich, [[-20.91,-36.31],[-20.71,-15.4],[-18.63,-7.56],[-13.1,.67],[-4.7,3.71],[6.2,4.41],[13.98,3.32],[19.12,-1.91],[26.76,-12.48],[26.76,-16.64]],2.51,.041);
    walk(woolwich, [[-13.1,.67],[-20.41,6.13],[-26.18,10.02],[-28.47,10.02]],2.24,.031);
    walk(woolwich, [[13.98,3.32],[23.09,10.83],[33.81,12.84]],2.34,.031);
  }
}
