import { texture, textures } from "./build.js";

let prints;
export function columbiaFinish(mesh, name) {
  if (name === "Columbia • print") {
    prints ??= texture("art/Columbia-prints");
    prints.flipY = false;
    mesh.material.map = prints;
    mesh.material.color.setHex(0xffffff);
  }
  if (name === "Columbia • painted block") {
    mesh.material = textures.buff.clone();
    mesh.material.color.setRGB(2.39, 2.78, 3.24);
    mesh.material.normalScale.setScalar(0.17);
  }
}
