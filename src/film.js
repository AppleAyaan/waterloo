import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// Keep linear highlights until the final composite. The smaller target uses a
// quarter-resolution separable blur so very thin bright surfaces stay stable.
const vertexShader = `
varying vec2 st;
void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}
`;
const glow = `
uniform sampler2D image;
uniform vec2 stepUV;
uniform bool thresholdPass;
varying vec2 st;
void main(){
 vec3 c=texture2D(image,st).rgb*.227027;
 for(int i=0;i<2;i++){
  vec2 d=stepUV*(i==0?1.384615:3.230769);
  c+=(texture2D(image,st+d).rgb+texture2D(image,st-d).rgb)*(i==0?.316216:.070270);
 }
 if(thresholdPass)c*=smoothstep(.65,2.7,max(max(c.r,c.g),c.b));
 gl_FragColor=vec4(c,1.);
}`;
const finish = `
varying vec2 st;
uniform sampler2D image,depth,halation;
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
 rgb+=min(texture2D(halation,st).rgb,vec3(3.8))*.108;
 float l=dot(rgb,vec3(.2126,.7152,.0722));
 rgb=mix(vec3(l),rgb,1.08);
 rgb*=mix(vec3(.88,.97,1.08),vec3(1.07,1.,.92),smoothstep(.02,.9,l));
 vec2 q=st-.5;
 rgb*=1.-.32*dot(q,q);
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 vec3 g=clamp(gl_FragColor.rgb,0.,1.);
 g=mix(g,g*g*(3.-2.*g),.38);
 gl_FragColor.rgb=clamp(g+(rand(gl_FragCoord.xy.yx)-.5)*.009,0.,1.);
}`;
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
  const blur = new T.WebGLRenderTarget(1, 1, {
      type: T.HalfFloatType,
      depthBuffer: false,
    }),
    vertical = blur.clone();
  const u = {
    image: { value: null },
    stepUV: { value: new T.Vector2() },
    thresholdPass: { value: true },
  };
  const filter = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader,
      fragmentShader: glow,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    }),
  );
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
        halation: { value: vertical.texture },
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
      for (const rt of [blur, vertical])
        rt.setSize(Math.ceil(size.x / 4), Math.ceil(size.y / 4));
      pixel.set(1 / size.x, 1 / size.y);
    }
    renderer.setRenderTarget(hdr);
    renderer.render(scene, camera);
    u.image.value = hdr.texture;
    u.stepUV.value.set(1.5 / blur.width, 0);
    u.thresholdPass.value = true;
    renderer.setRenderTarget(blur);
    filter.render(renderer);
    u.image.value = blur.texture;
    u.stepUV.value.set(0, 1.5 / blur.height);
    u.thresholdPass.value = false;
    renderer.setRenderTarget(vertical);
    filter.render(renderer);
    renderer.setRenderTarget(null);
    composite.render(renderer);
  }, hdr);
}
