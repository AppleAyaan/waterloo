import { trimTile } from "./city-overlap.js";

// Keep the tile chart and surrounding residential blocks. Old Post Road,
// the Village walk and the divided street now join the campus paving.
export function westmountTile(key, data) {
  if (key === "-1_1") {
    // Both southern sidewalks leave the sloped crossing at Z 500.
    // The tile stores local decimetres from (−400, 400).
    return {
      ...data,
      r: data.r.map((r) => {
        if (r[0] !== 7) return r;
        if (r.at(-2) === 322 && r.at(-1) === 741)
          return [...r.slice(0, -2), 480, 1000];
        if (r.at(-2) === 582 && r.at(-1) === 620)
          return [...r.slice(0, -2), 808, 1000];
        return r;
      }),
    };
  }
  if (key !== "-2_-1") return data;
  return trimTile(key, data, {
    roads: [
      [-780.5, -39.9],
      [-788, -129.5],
      [-655.9, -104.2],
      [-569.7, -79.3],
    ],
  });
}
