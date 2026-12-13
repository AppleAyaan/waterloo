import { axes } from "./plan.js";

// MC 01. Page X increases toward the Rock Garden. The two room fronts
// face opposite ways. In each room +v runs away from the chalkboard,
// and u measures across each writing surface.
export const first = -1.274;
export const firstClasses = [
  {
    number: "1056",
    y: first,
    frame: axes(47.8615, -115.66, Math.PI),
    width: 12.691,
    depth: 10.23,
    rows: [2.142, 3.051, 3.96, 4.869, 5.778, 6.687, 7.596, 8.505],
    banks: [
      [-5.159, -0.583, 6],
      [0.583, 5.159, 6],
    ],
    chair: 0.425,
    loose: true,
    lights: [
      [-4.25, -1.42, 1.42, 4.25],
      [1.549, 3.935, 6.324, 8.715],
    ],
  },
  {
    number: "1085",
    y: first,
    frame: axes(63.5725, -92.788, 0),
    width: 17.849,
    depth: 13.12,
    rows: [2.542, 3.465, 4.388, 5.311, 6.234, 7.157, 8.08, 9.003],
    banks: [
      [-7.63, -5.034, 4],
      [-3.724, 3.724, 12],
      [5.034, 7.63, 4],
    ],
    chair: 0.403,
    // Preserve the two unobstructed front work positions between the aisles.
    free: [
      [0, 1, 0],
      [0, 1, 11],
    ],
    lights: [
      [-7.019, -4.204, -1.402, 1.402, 4.204, 7.019],
      [1.406, 3.784, 6.162, 8.54, 10.918],
    ],
  },
];

export function classDoor(room, side, x, z, angle, width, hinge, swing = 1) {
  return {
    name: room.number + " " + side,
    classroom: room.number,
    storey: room.number[0],
    building: "MC",
    internal: true,
    y: room.y,
    x,
    z,
    angle,
    width,
    clear: width - 0.108,
    swing,
    single: !!hinge,
    hinge,
  };
}

export const firstTeachingDoors = [
  classDoor(firstClasses[0], "west", 46.55, -125.958, Math.PI, 1.073, 1),
  classDoor(firstClasses[0], "east", 53.117, -125.958, Math.PI, 1.056, -1),
  classDoor(firstClasses[1], "west", 59.1695, -80.424, 0, 2.027),
  classDoor(firstClasses[1], "east", 68.0005, -80.424, 0, 2.009),
];

export const classrooms = firstClasses;

export function classAt(x, z, y) {
  if (x < 19 || x > 99 || z < -151 || z > -54) return;
  for (const room of classrooms) {
    if (Math.abs(y - room.y) > 0.58) continue;
    const [u, v] = room.frame.local(x, z);
    if (Math.abs(u) < room.width / 2 && v >= 0 && v <= room.depth) return room;
  }
}

export function roomSeats(room) {
  const seats = [];
  for (const [r, v] of room.rows.entries()) {
    for (const [i, [a, b, n]] of room.banks.entries()) {
      for (let j = 0; j < n; j++) {
        if (
          room.free?.some(
            ([row, bank, k]) => row === r && bank === i && k === j,
          )
        )
          continue;
        const u = a + ((b - a) * (j + 0.5)) / n;
        const [x, z] = room.frame.point(u, v + room.chair);
        const seat = {
          id: "MC/" + room.number + "/" + r + "/" + i + "/" + j,
          x,
          z,
          y: room.y + 0.467,
          angle: room.frame.angle + Math.PI,
          u,
          v: v + room.chair,
        };
        if (j === 0 || j === n - 1) {
          const side = j === 0 ? a - 0.539 : b + 0.539;
          seat.approach = [...room.frame.point(side, seat.v), room.y];
        }
        seats.push(seat);
      }
    }
  }
  return seats;
}

// Only the seats beside a real aisle have a safe stand-up position.
// Keep that point on the approach side of the same desk after leaving.
export function mcSeatNear(x, z, y) {
  const room = classAt(x, z, y);
  if (!room) return;
  let match,
    closest = 0.59 ** 2;
  for (const seat of (room.ends ??= roomSeats(room).filter(
    (s) => s.approach,
  ))) {
    const [u, v] = seat.approach,
      d = (u - x) ** 2 + (v - z) ** 2;
    if (d < closest) {
      match = seat;
      closest = d;
    }
  }
  return match;
}
