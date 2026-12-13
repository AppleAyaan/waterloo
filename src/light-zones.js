import { scienceDatum } from "./science-levels.js";
import { engineeringDatum } from "./east-grade.js";
// Bounds and voxel counts are in XYZ order. The sampling order is x first.
export const volumes = {
  nrb: {
    lo: [394.41, -2.58, 276.56],
    hi: [473.08, 7.79, 364.38],
    size: [112, 20, 126],
  },
  grad: {
    lo: [149.797, 2.793, 225.215],
    hi: [170.151, 10.627, 249.098],
    size: [72, 28, 84],
  },
  lecture: {
    lo: [27.88, -3.05, 270.488],
    hi: [74.935, 8.737, 310.27],
    size: [128, 32, 108],
  },
  hagey: {
    lo: [-24.2, -2.89, 309.92],
    hi: [106.74, 14.83, 432.28],
    size: [279, 38, 261],
  },
  cph: {
    lo: [303.51, -2.69, 108.92],
    hi: [367.66, 14.67, 235.68],
    size: [161, 44, 318],
  },
  society: {
    lo: [687, 4.2, -438],
    hi: [708, 10.1, -418],
    size: [58, 17, 56],
  },
  icon: {
    lo: [606, 3.84, -370],
    hi: [633, 9.2, -275],
    size: [75, 16, 263],
  },
  dwe: {
    lo: [188.36, -3.12, 217.91],
    hi: [348.72, 10.5, 304.18],
    size: [340, 29, 183],
  },
  modern: {
    lo: [-63.95, -3.35, 212],
    hi: [5.1, 8.956, 276.94],
    size: [155, 31, 148],
  },
  needles: {
    lo: [-56.5, -2.75, 68],
    hi: [2.5, 17.1, 176],
    size: [136, 46, 248],
  },
  envone: {
    lo: [-70, -3.5, 297],
    hi: [14, 12, 345],
    size: [203, 38, 116],
  },
  envwest: {
    lo: [-124, -3.5, 282],
    hi: [-56, 16, 362],
    size: [165, 47, 194],
  },
  tatham: {
    lo: [86.63, -2.867, 254.119],
    hi: [110.253, 13.501, 347.758],
    size: [71, 49, 281],
  },
  sch: {
    lo: [105.17, -4.02, 277.03],
    hi: [217.75, 11.388, 341.533],
    size: [285, 39, 164],
  },
  physics: {
    lo: [106.01, -1.43, 43.16],
    hi: [193.89, 15.23, 164.31],
    size: [201, 39, 276],
  },
  engtwo: {
    lo: [190.14, -3.74, 90.32],
    hi: [318.18, 14.09, 238.21],
    size: [277, 39, 320],
  },
  coutts: {
    lo: [164, -7.981, 160],
    hi: [241, 13.79, 223],
    size: [187, 53, 153],
  },
  courtshops: {
    lo: [476, 2.98, 76],
    hi: [583, 12.51, 112],
    size: [367, 33, 125],
  },
  westshops: {
    lo: [384, 0.91, 72],
    hi: [457, 11.778, 166],
    size: [233, 36, 300],
  },
  plaza: { lo: [381, 1.6, 37], hi: [473, 12.41, 77], size: [336, 41, 149] },
  workshops: {
    lo: [201, -3.34, -39],
    hi: [375, 17.88, 112],
    size: [333, 46, 288],
  },
  engineering: {
    lo: [359, engineeringDatum - 1, -87],
    hi: [508, 37 + engineeringDatum, 26],
    size: [296, 79, 225],
  },
  earth: {
    lo: [71, -4.2, -38.4],
    hi: [214, 11.4, 59],
    size: [272, 33, 187],
  },
  chemistry: {
    lo: [81, -7.9, -100.1],
    hi: [165, 12, -36.4],
    size: [204, 48, 156],
  },
  davis: {
    // Eight more vertical cells below the atrium maintain the upper probe
    // positions, with room on the same texture for basement and stair light.
    lo: [140, -1.33 - ((18.86 + 1.33) / 45) * 8, -159.51],
    hi: [259, 18.86, -31.42],
    size: [246, 53, 276],
  },
  library: { lo: [27, -4.73, 156], hi: [96, 40.43, 224], size: [151, 99, 149] },
  health: {
    lo: [-75, -3.5, -364],
    hi: [75, 18, -259],
    size: [231, 34, 168],
  },
  pac: {
    lo: [-142, -4.893, -263.1],
    hi: [-31.5, 15.421, -147.527],
    size: [244, 45, 255],
  },
  student: {
    lo: [-109, -4.25, -233.1],
    hi: [26, 13.85, -59.01],
    size: [288, 39, 371],
  },
  mathematics: {
    lo: [21, -2.9, -151.5],
    hi: [96.125, 22.05, -54.2],
    size: [178, 65, 231],
  },
  quantum: { lo: [-56, -5.5, -61], hi: [44, 10.25, 12], size: [219, 39, 159] },
  science: {
    lo: [-32, -6.72 + scienceDatum, 7],
    hi: [74.6, 23.78 + scienceDatum, 98],
    size: [183, 54, 161],
    datum: scienceDatum,
  },
};
