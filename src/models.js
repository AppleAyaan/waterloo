import * as T from "three";
import { textures } from "./build";

// The GLBs are in metres around local project origins. Apply the same scanned
// materials as the landscape without copying the images into every model.
export const models = {
  FED: [-222, -385],
  AHS: [-33, -328],
  LHI: [-20, -316],
  BMH: [24, -313],
  DC: [216, -83],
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
        if (name === "Davis corrugated trim") {
          o.material.onBeforeCompile = (shader) => {
            shader.vertexShader =
              "varying float ribHeight;\n" +
              shader.vertexShader.replace(
                "#include <worldpos_vertex>",
                "#include <worldpos_vertex>\nribHeight=(modelMatrix*vec4(transformed,1.)).y;",
              );
            shader.fragmentShader =
              "varying float ribHeight;\n" +
              shader.fragmentShader.replace(
                "#include <color_fragment>",
                `#include <color_fragment>
              float wave = ribHeight*10.9;
              float ridge = sin(wave*6.2831853);
              float fade = 1.0-smoothstep(.14,.49,fwidth(wave));
              diffuseColor.rgb *= .954+.384*ridge*fade;`,
              );
          };
        }
        if (name === "Roof laminate" || name === "Extruded graphite fins")
          o.material.side = T.DoubleSide;
        if (name === "Waterstruck clay") o.material = textures.clay;
        if (name === "Ironspot clay brick") o.material = textures.ironspot;
        if (name === "Board formed concrete") o.material = textures.stone;
        if (name === "Golden buff face brick") {
          o.material = textures.buff.clone();
          o.material.normalScale.setScalar(0.37);
          o.material.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
            diffuseColor.rgb=mix(vec3(.498,.268,.123),diffuseColor.rgb,.312);`,
            );
          };
        }
        if (name === "Pale fieldstone") o.material = textures.marble;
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
          if (code === "DC") {
            o.material.color.set(0x568ba0);
            o.material.envMapIntensity = 0.86;
          }
          o.material.opacity = code === "DC" ? 0.514 : 0.27;
          o.material.depthWrite = false;
        }
        if (
          name === "Acoustic tile" ||
          (code === "STC" && name === "Ceiling panels")
        ) {
          // Lay-in mineral panels on a 24 inch suspension grid. Use the
          // underside only, with pixel coverage at the joint in the distance.
          o.material.onBeforeCompile = (shader) => {
            shader.vertexShader =
              "varying vec3 ceilingPoint;\n" +
              shader.vertexShader.replace(
                "#include <worldpos_vertex>",
                "#include <worldpos_vertex>\nceilingPoint=(modelMatrix*vec4(transformed,1.)).xyz;",
              );
            shader.fragmentShader =
              "varying vec3 ceilingPoint;\n" +
              shader.fragmentShader.replace(
                "#include <normal_fragment_begin>",
                `#include <normal_fragment_begin>
                vec3 facing=(vec4(normal,0.)*viewMatrix).xyz;
                vec2 coords=ceilingPoint.xz/0.6096;
                vec2 fw=max(fwidth(coords),vec2(.0001));
                vec2 sides=abs(fract(coords+.5)-.5);
                vec2 seams=1.-smoothstep(vec2(.004)-fw*.5,vec2(.008)+fw*.5,sides);
                seams*=min(vec2(1.),vec2(.012)/fw);
                if(facing.y<-.97)diffuseColor.rgb*=1.-.379*max(seams.x,seams.y);`,
              );
          };
        }
        if (name === "Internal glass") {
          o.material.color.set(0x56636e);
          o.material.emissive.set(0x262521);
          o.material.envMapIntensity = 0.202;
        }
        if (name === "Skylight frit") {
          o.material = textures.daylight;
        }
        if (name === "Gallery light") o.material.emissive.set(0xffedbf);
        o.castShadow = name !== "Atrium laminate" && name !== "Skylight frit";
        o.receiveShadow = true;
      });
      scene.userData.range = 300;
      scene.userData.center = scene.position;
      return scene;
    }),
  );
}
