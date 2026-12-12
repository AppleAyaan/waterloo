// Bounds and voxel counts are in XYZ order. The sampling order is x first.
export const volumes = {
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
