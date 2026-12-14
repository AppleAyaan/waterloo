// Waterloo spring 2024 orthophoto, in Davis metres. The four break lines
// wander independently. In particular the trail moves away from the road
// at the bus terminal, the three refuges and the drive beside Molly's.
// z, west edge of the trail, east edge of the trail, west gutter, east gutter.
// prettier-ignore
export const phillipProfile = [
 [-397.53,582.71,585.41,585.74,599.21],
 [-388.97,582.97,585.83,586.19,599.46],
 [-368.7,583.39,586.55,587.3,600.12],
 [-348.0,583.91,587.13,587.86,600.87],
 [-323.5,584.77,587.94,588.61,601.52],
 [-301.32,585.39,588.53,589.41,602.36],
 [-296.15,585.55,588.65,589.59,602.51],
 [-277.482,586.18,589.29,589.483,603.12],
 [-268.94,586.44,589.61,590.19,603.39],
 [-260.236,586.73,589.93,590.781,603.68],
 [-242.16,587.24,590.44,591.45,604.23],
 [-219.31,588.11,591.11,592.04,605.02],
 [-211.69,588.29,591.44,592.23,605.23],
 [-208.54,588.514,590.917,592.37,605.35],
 [-201.09,588.073,591.602,592.64,605.61],
 [-198.742,588.31,591.72,592.74,605.71],
 [-185.04,588.98,592.03,593.24,606.23],
 [-171.196,589.86,593.12,593.86,606.68],
 [-169.524,590.03,593.25,593.96,606.72],
 [-155.42,590.47,593.69,594.37,607.16],
 [-139.48,590.93,594.25,594.91,607.62],
 [-131.41,591.14,594.44,595.14,607.86],
 [-117.02,591.94,594.91,595.52,608.36],
 [-101.36,592.21,595.4,596.09,608.81],
 [-81.31,592.99,596.23,596.75,609.54],
 [-62.44,593.12,596.47,597.36,610.14],
 [-53.2,594.26,597.15,597.63,610.49],
 [-41.06,594.41,597.36,598.14,610.9],
 [-31.36,594.51,597.62,598.43,611.27],
 [-16.02,594.99,598.2,598.92,611.74],
 [6.97,595.53,598.81,599.58,612.47],
 [17.34,595.77,598.8,599.92,612.87],
 [22.71,595.77,598.17,600.15,613.07],
 [26.61,595.83,598.39,600.24,613.16],
 [32.92,596.36,599.51,600.44,613.34],
 [43.92,596.58,599.87,600.81,613.72],
 [54.08,597.25,600.42,601.14,614.08],
 [61.63,597.51,600.63,601.42,614.32],
 [67.97,597.78,600.96,601.57,614.48],
 [72.44,597.24,600.14,601.72,614.61],
 [78.83,597.45,600.27,601.96,614.86],
 [83.06,597.89,601.11,602.12,615.02],
 [91.45,598.39,601.55,602.38,615.23],
 [105.4,598.77,601.87,602.79,615.41],
 [118.67,599.32,602.46,603.32,615.51],
 [130.01,599.79,602.92,603.64,615.29],
 [137.27,600.15,603.29,603.88,615.16],
 [147.624,600.54,603.93,604.07,615.01],
];

export function phillipAt(z) {
  let i = 1;
  while (i < phillipProfile.length - 1 && z > phillipProfile[i][0]) i++;
  const row = phillipProfile[i - 1];
  const next = phillipProfile[i];
  const f = (z - row[0]) / (next[0] - row[0]);
  return row.slice(1).map((x, k) => x + (next[k + 1] - x) * f);
}

// Rear bank control heights at the actual driveways. The 2018 scan
// predates the GRT terminal. Its platform is held level across the throat.
// z, x at heel, heel height, crest immediately behind the trail, crown.
// prettier-ignore
const grade = [
 [-365,576.64,4.39,4.21,4.10],[-328.14,576.19,4.33,4.33,4.20],
 [-288.51,577.46,4.36,4.25,4.14],[-251.67,578.08,4.19,4.10,3.97],
 [-211.84,578.29,3.98,3.89,3.76],[-201.37,578.29,3.15,3.80,3.71],
 [-191.81,578.29,3.08,3.77,3.69],[-178.14,578.29,3.08,3.77,3.71],
 [-170.071,578.29,3.02,3.82,3.70],[-166.27,578.29,2.99,3.84,3.71],
 [-161.08,578.29,3.04,3.86,3.72],[-153.76,578.29,3.11,3.88,3.76],
 [-140.32,578.29,3.24,3.91,3.82],[-122.61,578.29,3.10,3.86,3.92],
 [-109.47,581.00,4.47,4.07,3.96],[-99.27,581.00,4.63,4.13,4.00],
 [-80.03,581.00,4.69,4.27,4.13],[-73.44,581.00,4.66,4.31,4.18],
 [-57.75,581.00,4.36,4.36,4.24],[-42.18,579.05,4.07,4.39,4.35],
 [-38.062,579.12,4.06,4.43,4.42],[-35.766,579.21,4.03,4.46,4.43],
 [-27.781,579.21,5.01,4.63,4.51],[-21.02,579.21,4.40,4.69,4.56],
 [-13.61,579.21,4.10,4.79,4.64],[-10.231,579.21,4.08,4.81,4.68],
];

