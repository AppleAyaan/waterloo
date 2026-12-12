// The frit is printed on flat insulated glass. Keep sky and grazing
// reflections continuous between triangles of different ink density.
export function printedGlass(material) {
  const densities = {
    "Ceramic • salt": [0xe7e9e6, 0.27],
    "Ceramic • frost": [0xd7dcd9, 0.31],
    "Ceramic • pearl": [0xb5c0c3, 0.36],
    "Ceramic • shadow": [0x92a5af, 0.43],
  };
  const [tint, metal] = densities[material.name];
  material.color.set(tint);
  material.roughness = 0.163;
  material.metalness = metal;
  material.envMapIntensity = 1.192;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
    #include <color_fragment>
    vec3 efPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 efNormal=(vec4(normalize(vNormal),0.)*viewMatrix).xyz;
    vec2 efP=vec2(dot(efPos.xz,vec2(efNormal.z,-efNormal.x)),efPos.y);
    vec2 efUv=efP*77.;
    float efFade=1.-smoothstep(.06,.37,max(fwidth(efUv.x),fwidth(efUv.y)));
    efUv.x+=.5*mod(floor(efUv.y),2.);
    float dotCoverage=1.-smoothstep(.19,.44,length(fract(efUv)-.5));
    diffuseColor.rgb*=1.+efFade*(dotCoverage-.34)*.62;`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float efFresnel=1.-abs(dot(normalize(vViewPosition),normal));
    float efWash=pow(efFresnel,3.);
    outgoingLight=mix(outgoingLight,vec3(.441,.493,.541)+reflectedLight.indirectSpecular,.063+.467*efWash);
    #include <opaque_fragment>`,
    );
  };
}
