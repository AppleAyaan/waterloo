import { textures as t } from "./build.js";
import { planWalls } from "./plan-walk.js";
import { residencePlaques } from "./south-courts.js";
import { layers, plaques } from "./uwp-towers-walls.js";

export function towerApproaches(b, p) {
  planWalls(b.walls, layers);
  residencePlaques(b, plaques);
  // Paired front walks meet the loop and pass behind the parking aisle.
  const walk = (points, width, y = 0.038) => p.stripe(points, width, t.path, y);
  // prettier-ignore
  {
    walk([[583.91,315.46],[585.51,322.06],[588.34,333.82]],3.15);
    walk([[588.06,332.46],[605.97,328.67],[619.11,331.44],[620.2,336.45]],2.35,.046);
    walk([[600.03,312.71],[605.97,328.67]],2.311);
    walk([[662.32,372.62],[663.29,377.27],[662.71,380.03]],3.12);
    walk([[614.29,361.77],[621.97,362.17],[629.25,364.41],[641.37,361.48],[645.94,378.65]],2.38);
    walk([[621.84,360.96],[622.49,364.12]],2.96,.046);
    walk([[641.37,361.48],[639.82,353.69],[640.09,347.55],[646.57,345.64]],2.25,.031);
  }
}
