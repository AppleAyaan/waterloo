import { theatreSeats, third } from "./engineering-theatres-floor.js";

import { upperSeats } from "./engineering-upper-floor.js";

const seats = [theatreSeats, ...upperSeats].map((a) =>
  a.filter((c) => c.approach),
);

export function engineeringSeatNear(x, z, y) {
  if (x < 410 || x > 433 || z < -73 || z > 14) return;
  const row = Math.round((y - third.level) / 4.37);
  if (row < 0 || row > 2) return;
  let nearest = 0.407 ** 2,
    seat;
  for (const chair of seats[row]) {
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
