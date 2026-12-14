import { trimTile } from "./city-overlap.js";

// Keep the source footprints on the map. Trim only the replacements in
// the 3D city, matching the first vertex in the original decimetre data.
export function kingTile(key, data) {
  if (key !== "3_3") return data;
  return trimTile(key, data, {
    buildings: [
      [1318.9, 1381.4], // Commercial Block, 2–10 King Street South
      [1316.9, 1388.6],
      [1315.1, 1395.3],
      [1313.2, 1402.2],
      [1310.8, 1410.9], // Central Block
      [1306.5, 1426.5], // 22 King
      [1303.1, 1439.3],
      [1300.8, 1447.4],
      [1298.8, 1454.8], // Letter Block
      [1290.1, 1468.1], // Harmony
      [1281, 1472.7], // McCabe's
      [1304.7, 1481], // Button Factory
      [1264.2, 1488.7], // Uptown Parkade
      [1280.2, 1525.7], // Royal Bank
    ],
    roads: [[1325.7, 1556.6]], // Willis Way east of King
  });
}
