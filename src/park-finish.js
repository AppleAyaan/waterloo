import * as T from "three";
import { glazing } from "./glazing.js";
import { canvas } from "./build.js";
import { waterSurface, creekTime } from "./water-surface.js";

// Existing scanned materials use metre repeats. The GLBs contain no
// duplicate texture images, only metres divided by the capture width.
const palette = {
  "ball dirt": ["ballast", 3.24, 2.17, 1.68, 0.14],
  "green clay": ["road", 0.79, 1.19, 0.97, 0.19],
  "ivory block": ["stone", 1.853, 1.786, 1.421, 0.211],
  "butter brick": ["stone", 2.06, 1.935, 1.414, 0.139],
  "auburn oak": ["wood", 0.811, 0.572, 0.408, 0.418],
  "enamel green": ["shingle", 0.128, 1.034, 0.917, 0.322],
  "smoke shingle": ["shingle", 0.398, 0.728, 0.872, 0.31],
  membrane: ["stone", 0.71, 0.7, 0.67, 0.32],
  "fine cast": ["stone", 1.69, 1.62, 1.47, 0.43],
  aggregate: ["pebbled", 2.69, 2.59, 2.34, 0.26],
  "cut stone": ["stone", 1.1, 1.05, 1.01, 0.64],
  limestone: ["streambed", 1.94, 1.79, 1.62, 0.44],
  erratics: ["streambed", 1.51, 1.41, 1.33, 0.36],
  granite: ["slateTile", 0.49, 0.52, 0.55, 0.26],
  cedar: ["wood", 1.01, 0.65, 0.44, 0.44],
  "silvered fir": ["wood", 0.94, 1.03, 1.17, 0.33],
  "mill oak": ["wood", 0.34, 0.29, 0.27, 0.72],
  "weathered steel": ["stone", 0.58, 0.254, 0.143, 0.118],
  "grey bark": ["bark", 0.67, 0.58, 0.48, 0.71],
  shake: ["shingle", 0.72, 0.52, 0.43, 0.48],
  pavers: ["pavers", 1.06, 1.01, 0.99, 0.4],
};
// Perforations and narrow pickets are cutouts. They cost two triangles
// between supports, including the view back through the guard from shore.
const screens = new Map();
function screen(label) {
  if (screens.has(label)) return screens.get(label);
  const pickets = label === "balusters";
  const map = canvas(128, 128, (g, n) => {
    g.strokeStyle = "#fff";
    g.lineWidth = pickets ? 4.7 : 1.46;
    g.beginPath();
    if (pickets)
      for (let k = 0; k < 8; k++) {
        g.moveTo(k * 16 + 8, 0);
        g.lineTo(k * 16 + 8, n);
      }
    else
      for (let k = -8; k <= 8; k++) {
        g.moveTo(0, 16 * k);
        g.lineTo(n, n + 16 * k);
        g.moveTo(0, n + 16 * k);
        g.lineTo(n, 16 * k);
      }
    g.stroke();
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(
    label === "backstop mesh" ? 1.72 : 1,
    label === "backstop mesh" ? 1.72 : 1,
  );
  map.anisotropy = 4;
  screens.set(label, map);
  return map;
}
export function finishPark(o, name, t) {
  const kind = name.slice("Park • ".length);
  const p = palette[kind];
  if (p) {
    const [base, r, g, b, strength] = p;
    const m = (o.material = t[base].clone());
    m.name = name;
    m.color.setRGB(r, g, b);
    if (m.normalMap) m.normalScale.setScalar(strength);
    if (kind === "granite") m.roughness = 0.29;
    if (kind === "weathered steel") {
      m.metalness = 0.26;
      m.roughness = 0.63;
    }
    if (kind === "shake" || kind === "enamel green") m.side = T.DoubleSide;
  } else if (
    ["balusters", "screen", "nets", "backstop mesh", "diamond mesh"].includes(
      kind,
    )
  ) {
    const m = o.material;
    m.map = screen(kind);
    m.side = T.DoubleSide;
    m.alphaTest = 0.39;
  } else if (["rills", "spillway"].includes(kind)) {
    const m = (o.material = waterSurface(t.water));
    m.name = name;
    m.color.set(kind === "rills" ? 0x34515e : 0xabc7cb);
    m.envMapIntensity = kind === "rills" ? 1.185 : 0.63;
  } else if (
    ["twilight glass", "amber glass", "gold frit", "champagne frit"].includes(
      kind,
    ) ||
    kind.startsWith("thermal ")
  ) {
    o.material.envMap = t.windows.envMap;
    o.material.envMapIntensity = 1.57;
    if (kind.startsWith("thermal ")) glazing(o.material);
  } else if (["foliage", "wine", "reed", "shrubs"].includes(kind)) {
    o.material.side = T.DoubleSide;
  }
}

// Water rises from individual nozzles. A droplet follows a parabola
// back to the surface. No per-frame CPU updates or extra render passes.
export function silverFountains(group) {
  const p = [],
    v = [];
  const cx = 889.77,
    cz = 970.1,
    a = Math.atan2(4.75, 36.8);
  const jet = (u, y, z, h, r, n) => {
    const x = cx + u * Math.cos(a) + z * Math.sin(a);
    const d = cz - u * Math.sin(a) + z * Math.cos(a);
    for (let i = 0; i < n; i++) {
      p.push(x, y, d);
      v.push(
        i / n,
        Math.sqrt((8 * h) / 9.81) * (0.83 + 0.17 * Math.sin(i * 3.851)),
        i * 2.3999,
        r,
      );
    }
  };
  for (let i = 0; i < 7; i++) {
    const t = (i * 2 * Math.PI) / 7;
    jet(0.71 * Math.cos(t), -6.594, 0.71 * Math.sin(t), 0.57, 0.158, 17);
  }
  jet(0, -6.594, 0, 1.02, 0.186, 33);
  for (let i = 0; i < 11; i++) {
    const t = (i * 2 * Math.PI) / 11;
    jet(2.23 * Math.sin(t), -8.43, 36.48 + 2.23 * Math.cos(t), 0.41, 0.145, 15);
  }
  for (const z of [7.04, 12.14, 17.4]) {
    const y = z < 9 ? -7.26 : z < 14 ? -7.88 : -8.49;
    for (let i = -2; i <= 2; i++) jet(i * 0.36, y, z, 0.112, 0.266, 12);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute("flight", new T.Float32BufferAttribute(v, 4));
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += 1.3;
  const material = new T.PointsMaterial({
    color: 0xd4e7ec,
    size: 0.081,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.creekTime = creekTime;
    shader.vertexShader =
      "uniform float creekTime; attribute vec4 flight;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
     float phase=fract(flight.x+creekTime/flight.y);
     transformed.y+=4.905*flight.y*flight.y*phase*(1.-phase);
     transformed.xz+=vec2(cos(flight.z),sin(flight.z))*flight.w*phase;`,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_particle_fragment>",
      `#include <map_particle_fragment>
     diffuseColor.a*=1.-smoothstep(.073,.49,length(gl_PointCoord-.5));`,
    );
  };
  const jets = new T.Points(geometry, material);
  jets.name = "Silver Lake fountain jets";
  group.add(jets);
}
