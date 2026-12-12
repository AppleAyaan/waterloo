import * as T from "three";
import { volumes } from "./light-zones";

// A local irradiance field covers the architecture and moving characters.
// It is streamed on approach. One filtered texture lookup, independent of the
// number of fixtures. Direct light and character shadows are still dynamic.
async function field(name, { size }) {
  const r = await fetch("/art/" + name + ".volume");
  if (!r.ok) throw Error("missing volume " + name);
  const data = new Uint8Array(
    await new Response(
      r.body.pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer(),
  );
  if (data.byteLength !== 2 * size[0] * size[1] * size[2])
    throw Error("invalid lighting data");
  const grid = new T.Data3DTexture(data, ...size);
  grid.format = T.RGFormat;
  grid.minFilter = grid.magFilter = T.LinearFilter;
  grid.unpackAlignment = 1;
  grid.needsUpdate = true;
  return grid;
}
const shading = `
 #include <lights_fragment_end>
 if(roomLightWeight>0.001) {
   vec3 worldPoint=cameraPosition-(vec4(vViewPosition,0.0)*viewMatrix).xyz;
   vec3 local=worldPoint-roomLightMin;
   vec3 border=min(local,roomLightSize-local);
   float edge=min(min(border.x,border.y),border.z);
   if(edge>0.0) {
     vec3 dir=(vec4(normal,0.)*viewMatrix).xyz;
     vec2 probe=texture(roomLight,(local+.291*dir)/roomLightSize).rg;
     float strength=probe.r*probe.r*4.;
     float warmth=(probe.g-.25)*1.33333;
     vec3 fill=strength*(vec3(1.)+vec3(.37,.061,-.28)*warmth);
     float blend=roomLightWeight*smoothstep(.0,1.5,edge);
     reflectedLight.indirectDiffuse*=mix(vec3(1.),fill,blend);
     reflectedLight.indirectSpecular*=mix(1.,min(1.14,strength),blend);
   }
 }
`;
export function bounce(scene) {
  const uniforms = {
    roomLight: { value: null },
    roomLightMin: { value: new T.Vector3() },
    roomLightSize: { value: new T.Vector3() },
    roomLightWeight: { value: 0 },
  };
  const registered = new Set();
  scene.traverse((o) => {
    const m = o.material;
    if (!m?.isMeshStandardMaterial || registered.has(m) || o.userData.tree)
      return;
    registered.add(m);
    const previous = m.onBeforeCompile;
    const key = m.customProgramCacheKey();
    m.customProgramCacheKey = () => key + "-bounce";
    m.onBeforeCompile = function (shader, renderer) {
      previous.call(this, shader, renderer);
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader =
        `
       uniform highp sampler3D roomLight;
       uniform vec3 roomLightMin,roomLightSize;
       uniform float roomLightWeight;
     ` +
        shader.fragmentShader.replace(
          "#include <lights_fragment_end>",
          shading,
        );
    };
  });
  const zones = Object.entries(volumes);
  let target,
    ready,
    fade = 0;
  const u = uniforms.roomLight;
  return (p, inside, dt) => {
    if (!window.DecompressionStream) return;
    let next,
      nearest = 42;
    for (const [name, { lo, hi }] of zones) {
      const d = Math.max(lo[0] - p.x, p.x - hi[0], lo[2] - p.z, p.z - hi[2]);
      if (d < nearest) {
        nearest = d;
        next = name;
      }
    }
    if (next !== target) {
      target = next;
      if (next)
        field(next, volumes[next])
          .then((grid) => {
            if (target !== next) {
              grid.dispose();
              return;
            }
            const { hi, lo } = volumes[next];
            uniforms.roomLightMin.value.fromArray(lo);
            uniforms.roomLightSize.value
              .fromArray(hi)
              .sub(uniforms.roomLightMin.value);
            u.value?.dispose();
            u.value = grid;
            fade = 0;
            ready = next;
          })
          .catch((e) => console.warn("Using ambient light", e));
    }
    fade =
      ready && next === ready
        ? Math.min(1, fade + dt * 2.87)
        : Math.max(0, fade - dt * 1.82);
    uniforms.roomLightWeight.value = inside ? 0 : fade;
    if (!fade && !target && ready) {
      u.value.dispose();
      u.value = null;
      ready = undefined;
    }
  };
}
