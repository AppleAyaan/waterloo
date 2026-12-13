import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const vertexShader = `
varying vec2 st;
void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}
`;
const finish = `
varying vec2 st;
uniform sampler2D image,depth;
uniform vec2 pixel;

uniform mat4 invProj;
vec3 viewPoint(vec2 uv) {
 float z=texture2D(depth,uv).r;
 // Clip control maps reversed depth directly into zero to one.
 #ifndef USE_REVERSED_DEPTH_BUFFER
  z=z*2.-1.;
 #endif
 vec4 p=invProj*vec4(uv*2.-1.,z,1.);
 return p.xyz/p.w;
}
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float visibility(vec3 pos, vec3 n){
 float radius=clamp(-pos.z*.06,.3,2.6);
 vec2 stepSize=vec2(pixel.x/pixel.y,1.)*radius/(-pos.z*invProj[1][1]*2.);
 float seed=rand(gl_FragCoord.xy)*6.283;
 vec2 delta=vec2(cos(seed),sin(seed));
 float occ=0.;
 for(int i=0;i<12;i++){
  float t=(float(i)+.8)/12.;
  vec3 q=viewPoint(st+stepSize*delta*t*t)-pos;
  float dist=length(q);
  occ+=max(dot(n,q)/(dist+.001)-.085,0.)*(1.-smoothstep(.03,radius,dist));
  delta=mat2(-.73737,.67549,-.67549,-.73737)*delta;
 }
 return 1.-min(.72,occ*.27)*smoothstep(-130.,-6.,pos.z);
}
void main(){
 vec3 p=viewPoint(st);
 vec3 n=cross(dFdx(p),dFdy(p));
 n*=inversesqrt(max(dot(n,n),1.e-20));
 vec3 rgb=texture2D(image,st).rgb;
 if(p.z > -130.)rgb*=visibility(p,n);
 vec2 q=st-.5;
 rgb*=1.-.24*dot(q,q);
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb=clamp(gl_FragColor.rgb+(rand(gl_FragCoord.xy.yx)-.5)*.009,0.,1.);
}`;
export function installGrade() {
  const C = T.ShaderChunk;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `vec3 CustomToneMapping( vec3 color ) {
 vec3 c=AgXToneMapping(color);
 float l=dot(c,vec3(.2126,.7152,.0722));
 c=max(mix(vec3(l),c,1.14),0.);
 c*=mix(vec3(.97,.99,1.03),vec3(1.04,1.,.95),smoothstep(0.,.6,l));
 vec3 e=sqrt(c);
 e=mix(e,e*e*(3.-2.*e),.42);
 return e*e;
}`,
  );
}
export function film(renderer, camera, mobile) {
  function withPrecompile(render, target) {
    if (renderer.extensions.has("KHR_parallel_shader_compile")) {
      render.prepare = (group, scene) => {
        const previous = renderer.getRenderTarget();
        if (target) renderer.setRenderTarget(target);
        try {
          return renderer.compileAsync(group, camera, scene);
        } finally {
          if (target) renderer.setRenderTarget(previous);
        }
      };
    }
    return render;
  }
  if (mobile || !renderer.extensions.has("EXT_color_buffer_float"))
    return withPrecompile((scene) => renderer.render(scene, camera));
  const hdr = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 2,
    depthTexture: new T.DepthTexture(
      1,
      1,
      renderer.capabilities.reversedDepthBuffer
        ? T.FloatType
        : T.UnsignedIntType,
    ),
  });
  const pixel = new T.Vector2(),
    size = new T.Vector2();
  const composite = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: finish,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        pixel: { value: pixel },
        image: { value: hdr.texture },
        depth: { value: hdr.depthTexture },
        invProj: { value: camera.projectionMatrixInverse },
      },
    }),
  );
  renderer.info.autoReset = false;
  return withPrecompile((scene) => {
    renderer.info.reset();
    renderer.getDrawingBufferSize(size);
    if (size.x !== hdr.width || size.y !== hdr.height) {
      hdr.setSize(size.x, size.y);
      pixel.set(1 / size.x, 1 / size.y);
    }
    renderer.setRenderTarget(hdr);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    composite.render(renderer);
  }, hdr);
}
