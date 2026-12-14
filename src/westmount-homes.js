import { oldPostTrees } from "./old-post-planting.js";
import { frame, post } from "./north-fixtures.js";
import { planWalls } from "./plan-walk.js";
import { models } from "./model-list.js";
import { layers as courts } from "./old-post-walls.js";

const footprints = new Set([-616.81, -647.05, -609.71, -607.7, -597.69]);
export function privateHouse(outline) {
  return footprints.has(outline[0][0]);
}

// The two Old Post approaches have slender brown visitor plates.
function visitorPlate(b, x, z, a) {
  const at = frame(x, z, a);
  b.pole(x, 1.12, z, 0.035, 2.285, 0x777b75);
  post(b, x, z, 0.048, 2.24, 0);
  const [u, v] = at(0, 0.046);
  b.box(u, 1.822, v, 0.339, 0.956, 0.034, 0x49362e, a);
  const [X, Z] = at(0, 0.068);
  b.panel(
    X,
    1.822,
    Z,
    0.326,
    0.941,
    a,
    (g, w, h) => {
      g.fillStyle = "#442f26";
      g.fillRect(0, 0, w, h);
      g.lineWidth = 2;
      g.strokeStyle = "#ead8c1";
      for (const y of [0.011, 0.511])
        g.strokeRect(w * 0.036, y * h, w * 0.928, h * 0.476);
      g.fillStyle = "#fff7ed";
      g.textAlign = "center";
      g.textBaseline = "middle";
      function label(text, y, size) {
        g.font = "bold " + w * size + "px Arial";
        g.fillText(text, w * 0.5, h * y, w * 0.84);
      }
      label("VISITOR", 0.129, 0.214);
      label("PARKING", 0.217, 0.214);
      label("←", 0.367, 0.484);
      label("PRIVATE", 0.606, 0.207);
      label("NO", 0.706, 0.244);
      label("PUBLIC", 0.804, 0.197);
      label("PARKING", 0.888, 0.193);
    },
    154,
  );
}

export function westmountHouses(b, data) {
  const [x, z] = models.OldPost;
  data.trees.push(...oldPostTrees);
  planWalls(b.walls, courts, (u, v) => [x + u, z + v]);
  visitorPlate(b, -691.509, -24.482, -2.94);
  visitorPlate(b, -662.068, -42.617, -2.148);
}
