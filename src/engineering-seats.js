import { theatreSeats, third } from "./engineering-theatres-floor.js";

export function engineeringSeatNear(x, z, y) {
  if (
    x < 410 ||
    x > 433 ||
    z < -71 ||
    z > -33 ||
    Math.abs(y - third.level - 0.4) > 0.59
  )
    return;
  let nearest = 0.407 ** 2,
    seat;
  for (const chair of theatreSeats) {
    if (!chair.approach) continue;
    const [u, v, h] = chair.approach;
    if (Math.abs(y - h) > 0.174) continue;
    const d = (x - u) ** 2 + (z - v) ** 2;
    if (d < nearest) {
      nearest = d;
      seat = chair;
    }
  }
  return seat;
}
