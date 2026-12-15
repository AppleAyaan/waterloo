import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const medicalSite = axes(-3083.19, 2278.53, 0.1916);

// The east wing of 435 replaced a parking aisle. The new walk curves
// round the planting beds from the Boardwalk sidewalk to the forecourt.
export function boardwalkMedicalTile(key, data) {
  if (key !== "-8_5") return data;
  const r = data.r.map((row) => {
    if (wayID(row) !== 2969148803) return row;
    const walk = [7];
    for (const [u, v] of [
      [-22.12, 22.72], [-25.1, 22.72], [-29.3, 21.21], [-32, 21.1],
      [-35.9, 22.15], [-38.4, 22.08], [-40.6, 21.3], [-43.3, 19.33],
      [-45.7, 18.61], [-48.5, 18.68], [-53.6, 19.18],
    ]) {
      const [x, z] = medicalSite.point(u, v);
      walk.push((x + 3200) * 10, (z - 2000) * 10);
    }
    return walk;
  });
  return { ...data, r };
}
