import { trimTile } from "./city-overlap.js";

// Keep the source footprints on the map. Trim only the replacements in
// the 3D city, matching the first vertex in the original decimetre data.
export function kingTile(key, data) {
  if (key !== "3_3") return data;
  return trimTile(key, data, {
    buildings: [
      [1290.1, 1468.1], // Harmony
      [1281, 1472.7], // McCabe's
      [1304.7, 1481], // Button Factory
      [1264.2, 1488.7], // Uptown Parkade
      [1280.2, 1525.7], // Royal Bank
    ],
    roads: [[1325.7, 1556.6]], // Willis Way east of King
  });
}
