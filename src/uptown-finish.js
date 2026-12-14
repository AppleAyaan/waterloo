import { DoubleSide, ClampToEdgeWrapping } from "three";
import { texture } from "./build.js";
import { creekTime } from "./water-surface.js";

// One original sheet per block, fetched when the first facade streams in.
const sheets = new Map();
function shopfronts(file = "TownSquare-shopfronts") {
  if (!sheets.has(file)) {
    const sheet = texture("art/" + file);
    sheet.flipY = false;
    sheet.wrapS = sheet.wrapT = ClampToEdgeWrapping;
    sheets.set(file, sheet);
  }
  return sheets.get(file);
}

const surfaces = {
  "plaza sand": ["path", 1.293, 1.271, 1.234],
  "warm stone": ["stone", 1.73, 1.61, 1.5],
  limestone: ["stone", 2.08, 1.75, 1.254],
  "oak counter": ["wood", 0.704, 0.482, 0.311],
  "corten steel": ["stone", 0.646, 0.261, 0.144],
  "weathering steel": ["stone", 0.529, 0.213, 0.149],
};

// Unlike the horizontal pools the water here moves down a lip. Sample the
// existing normal texture along the fall and reuse the river animation clock.
function cascade(shader) {
  shader.uniforms.creekTime = creekTime;
  shader.fragmentShader =
    "uniform float creekTime;\n" +
    shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
    vec2 veil = vNormalMapUv * vec2(1.63, .33);
    vec2 drops = texture2D(normalMap, veil + vec2(.008,.53) * creekTime).rg - .5;
    vec2 flow = texture2D(normalMap, veil * vec2(.413,.857) + vec2(-.01,.46) * creekTime).rg - .5;
    normal = normalize(tbn * vec3(.46 * drops + .3 * flow, 1.0));
    diffuseColor.rgb *= .88 + clamp(1.652 * drops.r + .73 * flow.g, -.36, .957);
    `,
    );
}

export function finishUptown(o, name, textures) {
  const kind = name.slice("Mall • ".length);
  const m = o.material;
  const erb = kind === "Erb vision" || kind === "Erb lettering";
  if (kind === "Atrium rooflights") {
    m.envMap = textures.windows.envMap;
    m.envMapIntensity = 0.83;
    m.side = DoubleSide;
  } else if (erb || ["fitted bays", "enamel signs", "doors"].includes(kind)) {
    const signs = kind === "enamel signs" || kind === "Erb lettering";
    m.map = m.emissiveMap = shopfronts(erb ? "ErbLot-details" : undefined);
    m.color.setScalar(1);
    m.emissive.setScalar(erb ? 0.115 : signs ? 0.33 : 0.22);
    if (!signs) {
      m.envMap = textures.windows.envMap;
      m.envMapIntensity = 0.6;
      m.roughness = 0.37;
    }
  } else if (kind === "plantings") {
    m.map = shopfronts();
    m.color.setScalar(1);
    m.alphaTest = 0.44;
    m.side = DoubleSide;
  } else if (kind === "entry lettering") {
    // One alpha-painted transom. Lettering and glass share the same UVs.
    m.map = m.emissiveMap = shopfronts();
    m.color.setScalar(1);
    m.emissive.setScalar(0.31);
    m.transparent = true;
    m.depthWrite = false;
    m.side = DoubleSide;
    m.envMap = textures.windows.envMap;
    m.envMapIntensity = 0.52;
  } else if (kind === "falling water") {
    const fall = (o.material = textures.water.clone());
    fall.name = name;
    fall.color.set(0x617881);
    fall.roughness = 0.184;
    fall.envMapIntensity = 0.82;
    fall.onBeforeCompile = cascade;
  } else if (surfaces[kind]) {
    const [key, r, g, b] = surfaces[kind];
    const mat = (o.material = textures[key].clone());
    mat.name = name;
    mat.color.setRGB(r, g, b);
    if (mat.normalMap) mat.normalScale.setScalar(0.19);
    if (kind.endsWith("steel")) mat.metalness = 0.31;
  } else if (
    [
      "feather grass",
      "straw tips",
      "glossy leaves",
      "geranium petals",
      "cobalt canvas",
      "pine canvas",
      "vermilion",
      "raspberry umbrella",
      "storefront aluminium",
    ].includes(kind)
  ) {
    m.side = DoubleSide;
  }
}
