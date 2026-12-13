// Shared by the Biology buildings, the teaching complex and its stair towers.
// Distances between levels come from the two atrium sections and the sills.
export const scienceDatum = 0;
export const scienceFloors = [-3.645, 0.055, 4.01, 7.965, 12.181, 16.482].map(
  (h) => h + scienceDatum,
);
export const biologyFloors = scienceFloors.slice(1, 4);
