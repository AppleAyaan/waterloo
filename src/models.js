import * as T from "three";
import { textures } from "./build";

// The GLBs are in metres around local project origins. Apply the same scanned
// materials as the landscape without copying the images into every model.
export const models = {
  SLC: [-55, -142],
  PAC: [-97, -206],
  RCH: [201, 190],
  E2: [258, 160],
  E3: [264, 48],
  CPH: [335, 176],
  DWE: [272, 260],
  ION: [316.6, -120.01],
  E5: [379, -40],
  E6: [484, -4],
  PSE: [416, -33],
  B1: [59, 64],
  B2: [6, 31],
  ESC: [109, 8],
  C2: [128, -68],
  PHY: [150, 103],
  STC: [11, 68],
  EIT: [160, 22],
  LIB: [62, 190],
  M3: [103, -220],
  MC: [60, -103],
  QNC: [0, -22],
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
        if (name === "Buff masonry") o.material = textures.buff;
        if (name === "Ribbon glazing") o.material = textures.windows;
        if (name === "Orientation tie") o.material.side = T.DoubleSide;
        if (name === "Sedum") o.material = textures.grass;
        if (name === "Slate") {
          o.material = textures.stone.clone();
          o.material.color.set(0x696970);
        }
        if (
          name === "Reflective insulating glass" ||
          name === "Blue curtain glass"
        ) {
          o.material = textures.glass.clone();
          o.material.color.set(
            name.startsWith("Reflective") ? 0x617a8e : 0x50677a,
          );
          o.material.envMapIntensity = 1.04;
          o.material.roughness = 0.116;
        }
        if (name === "Steel enamel") {
          o.material.color.set(0xededeb);
          o.material.emissive.set(0x525354);
        }
        if (name === "Cleanroom orange") {
          o.material.emissive.set(0x992409);
          o.material.emissiveIntensity = 0.85;
        }
        if (name === "Atrium laminate" || name === "Heated glazing") {
          o.material = textures.atrium.clone();
          o.material.opacity = 0.27;
          o.material.depthWrite = false;
        }
        if (name === "Gallery light") o.material.emissive.set(0xffedbf);
        o.castShadow = name !== "Atrium laminate";
        o.receiveShadow = true;
      });
      scene.userData.range = 300;
      scene.userData.center = scene.position;
      return scene;
    }),
  );
}
