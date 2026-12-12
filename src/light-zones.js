import { engineeringDatum } from "./east-grade.js";
// Bounds and voxel counts are in XYZ order. The sampling order is x first.
export const volumes = {
  plaza: { lo: [416, 2.05, 37], hi: [473, 11.89, 67], size: [212, 39, 118] },
  workshops: {
    lo: [210, -1.16, -39],
    hi: [375, 17.88, 96],
    size: [314, 42, 260],
  },
  engineering: {
    lo: [359, engineeringDatum - 1, -87],
    hi: [508, 37 + engineeringDatum, 26],
    size: [296, 79, 225],
  },
  chemistry: {
    lo: [81, -7.9, -100.1],
    hi: [165, 12, -36.4],
    size: [204, 48, 156],
  },
  davis: {
    lo: [140, -1.33, -159.51],
    hi: [259, 18.86, -31.42],
    size: [246, 45, 276],
  },
  library: { lo: [27, -4.73, 156], hi: [96, 40.43, 224], size: [151, 99, 149] },
  student: {
    lo: [-109, -4.25, -233.1],
    hi: [26, 13.85, -59.01],
    size: [288, 39, 371],
  },
  mathematics: {
    lo: [21, -2.9, -151.5],
    hi: [90.75, 11.53, -54.2],
    size: [165, 38, 231],
  },
  quantum: { lo: [-56, -5.5, -61], hi: [44, 10.25, 12], size: [219, 39, 159] },
  science: { lo: [-32, -4.4, 7], hi: [52, 14, 98], size: [180, 46, 195] },
};
