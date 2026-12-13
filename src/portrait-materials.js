import { Color } from "three";
import { swatches } from "./traits.js";

// MakeHuman HM08 atlas coordinates, shared by all of the skin maps.
// Work in linear light. Keep each texture's pores, highlights and folds.
const skin = `
  uniform vec3 skinTint, lipTint, hairTint;
  uniform float facialHair, complexion;
  float grain(vec2 p) {
    vec3 a = fract(p.xyx*vec3(.1031,.1030,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
`;
const makeup = `
  vec3 skin = diffuseColor.rgb * skinTint;
  vec2 f = (vMapUv.yx-vec2(.2584,.453))*1000.;
  if(abs(f.x)<47. && f.y>-49. && f.y<42.) {
    float x=abs(f.x);
    float lipWidth = 1.-smoothstep(8.,10.1,x);
    float bow=1.25*exp(-.22*(x-3.)*(x-3.));
    float edge=1.-smoothstep(.8,1.05,length(vec2(x/10.,(f.y+bow)/(f.y<0.?6.9:8.5))));
    if(lipTint.r>0.) {
      float tone=dot(skin,vec3(.3,.5,.2));
      skin=mix(skin,lipTint*clamp(.35+tone*2.2,.1,1.4),edge*.87);
    }
    if(complexion==1.) {
      vec2 cell=f*1.24;
      vec2 offset=vec2(grain(floor(cell)),grain(floor(cell)+37.));
      float d=length(fract(cell)-.12-.76*offset);
      float band=(1.-smoothstep(3.,9.,abs(f.y+19.)))*(1.-smoothstep(18.,30.,x));
      skin*=1.-band*(1.-smoothstep(.12,.31,d))*step(.43,grain(floor(cell)+.2))*.58;
    }
    if(complexion==2.)skin*=.15+.85*smoothstep(.54,.84,length(f-vec2(-14.6,-6.1)));
    if(facialHair>0.) {
      float side=smoothstep(13.,26.,x);
      float alongJaw=smoothstep(8.-side*14.,13.-side*14.,f.y);
      float upper=lipWidth*smoothstep(-11.,-8.,f.y)*(1.-smoothstep(-6.,-1.,f.y));
      float sides=smoothstep(7.,10.,x)*(1.-smoothstep(9.,12.,x))*smoothstep(-9.,-3.,f.y)*(1.-smoothstep(8.,15.,f.y));
      float mask=max(upper,alongJaw);
      if(facialHair==2.)mask=upper;
      if(facialHair==3.) {
        float chin=length(vec2(x/11.,(f.y-14.)/14.));
        mask=max(upper,max(sides,alongJaw*(1.-smoothstep(.7,1.1,chin))));
      }
      mask*= (1.-edge)*(1.-smoothstep(25.,34.,f.y))*(1.-smoothstep(31.,39.,x));
      float fuzz=grain(floor(f*5.));
      float density=facialHair==1.?.45:.94;
      skin=mix(skin,hairTint*(.42+fuzz*.92),mask*density*(.6+.4*fuzz));
    }
  }
  diffuseColor.rgb=skin;
`;

