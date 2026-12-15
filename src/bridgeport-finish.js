import { texture } from "./build.js";

export function bridgeportFinish(o, name, textures) {
  const key = name.slice("Bridgeport • ".length);
  o.material.color.set(0xffffff);
  if (key === "printing") {
    o.material.map = texture("art/Bridgeport");
    o.material.map.flipY = false;
    o.material.roughness = 0.51;
  } else if (key === "light") {
    o.material.emissive.set(0xfff8ea);
    o.material.emissiveIntensity = 1.324;
  } else if (key === "film") {
    o.material = textures.atrium.clone();
    o.material.opacity = 0.38;
    o.material.envMapIntensity = 0.9;
  } else if (textures[key]) {
    o.material = textures[key].clone();
    o.material.vertexColors = true;
  }
}
