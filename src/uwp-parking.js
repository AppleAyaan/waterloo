import { parkOnSlope } from "./parking-grade.js";

// First divider at the aisle, direction along the row, bay width,
// number of stalls, signed depth (the shallow row is parallel parking).
export const uwpRows = {
  rail: [468.05, 240.95, -1.124, 2.642, 36, 5.526],
  parallel: [476.08, 240.48, -1.124, 6.04, 14, -2.352],
  laurel: [478.28, 226.58, 0.451, 2.659, 9, 5.457],
  wilmot: [549.18, 202.62, 0.147, 2.666, 6, 5.503],
  centre: [582.31, 269.71, -1.371, 2.724, 13, 5.75],
  visitor: [664.98, 199.59, -1.565, 2.742, 6, -6.102],
  commons: [551.73, 312.32, 0.2, 2.688, 11, 5.746],
};

export function bayPoint([x, z, a, w], i, d) {
  return [
    x + i * w * Math.cos(a) + d * Math.sin(a),
    z - i * w * Math.sin(a) + d * Math.cos(a),
  ];
}

const silver = 0xacb3b7,
  black = 0x22252b,
  red = 0x9c252e,
  pearl = 0xdcdedb,
  navy = 0x293a55,
  teal = 0x366162,
  grey = 0x53585e;

// Vehicle locations are chosen from the two aerial views. Leave open
// bays around the visitor signs and alongside the accessible parking.
const active = {
  rail: [
    [0, 1, black],
    [1, 0, red],
    [3, 0, grey],
    [4, 1, navy],
    [6, 0, pearl],
    [10, 1, silver],
    [12, 0, grey],
    [14, 0, teal],
    [15, 1, pearl],
    [17, 1, pearl],
    [18, 0, black],
    [21, 0, navy],
    [22, 1, silver],
    [23, 0, black],
    [24, 1, pearl],
    [26, 0, red],
    [28, 0, silver],
    [31, 1, grey],
    [34, 0, black],
  ],
  parallel: [
    [0, 0, pearl],
    [2, 1, pearl],
    [3, 0, grey],
    [5, 1, black],
    [6, 0, silver],
    [9, 0, navy],
    [11, 1, black],
    [13, 0, red],
  ],
  laurel: [
    [0, 0, pearl],
    [1, 0, silver],
    [2, 0, red],
    [3, 1, black],
    [4, 0, pearl],
    [7, 1, grey],
  ],
  wilmot: [
    [0, 1, silver],
    [1, 0, black],
    [2, 0, pearl],
    [4, 0, red],
    [5, 1, grey],
  ],
  centre: [
    [0, 1, grey],
    [1, 0, navy],
    [2, 0, black],
    [6, 0, grey],
    [7, 1, pearl],
    [8, 0, pearl],
    [10, 1, silver],
    [11, 0, black],
  ],
  visitor: [
    [2, 1, black],
    [3, 0, pearl],
  ],
  commons: [
    [0, 0, grey],
    [2, 1, silver],
    [3, 0, black],
    [5, 0, pearl],
    [8, 0, teal],
    [10, 1, pearl],
  ],
};

export function uwpBays() {
  const bays = [[], []];
  for (const [name, occupied] of Object.entries(active)) {
    const row = uwpRows[name];
    for (const [i, body, colour] of occupied) {
      const [x, z] = bayPoint(row, i + 0.5, row[5] * 0.5);
      const a = name === "parallel" ? row[2] + Math.PI * 0.5 : row[2];
      parkOnSlope(bays, body, x, z, a + (i % 3 === 1 ? Math.PI : 0), colour);
    }
  }
  return bays;
}
