import { loungeSeat } from "./lazaridis-lounge.js";
import { galleryChairs } from "./lazaridis-atrium.js";
import { caseChairs } from "./lazaridis-teaching.js";
import { laz } from "./laurier.js";
import { cafeStools, cafeTables } from "./lazaridis-cafe.js";

function places() {
  const seats = [];
  function chair(u, v, y, angle, a, b, floor = 0.08) {
    const [x, z] = laz.point(u, v);
    seats.push({
      id: "LAZ/" + seats.length,
      x,
      z,
      y,
      angle: laz.angle + angle,
      approach: [...laz.point(a, b), floor],
    });
  }
  for (const [u, v] of cafeTables) {
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) * Math.PI) / 2;
      const x = Math.sin(a),
        z = Math.cos(a);
      chair(
        u + 0.79 * x,
        v + 0.79 * z,
        0.54,
        a + Math.PI,
        u + 1.45 * x,
        v + 1.45 * z,
      );
    }
  }
  for (const [u, v, angle] of cafeStools)
    chair(
      u,
      v,
      0.801,
      angle,
      u - 0.707 * Math.sin(angle),
      v - 0.707 * Math.cos(angle),
    );
  for (const k of [-1, 1])
    for (const v of [22.82, 23.86, 24.9])
      chair(
        27.74 + k * 0.987,
        v,
        0.54,
        (-k * Math.PI) / 2,
        27.74 + k * 1.73,
        v,
      );
  caseChairs(chair);
  galleryChairs(chair);
  loungeSeat(chair);
  return seats;
}

let seats;
export function lazSeatNear(x, z, y) {
  if (x < 1206 || x > 1303 || z < 88 || z > 153) return;
  seats ??= places();
  let nearest = 0.472 ** 2,
    seat;
  for (const chair of seats) {
    const [u, v, h] = chair.approach;
    if (Math.abs(y - h) > 0.18) continue;
    const distance = (x - u) ** 2 + (z - v) ** 2;
    if (distance < nearest) {
      nearest = distance;
      seat = chair;
    }
  }
  return seat;
}
