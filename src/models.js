import * as T from "three";
import { textures } from "./build";

// The GLBs are in metres around local project origins. Apply the same scanned
// materials as the landscape without copying the images into every model.
export const models = {
  MC: [60, -103],
};
export async function loadModels(loader) {
  return Promise.all(
    Object.entries(models).map(async ([code, [x, z]]) => {
      const { scene } = await loader.loadAsync("/art/" + code + ".glb");
      scene.position.set(x, 0, z);
      scene.name = code;
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const name = o.material.name;
        if (name === "Board formed concrete") o.material = textures.stone;
        if (name === "Brick") o.material = textures.brick;
        if (name === "Ribbon glazing") o.material = textures.windows;
        if (name === "Orientation tie") o.material.side = T.DoubleSide;
        o.castShadow = o.receiveShadow = true;
      });
      scene.userData.range = 300;
      scene.userData.center = scene.position;
      return scene;
    }),
  );
}
