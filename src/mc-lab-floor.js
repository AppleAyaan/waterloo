import { axes } from "./plan.js";

// The two faces of an island share a power spine. +v faces the exit in
// the three MC 02 labs. The rear desk in 2061 sits inside the deeper bay.
// [left end, right end, centre of desk, seat count, occupied side]
const twin = (l, r, at, n) => [
  [l, r, at - 0.328, n, -1],
  [l, r, at + 0.328, n, 1],
];
export const secondLabs = [
  {
    number: "2063",
    y: 2.56,
    frame: axes(51.964, -92.791, 0),
    width: 7.65,
    depth: 12.278,
    computer: "iMac",
    desks: [
      ...twin(-2.525, 2.469, 2.273, 5),
      ...twin(-2.525, 2.469, 5.355, 5),
      ...twin(-2.525, 2.469, 8.437, 5),
    ],
    portals: [
      ["west", 48.7265, -80.5125, 0, 1.073, -1],
      ["east", 55.039, -80.7805, 0, 1.056, -1],
    ],
  },
  {
    number: "2062",
    y: 2.56,
    frame: axes(59.665, -92.791, 0),
    width: 7.514,
    depth: 12.011,
    computer: "iMac",
    desks: [
      ...twin(-2.389, 2.562, 2.315, 5),
      ...twin(-2.389, 2.562, 5.384, 5),
      ...twin(-2.389, 2.562, 8.453, 5),
    ],
    portals: [
      ["west", 57.033, -80.7805, 0, 1.056, 1],
      ["east", 62.306, -80.7805, 0, 1.074, -1],
      ["2063", 55.8485, -92.0465, Math.PI / 2, 0.923, 1],
    ],
  },
  {
    number: "2061",
    y: 2.56,
    frame: axes(67.409, -92.791, 0),
    width: 7.702,
    depth: 12.607,
    computer: "nettop",
    desks: [
      ...twin(-2.61, 2.462, 2.282, 5),
      ...twin(-2.61, 2.462, 5.373, 5),
      ...twin(-2.61, 2.462, 8.464, 5),
      [-1.063, 0.135, 12.373, 1, -1],
    ],
    portals: [
      ["west", 64.6745, -80.7805, 0, 1.073, 1],
      ["east", 69.215, -80.7805, 0, 1.056, 1],
    ],
  },
];

export function labSeats(room) {
  const positions = [];
  for (const [i, [l, r, z, n, side]] of room.desks.entries()) {
    for (let j = 0; j < n; j++) {
      const u = l + ((r - l) * (j + 0.5)) / n,
        v = z + side * 0.577;
      const [x, w] = room.frame.point(u, v);
      const seat = {
        id: "MC/" + room.number + "/" + i + "/" + j,
        x,
        z: w,
        y: room.y + 0.467,
        angle: room.frame.angle + (side > 0 ? Math.PI : 0),
        u,
        v,
        desk: z,
        side,
      };
      if (j === 0 || j === n - 1) {
        const aisle = j === 0 ? l - 0.474 : r + 0.474;
        seat.approach = [...room.frame.point(aisle, v), room.y];
      }
      positions.push(seat);
    }
  }
  return positions;
}
