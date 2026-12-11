import { textures as t } from "./build";
export function math(b) {
  // Only the approach and collision are authored here. See models/MC.blend.
  b.walls.rect(60, -150.03, 11.3, 5.74);
  for (const z of [-74.42, -71.38, -68.37])
    b.walls.add([28.73, z], [35.59, z], 0.076, false);
  b.floor(
    [
      [61.21, -58.84],
      [65.78, -58.84],
      [65.48, -53.52],
      [62.52, -53.62],
    ],
    0.029,
    t.path,
  );
  for (const [x, z, w, d] of [
    [63.44, -58.45, 8.2, 4.52],
    [28.84, -81.41, 13, 16],
    [31, -71.38, 11, 8],
    [89, -80.37, 9, 13],
  ])
    b.contact(x, z, w, d);
}
