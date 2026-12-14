import { trimTile } from "./city-overlap.js";
import { tileSize } from "./city-plan.js";
import { inUptown } from "./uptown-floor.js";

// Keep the OSM plan for the atlas. The buildings, lot outlines and
// services within this parcel now have their own ground and walls.
const overlap = {
  "2_3": {
    buildings: [
      [1199.3, 1550],
      [1098.8, 1421.6],
      [1149.5, 1553.1],
      [1161.3, 1343.2],
      [1122.8, 1343.4],
      [1058.6, 1377.9],
    ],
    areas: [
      [1144.1, 1600],
      [1156.6, 1567.3],
      [1051, 1407.6],
      [1062.1, 1347.6],
    ],
  },
  "2_4": {
    buildings: [[1188.5, 1629.8]],
    areas: [
      [1064, 1605.3],
      [1155.5, 1600],
      [1136.2, 1668.8],
    ],
  },
  "3_3": {},
  "3_4": {},
};

export function townSquareTile(key, raw) {
  if (!overlap[key]) return raw;
  const data = trimTile(key, raw, overlap[key]);
  const [x, z] = key.split("_").map((v) => +v * tileSize);
  const roads = [];
  for (const row of data.r) {
    if (row[0] < 3 || row[0] > 7) {
      roads.push(row);
      continue;
    }
    // A service lane or footway can continue outside the site. Discard
    // only the run through the parcel and preserve the external segments.
    let run;
    for (let j = 1; j + 3 < row.length; j += 2) {
      const midX = x + (row[j] + row[j + 2]) / 20;
      const midZ = z + (row[j + 1] + row[j + 3]) / 20;
      if (inUptown(midX, midZ)) {
        run = undefined;
      } else {
        if (!run) {
          run = [row[0], row[j], row[j + 1]];
          roads.push(run);
        }
        run.push(row[j + 2], row[j + 3]);
      }
    }
  }
  return { ...data, r: roads };
}