const clothing = `
  uniform vec3 shirtTint, pantsTint, shoeTint, fabricScale;
  varying float cloth;
`;
const dye = `
  vec3 tint=vec3(0.);
  float mask=1.,contrast=1.;
  if(cloth>.05){tint=shirtTint;mask=cloth;contrast=fabricScale.x;}
  else if(vMapUv.y<.5 && vMapUv.x>.5){tint=shoeTint;contrast=fabricScale.z;}
  else if(vMapUv.y>.5 && vMapUv.x<.75){tint=pantsTint;contrast=fabricScale.y;}
  if(tint.r>0.){
    float lightness=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float fold=clamp(lightness*contrast,.04,2.1);
    if(vMapUv.y<.5)fold=sqrt(fold);
    diffuseColor.rgb=mix(diffuseColor.rgb,tint*fold,mask*.975);
  }
`;
const trim = `
  uniform vec3 hairTint, irisTint, frameTint, skinTone;
  varying float region;
`;
const colour = `
  float level=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  if(region<.5) {
    diffuseColor.rgb=hairTint*clamp(level*3.1,.1,2.45);
  } else if(region<1.5) {
    // Recolour the two irises in their own atlas tile, preserving
    // their radial texture, dark limbal ring and sclera.
    vec2 uv=vMapUv*4.-2.;
    vec2 p=(uv-(uv.x>uv.y?vec2(.705,.298):vec2(.294,.700)))/.116;
    float radius=length(p);
    vec3 iris=irisTint*clamp(level*3.5,.24,1.2);
    iris=mix(vec3(.004,.003,.005),iris,smoothstep(.36,.45,radius));
    iris*=1.-.78*smoothstep(.77,.97,radius);
    vec3 white=diffuseColor.rgb;
    diffuseColor.rgb=mix(iris,white,smoothstep(.99,1.09,radius));
    // Shade the upper iris under the eyelid and add a small catchlight.
    diffuseColor.rgb*=.51+.48*smoothstep(-.66,.6,p.y);
    diffuseColor.rgb+=1.12*(1.-smoothstep(.075,.19,length(p-vec2(-.31,-.37))));
  } else if(region<2.5) {
    vec3 brow=mix(vec3(.038,.02,.016),hairTint*.55,.63)*clamp(level*3.,.45,1.45);
    diffuseColor.rgb=mix(skinTone*.64,brow,.56+.44*diffuseColor.a);
  } else {
    diffuseColor=vec4(region<3.5?frameTint:vec3(.012,.024,.041),1.);
  }
`;
function surface(
  mesh,
  key,
  uniforms,
  header,
  code,
  attribute = "",
  varying = "",
) {
  const m = (mesh.material = mesh.material.clone());
  // GLTFLoader enables flat shading for the compressed parts. Their
  // smooth normals are calculated on the final sculpt in portrait.js.
  m.flatShading = false;
  m.customProgramCacheKey = () => "portrait-" + key;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    if (attribute) {
      shader.vertexShader =
        "attribute float " +
        attribute +
        "; varying float " +
        varying +
        ";\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n" + varying + "=" + attribute + ";",
        );
    }
    shader.fragmentShader =
      header +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        "#include <map_fragment>\n" + code,
      );
    if (key === "details") {
      // Light the intersecting hair cards as one rounded mass. Long
      // strands follow the sides of the head below the ears.
      shader.vertexShader = shader.vertexShader.replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
      if (_region < .5) objectNormal = normalize(vec3(
        position.x*1.47, max(position.y-.762,-.023), position.z+.024
      ));`,
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <normal_fragment_begin>",
        "#include <normal_fragment_begin>\nif(region<.5)normal*=faceDirection;",
      );
    }
  };
}
const midtones = ["#cc9175", "#cf9c80"];
// Inverse median luminance sampled from each garment's _CLOTH region,
// denim and footwear. A cream tee and navy jacket take the same dye.
const lightness = [
  [16.1, 29, 18],
  [11.2, 23, 33],
  [3.28, 15.4, 8.3],
  [2.33, 17.5, 60],
];
export function finishes([body, outfit, hair], actor) {
  const uniforms = {};
  for (const key of [
    "skinTone",
    "skinTint",
    "hairTint",
    "irisTint",
    "lipTint",
    "frameTint",
    "shirtTint",
    "pantsTint",
    "shoeTint",
  ])
    uniforms[key] = { value: new Color() };
  uniforms.facialHair = { value: 0 };
  uniforms.fabricScale = { value: null };
  uniforms.complexion = { value: 0 };
  surface(body, "face", uniforms, skin, makeup);
  surface(outfit, "outfit", uniforms, clothing, dye, "_cloth", "cloth");
  surface(hair, "details", uniforms, trim, colour, "_region", "region");
  const inverse = new Color(midtones[actor]);
  inverse.setRGB(1 / inverse.r, 1 / inverse.g, 1 / inverse.b);
  return (t) => {
    function set(key, trait) {
      return uniforms[key].value.set(swatches[trait][t[trait]][1] ?? 0);
    }
    uniforms.skinTint.value.copy(set("skinTone", "skin")).multiply(inverse);
    uniforms.fabricScale.value = lightness[t.outfit];
    set("hairTint", "shade");
    set("irisTint", "iris");
    set("lipTint", "lipColour");
    set("shirtTint", "fabric");
    set("pantsTint", "pants");
    set("shoeTint", "shoes");
    uniforms.frameTint.value.set(
      [0, 0x8b795f, 0x17191d, 0x713c24, 0x211e20][t.glasses],
    );
    uniforms.facialHair.value = t.beard;
    uniforms.complexion.value = t.complexion;
  };
}