// Reuse the spare, formerly compressed parking samples in the east mesh.
// Do not change any stations on the EC or ECH buildings, nor any of the
// housing mesh from the east sidewalk onwards. Render and physics use this
// same triangulation, including across the drop to the terminal.
export function profilePhillip(row) {
  const { z, points } = row;
  if (z <= -397.53 || z >= 130.11) return row;
  const [path, , west, east] = phillipAt(z);
  const mid = (west + east) / 2;
  const sample = grade.find((r) => r[0] === z);
  if (sample) {
    const [, heel, base, track, crown] = sample;
    // The uphill entrance is on level 02. The bank crest runs along
    // the east wall before turning west behind the sculpture garden.
    const start = points.findIndex(([x]) => x > 568);
    const [left, y] = points[start - 1];

    for (let k = start; k < 24; k++) {
      const f = (k - start + 1) / (25 - start);
      points[k] = [left + (heel - left) * f, y + (base - y) * f];
    }
    // First two control sections contain a short wall return. Split
    // the bank under the footprint, clear of the west approach.
    if (z === -109.47 || z === -99.27 || z === -80.03) {
      const toe = z === -109.47 ? 559.42 : 569.03;
      const crest = z === -109.47 ? 574.06 : 574.83;
      for (let k = start; k <= 22; k++)
        points[k] = [left + ((toe - left) * (k - start + 1)) / (23 - start), y];
      points[23] = [crest, z === -109.47 ? 4.46 : 4.74];
    }
    if (z === -73.44 || z === -57.75) {
      for (let k = 13; k <= 16; k++) points[k][1] = 2.195;
      points[17] = [550.83, 2.195];
      points[18] = [556.98, z === -73.44 ? 4.52 : 4.16];
      for (let k = 19; k < 24; k++) {
        const f = (k - 18) / 6;
        points[k] = [
          556.98 + f * (heel - 556.98),
          points[18][1] + f * (base - points[18][1]),
        ];
      }
    }
    // UW Art Gallery opens onto the low end of the hatching. Keep the
    // gallery threshold almost level with the top of the Lot B apron.
    if (z >= -42.18 && z <= -35.766) {
      for (let k = 13; k <= 15; k++) points[k] = [530 + (k - 12) * 4.57, 2.195];
      for (let k = 16; k < 24; k++) {
        const f = (k - 15) / 9;
        points[k] = [543.71 + (heel - 543.71) * f, 2.195 + (base - 2.195) * f];
      }
    }
    points[24] = [heel, base];
    points[25] = [path - 1.22, track + (z >= -27.781 ? 0.24 : 0.04)];
    points[26] = [path, track];
    points[27] = [west, crown - 0.067];
    points[28] = [mid, crown];
    points[29] = [east, crown - 0.064];
  } else {
    const crown = points[27][1];
    points[26] = [path, crown + 0.082];
    points[27] = [west, crown - 0.077];
    points[28] = [mid, crown];
    points[29] = [east, crown - 0.065];
  }
  return row;
}

// Preserve the survey and its paths for the map. Only the old drawing
// strips and their raised edges stop at these joints.
const mainStreet = new Set([
  593.05, 595.16, 596.43, 598.34, 599.47, 600.42, 609.5,
]);
const crosswalks = new Set([
  586.81,
  589.15,
  594.55,
  596.42,
  601.74, // ICON
  589.7,
  591.86,
  597.59,
  599.45,
  605.08, // GRT
  599.8,
  604.94,
  607.49,
  612.43, // Rez-One
]);
export function phillipReplaces(type, line, i) {
  const [x, z] = line[0];
  if (type === "tertiary") return mainStreet.has(x);
  if (type === "path")
    return x === 579.48 || x === 590.86 || (x === 363.2 && i >= 14);
  if (type === "footway") {
    if (x === 623.4 && z === 162.64) return line.at(-1)[1] < 0;
    if (
      (x === 575.04 && z === -95.98) ||
      (x === 578.94 && z === -128.11) ||
      (x === 579.39 && z === -118.13)
    )
      return true;
    return (
      (z >= -300 && z <= 21 && crosswalks.has(x)) ||
      (x === 601.39 && z === 139.16)
    );
  }
  if (type === "steps") return x === 579.28 && z === -120.47;
  if (type !== "service") return false;
  if (x === 604.11 && z === -41) return line[1][0] < x || i <= 2;
  if (x === 441.73 && z === -122.17) return i > 3;
  if (x === 445.57 && z === -277.72) return i >= 11;
  return (
    (x === 572.83 && z === 62.92) ||
    (x === 610.13 && z === 130.22) ||
    (x === 589.37 && z === 112.78)
  );
}
