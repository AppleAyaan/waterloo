import { trimTile } from "./city-overlap.js";

// First survey point of each entry in campus.json. Keep the footprint
// on the map and let the surveyed wall chains handle collision.
const plots = new Map([
  [755.13, -364.79], // 333
  [819.21, -347.52], // 330
  [757.09, -338.23], // 325B
  [832.93, -331.7], // 326
  [785.97, -315.1], // 325A
  [832.45, -314.53], // 322
  [821.41, -297.94], // 318
  [764.92, -253.44], // 321
  [839.77, -206.02], // 308
  [762.38, -245.23], // 295B
  [763.5, -189.49], // 295A
  [865.5, -214.26], // 114 Hickory
  [819.09, -174.99], // 280
]);

export function lesterSite([[x, z]]) {
  return plots.get(x) === z;
}

// The other six north properties straddle the streamed city tile seams.
// Use the same source keys as the trim at Hickory on the neighbouring tile.
// prettier-ignore
const overlap = {
  "1_-1": {
    buildings: [[783,-399.5],[778.7,-384.3]],
  },
  "2_-1": {
    buildings: [[831.4,-393.9],[838.4,-378.3],[830.1,-363.3]],
    areas: [[835,-400]],
  },
  "2_-2": {
    buildings: [[833.6,-429.1]],
    areas: [[835.1,-429.4]],
    roads: [[842.7,-445.4]],
  },
};

export function lesterTile(key, data) {
  if (!overlap[key]) return data;
  const tile = trimTile(key, data, overlap[key]);
  if (key !== "2_-2") return tile;
  // The city footway continues beyond the new sidewalk east of 350.
  return {
    ...tile,
    r: tile.r.map((r) =>
      r[0] === 7 && r[1] === 42 && r[2] === 3645
        ? [r[0], 607, 3645, ...r.slice(5)]
        : r,
    ),
  };
}
