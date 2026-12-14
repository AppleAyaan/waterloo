import { textures as t } from "./build.js";
import { planWalls } from "./plan-walk.js";
import { towerFrame } from "./uwp-floor.js";
import { layers } from "./uwp-towers-walls.js";

export function towerApproaches(b, p) {
  const { point } = towerFrame;
  planWalls(b.walls, layers, point);
  const walk = (points, width, y = 0.038) =>
    p.stripe(
      points.map(([u, v]) => point(u, v)),
      width,
      t.path,
      y,
    );

  // Match the feet of the three concrete ramps. The Beck asphalt walk
  // ends at the edge of the parking aisle beside the curved tree island.
  // prettier-ignore
  {
    walk([[-.579,-31.35],[-.387,-24.558],[-.101,-21.58]],2.874);
    walk([[14.227,-14.317],[18.249,-13.835],[30.524,-8.391],[30.546,-7.797]],2.35,.046);
    walk([[15.756,-30.684],[18.249,-13.835]],2.311);
    walk([[19.498,20.272],[27.031,23.46],[33.581,25.967],[46.045,25.624],[46.947,43.922]],2.38);
    walk([[46.045,25.624],[46.045,21.1]],2.25,.031);
    walk([[45.49,14.822],[47.692,11.733],[54.429,11.213]],2.25,.031);
  }
}
