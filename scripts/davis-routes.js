const levels = [0.046, 4.23, 8.39];
export const galleryRoutes = [];
for (const [name, x, edge] of [
  ["west", 196.974, 200.062],
  ["east", 235.446, 232.382],
]) {
  for (const z of [-113.143, -138.043]) {
    const mid = [x, z, levels[1]];
    const approach = [
      [x, z - 8.233, levels[0]],
      [x, z - 7.358, levels[0]],
      mid,
    ];
    galleryRoutes.push([
      "DC galleries " + name + " to third " + z,
      [
        ...approach,
        [x, z + 8.108, levels[2]],
        [edge, z + 8.108, levels[2]],
        [edge, -103.939, levels[2]],
        [216.144, -103.939, levels[2]],
      ],
    ]);
    galleryRoutes.push([
      "DC galleries " + name + " to corridor " + z,
      [
        ...approach,
        [edge, z, levels[1]],
        [edge, -128.574, levels[1]],
        [216.144, -128.574, levels[1]],
      ],
    ]);
  }
}
galleryRoutes.push([
  "DC galleries north wing and 2831",
  [
    [145.912, -150.723, 4.23],
    [199.896, -150.723, 4.23],
    [199.896, -150.468, 4.23],
    [232.326, -150.468, 4.23],
    [232.326, -103.857, 4.23],
    [200.018, -103.857, 4.23],
    [200.018, -83.236, 4.23],
    [184.118, -83.236, 4.23],
    [170.01, -83.236, 4.88],
    [157.175, -83.236, 5.53],
  ],
]);
galleryRoutes.push([
  "Davis service walk underneath 2832",
  [
    [172.151, -89.783, -0.81],
    [172.151, -83.24, -0.829],
    [172.151, -77.561, -0.691],
  ],
]);
