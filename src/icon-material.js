import { DoubleSide, MeshStandardMaterial } from "three";
import { visionGlass } from "./vision-glass.js";

// Shared across all three sections. The six street bays have narrow
// top lights and awning vents below. A separate set faces the court.
export function iconWindows(canvas) {
  const map = canvas(256, 256, (g) => {
    const shade = [14, 49, 0, 0, 8, 0, 37, 3, 11, 0, 0, 23, 0, 0, 0, 0];
    for (const [i, drop] of shade.entries()) {
      g.save();
      g.translate((i % 4) * 64, Math.floor(i / 4) * 64);
      g.fillStyle = "#191a20";
      g.fillRect(0, 0, 64, 64);
      let tint = g.createLinearGradient(0, 1, 7, 60);
      tint.addColorStop(0, i % 2 ? "#61727e" : "#4a5867");
      tint.addColorStop(0.63, i % 2 ? "#374252" : "#29333d");
      tint.addColorStop(1, "#3f4953");
      g.fillStyle = tint;
      g.fillRect(2, 2, 60, 58);
      if (drop) {
        g.fillStyle = i === 1 ? "#777470" : "#666970";
        g.fillRect(2, 3, 60, drop);
        g.fillStyle = "#41424a";
        g.fillRect(2, drop + 3, 60, 1);
      }
      g.fillStyle = "#242630";
      if (i < 12) {
        g.fillRect(1, 43, 62, 2);
        g.fillRect(1, 54, 62, 7);
        g.fillStyle = "#1f2025";
        g.fillRect(28, 45, 2, 11);
        if (i % 3 === 0) {
          g.fillStyle = "#0d171e";
          g.fillRect(2, 44, 26, 8);
        }
      } else {
        for (const u of [17, 44]) g.fillRect(u, 0, 1, 64);
        g.fillRect(0, 46, 64, 1.4);
      }
      g.fillStyle = "#34343c";
      g.fillRect(2, 1, 60, 1);
      g.fillRect(0, 61, 64, 1);
      g.restore();
    }
  });
  map.flipY = false;
  return new MeshStandardMaterial({
    map,
    envMapIntensity: 0.796,
    roughness: 0.236,
    metalness: 0.316,
  });
}
export function iconMaterial(name, m, t) {
  if (name === "ICON suites") return t.iconWindows;
  if (name === "ICON vision") {
    const panel = visionGlass(t.atrium, "Science vision");
    panel.name = name;
    return panel;
  }
  if (name === "ICON balustrade") m.side = DoubleSide;
  if (name === "ICON charcoal brick" || name === "ICON glazed ivory") {
    const finish = t.pebbled.clone();
    const light = name === "ICON glazed ivory";
    finish.color.set(light ? 0xe8e3dd : 0x3f3b40);
    finish.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec3 fleck = texture2D(map,vMapUv).rgb;
      float level = dot(fleck,vec3(.24,.65,.11));
      vec2 course = vec2(vMapUv.x*7., vMapUv.y*19.);
      vec2 blur = max(vec2(.0001),fwidth(course));
      course.x += mod(floor(course.y),2.)*.5;
      vec2 seam = abs(fract(course+.5)-.5);
      vec2 joint = (1.-smoothstep(vec2(.002),vec2(.024,.052)+.6*blur,seam))*(1.-smoothstep(vec2(.25),vec2(.98),blur));
      diffuseColor.rgb *= (.863+.548*level)-.327*max(joint.x,joint.y);`,
      );
    };
    finish.normalScale.setScalar(0.19);
    return finish;
  }
  return m;
}
