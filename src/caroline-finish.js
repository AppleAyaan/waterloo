import { texture } from "./build.js";

let signs;

export function finishCaroline(mesh, name) {
  if (name === "Caroline • printed") {
    const m = mesh.material;
    m.map = signs ??= texture("art/caroline-signs");
    m.map.flipY = false;
  }
}
