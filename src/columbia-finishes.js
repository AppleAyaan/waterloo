import { texture, textures } from "./build.js";

let prints, fronts;
export function columbiaFinish(mesh, name) {
  if (name === "Columbia • print") {
    prints ??= texture("art/Columbia-prints");
    prints.flipY = false;
    mesh.material.map = prints;
    mesh.material.color.setHex(0xffffff);
  }
  if (name === "Columbia • front" || name === "Columbia • fixed glass") {
    fronts ??= texture("art/Columbia-fronts");
    fronts.flipY = false;
    mesh.material.map = fronts;
    mesh.material.color.setHex(0xffffff);
    if (name === "Columbia • fixed glass") mesh.material.envMapIntensity = 0.72;
  }
  if (name === "Columbia • heather brick") {
    mesh.material = textures.brick.clone();
    mesh.material.color.setRGB(1.021, 1.043, 1.073);
    mesh.material.normalScale.setScalar(0.25);
  }
  if (name === "Columbia • warm precast") {
    mesh.material = textures.pebbled.clone();
    mesh.material.color.setRGB(3.71, 3.43, 3.15);
    mesh.material.normalScale.setScalar(0.109);
  }
  if (name === "Columbia • painted block") {
    mesh.material = textures.buff.clone();
    mesh.material.color.setRGB(2.39, 2.78, 3.24);
    mesh.material.normalScale.setScalar(0.17);
  }
}
