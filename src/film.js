import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { sunDirection } from "./daylight.js";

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
uniform sampler2D glow,rays;
uniform float bloom,time,shafts;
vec3 sharpen(vec3 c){
 vec3 n=texture2D(image,st+vec2(0.,pixel.y)).rgb,s=texture2D(image,st-vec2(0.,pixel.y)).rgb;
 vec3 e=texture2D(image,st+vec2(pixel.x,0.)).rgb,w=texture2D(image,st-vec2(pixel.x,0.)).rgb;
 vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));
 return clamp(c+(c-(n+s+e+w)*.25)*.42,lo,hi);
}
void main(){
 vec3 p=viewPoint(st);
 vec3 n=cross(dFdx(p),dFdy(p));
 n*=inversesqrt(max(dot(n,n),1.e-20));
 vec2 q=st-.5;
 float r2=dot(q,q);
 vec3 rgb=sharpen(texture2D(image,st).rgb);
 vec2 fringe=q*r2*.012;
 rgb.r=mix(rgb.r,texture2D(image,st-fringe).r,smoothstep(.04,.3,r2));
 rgb.b=mix(rgb.b,texture2D(image,st+fringe).b,smoothstep(.04,.3,r2));
 if(p.z > -130.)rgb*=visibility(p,n);
 rgb+=texture2D(glow,st).rgb*bloom;
 rgb+=texture2D(rays,st).rgb*shafts;
 rgb*=1.-.3*r2;
 gl_FragColor=vec4(rgb,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float l=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
 float grain=rand(gl_FragCoord.xy+fract(time*vec2(.6123,.3719))*487.)-.5;
 gl_FragColor.rgb=clamp(gl_FragColor.rgb+grain*(.012+.02*(1.-l)),0.,1.);
}`;
const down = `
varying vec2 st;
uniform sampler2D src;
uniform vec2 texel;
vec3 tap(float x,float y){return texture2D(src,st+vec2(x,y)*texel).rgb;}
#ifdef FIRST
vec3 karis(vec3 a,vec3 b,vec3 c,vec3 d){
 vec4 w=1./(1.+vec4(dot(a,vec3(.2126,.7152,.0722)),dot(b,vec3(.2126,.7152,.0722)),dot(c,vec3(.2126,.7152,.0722)),dot(d,vec3(.2126,.7152,.0722))));
 return (a*w.x+b*w.y+c*w.z+d*w.w)/(w.x+w.y+w.z+w.w);
}
#endif
void main(){
 vec3 a=tap(-2.,2.),b=tap(0.,2.),c=tap(2.,2.),d=tap(-2.,0.),e=tap(0.,0.),f=tap(2.,0.);
 vec3 g=tap(-2.,-2.),h=tap(0.,-2.),i=tap(2.,-2.),j=tap(-1.,1.),k=tap(1.,1.),l=tap(-1.,-1.),m=tap(1.,-1.);
 #ifdef FIRST
 vec3 o=karis(j,k,l,m)*.5+karis(a,b,d,e)*.125+karis(b,c,e,f)*.125+karis(d,e,g,h)*.125+karis(e,f,h,i)*.125;
 #else
 vec3 o=e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125;
 #endif
 gl_FragColor=vec4(min(o,vec3(48.)),1.);
}`;
const shafts = `
varying vec2 st;
uniform sampler2D image,depth;
uniform vec2 sun;
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 rayStep=(sun-st)/40.;
 vec2 uv=st+rayStep*rand(gl_FragCoord.xy);
 vec3 sum=vec3(0.);
 float decay=1.;
 for(int i=0;i<40;i++){
  uv+=rayStep;
  vec2 c=clamp(uv,0.,1.);
  float z=texture2D(depth,c).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
   float sky=step(z,0.);
  #else
   float sky=step(1.,z);
  #endif
  sum+=min(texture2D(image,c).rgb,vec3(6.))*sky*decay;
  decay*=.955;
 }
 gl_FragColor=vec4(sum/40.,1.);
}`;
const up = `
varying vec2 st;
uniform sampler2D src;
uniform vec2 texel;
void main(){
 vec2 t=texel*1.25;
 vec3 o=texture2D(src,st).rgb*4.;
 o+=(texture2D(src,st+vec2(t.x,0.)).rgb+texture2D(src,st-vec2(t.x,0.)).rgb+texture2D(src,st+vec2(0.,t.y)).rgb+texture2D(src,st-vec2(0.,t.y)).rgb)*2.;
 o+=texture2D(src,st+t).rgb+texture2D(src,st-t).rgb+texture2D(src,st+vec2(t.x,-t.y)).rgb+texture2D(src,st+vec2(-t.x,t.y)).rgb;
 gl_FragColor=vec4(o/16.,1.);
}`;
export function installGrade() {
  const C = T.ShaderChunk;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `vec3 CustomToneMapping( vec3 color ) {
 vec3 c=AgXToneMapping(color);
 float l=dot(c,vec3(.2126,.7152,.0722));
 c=max(mix(vec3(l),c,1.24),0.);
 c*=mix(vec3(.94,.99,1.06),vec3(1.05,1.,.92),smoothstep(0.,.55,l));
 vec3 e=sqrt(c);
 e=mix(e,e*e*(3.-2.*e),.66);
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
  const chain = Array.from(
    { length: 6 },
    () =>
      new T.WebGLRenderTarget(1, 1, {
        type: T.HalfFloatType,
        depthBuffer: false,
      }),
  );
  const pass = (fragmentShader, defines = {}, blending = T.NoBlending) =>
    new FullScreenQuad(
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        defines,
        blending,
        depthWrite: false,
        depthTest: false,
        uniforms: { src: { value: null }, texel: { value: new T.Vector2() } },
      }),
    );
  const first = pass(down, { FIRST: "" }),
    shrink = pass(down),
    grow = pass(up, {}, T.AdditiveBlending);
  const rays = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: false,
  });
  const sunPoint = new T.Vector3(),
    forward = new T.Vector3(),
    toward = new T.Vector3(...sunDirection).normalize();
  const shaft = new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: shafts,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        image: { value: hdr.texture },
        depth: { value: hdr.depthTexture },
        sun: { value: new T.Vector2() },
      },
    }),
  );
  const uniforms = composite.material.uniforms;
  uniforms.rays = { value: rays.texture };
  uniforms.shafts = { value: 0 };
  uniforms.glow = { value: chain[0].texture };
  uniforms.bloom = { value: 0.055 };
  uniforms.time = { value: 0 };
  function draw(quad, source, target) {
    quad.material.uniforms.src.value = source.texture;
    quad.material.uniforms.texel.value.set(1 / source.width, 1 / source.height);
    renderer.setRenderTarget(target);
    quad.render(renderer);
  }
  renderer.info.autoReset = false;
  return withPrecompile((scene) => {
    renderer.info.reset();
    renderer.getDrawingBufferSize(size);
    if (size.x !== hdr.width || size.y !== hdr.height) {
      hdr.setSize(size.x, size.y);
      pixel.set(1 / size.x, 1 / size.y);
      rays.setSize(Math.max(1, size.x >> 2), Math.max(1, size.y >> 2));
      chain.forEach((target, i) =>
        target.setSize(
          Math.max(1, size.x >> (i + 1)),
          Math.max(1, size.y >> (i + 1)),
        ),
      );
    }
    renderer.setRenderTarget(hdr);
    renderer.render(scene, camera);
    draw(first, hdr, chain[0]);
    for (let i = 1; i < chain.length; i++) draw(shrink, chain[i - 1], chain[i]);
    for (let i = chain.length - 1; i > 0; i--) draw(grow, chain[i], chain[i - 1]);
    camera.getWorldDirection(forward);
    const facing = forward.dot(toward);
    uniforms.shafts.value =
      scene.fog?.density > 0 ? 0.32 * Math.min(1, Math.max(0, (facing - 0.15) / 0.45)) : 0;
    if (uniforms.shafts.value > 0) {
      sunPoint.copy(camera.position).addScaledVector(toward, 100).project(camera);
      shaft.material.uniforms.sun.value.set(sunPoint.x * 0.5 + 0.5, sunPoint.y * 0.5 + 0.5);
      renderer.setRenderTarget(rays);
      shaft.render(renderer);
    }
    uniforms.time.value = (performance.now() / 1000) % 1000;
    renderer.setRenderTarget(null);
    composite.render(renderer);
  }, hdr);
}
