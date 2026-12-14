import { Mesh, MeshStandardMaterial, PlaneGeometry } from "three";
import { texture } from "./build.js";

// The operator sticker is one printed image bonded to each face of the
// active glass leaf. The batcher tracks labels relative to the moving hinge.
let sticker, wordmark, entry;
export function laurierLeaf(leaf, width, side, glass) {
  const x = (-side * width) / 2;
  const metal = 0xb2b3ad;
  const field = width - 0.092;
  for (const edge of [-1, 1])
    leaf.box(
      x + (edge * (width - 0.047)) / 2,
      1.244,
      0,
      0.045,
      2.44,
      0.09,
      metal,
    );
  for (const [y, h] of [
    [0.141, 0.234],
    [1.024, 0.076],
    [2.406, 0.116],
  ])
    leaf.box(x, y, 0, field, h, 0.089, metal);
  for (const [low, high] of [
    [0.258, 0.986],
    [1.062, 2.348],
  ])
    leaf.box(
      x,
      (low + high) / 2,
      0,
      field,
      high - low,
      0.019,
      0xc8d8da,
      0,
      0,
      0,
      glass,
    );
  for (const sign of [-1, 1]) {
    for (const end of [-1, 1])
      leaf.box(
        x + end * 0.276,
        1.024,
        sign * 0.074,
        0.037,
        0.045,
        0.062,
        metal,
      );
    leaf.box(x, 1.024, sign * 0.124, 0.63, 0.04, 0.04, metal);
  }
}

export function laurierDecal(group, centre) {
  if (!sticker) {
    const map = texture("art/LAZ-operator");
    const material = new MeshStandardMaterial({
      map,
      alphaTest: 0.45,
      roughness: 0.54,
    });
    sticker = new Mesh(new PlaneGeometry(0.166, 0.235), material);
    sticker.name = "Laurier · automatic door";
  }
  stick(group, centre, sticker, 1.504);
}

export function libraryWordmark(group, centre) {
  if (!wordmark) {
    const material = new MeshStandardMaterial({
      map: texture("art/WLL-glass"),
      alphaTest: 0.4,
      roughness: 0.51,
    });
    wordmark = new Mesh(new PlaneGeometry(0.766, 0.172), material);
    wordmark.name = "Laurier Library · door lettering";
  }
  stick(group, centre, wordmark, 1.26);
}

export function philsEntry(group, centre) {
  if (!entry) {
    const material = new MeshStandardMaterial({
      map: texture("art/PHIL-entry"),
      alphaTest: 0.42,
      roughness: 0.52,
    });
    entry = new Mesh(new PlaneGeometry(0.292, 0.342), material);
    entry.name = "Phil’s · entrance vinyl";
  }
  stick(group, centre, entry, 1.528);
}

function stick(group, centre, print, y) {
  for (const direction of [-1, 1]) {
    const label = print.clone();
    label.position.set(centre, y, direction * 0.011);
    label.rotation.y = direction < 0 ? Math.PI : 0;
    group.add(label);
  }
}
