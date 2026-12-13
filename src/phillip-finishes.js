import { canvas, textures } from "./build";

// The four window types share one small atlas. Each outline in the tower
// model has a projecting sill and four real returns. The glazing bars,
// flyscreens and roller shades are too fine to warrant additional meshes.
let sashes;
function suiteLights() {
  return canvas(512, 512, (g) => {
    // shade stops in a 128-unit portrait, paired, triple and curtain light
    const drawings = [
      [[62], [0, 64]], [[62], [18, 109]], [[62], [91, 91]], [[62], [38, 43]],
      [[62], [36, 88]], [[62], [0, 0]], [[62], [19, 116]], [[62], [27, 30]],
      [[34, 89], [66, 33, 7]], [[34, 89], [0, 3, 92]],
      [[34, 89], [14, 82, 107]], [[34, 89], [87, 87, 103]],
      [[55], [24, 4]], [[55], [97, 20]], [[32, 64, 95], [0, 4, 40, 13]],
      [[32, 64, 95], [82, 50, 94, 0]],
    ];
    drawings.forEach(([mullions, shades], id) => {
      g.save();
      g.translate((id % 4)*128, Math.floor(id/4)*128);
      const wide = id >= 8 && (id < 12 || id > 13);
      const bar = wide ? 2.52 : 4.45;
      g.fillStyle = "#585c61";
      g.fillRect(0,0,128,128);
      let last = 4;
      for (const [i, end] of [...mullions, 124].entries()) {
        const field = g.createLinearGradient(0,6,0,124);
        field.addColorStop(0,"#344858");
        field.addColorStop(0.59,i % 2 ? "#526679" : "#657983");
        field.addColorStop(1,"#43505a");
        g.fillStyle = field;
        g.fillRect(last,4,end-last,120);
        const bottom = shades[i];
        if (bottom>4) {
          g.fillStyle = i === 1 ? "#a8abb0" : "#8e999f";
          g.fillRect(last,4,end-last,bottom-4);
          g.fillStyle = "#c0c4c4";
          g.fillRect(last,bottom-1,end-last,1);
          g.fillStyle = "#42454d";
          g.fillRect(last,bottom,end-last,1.5);
        }
        if (id===3 || id===7 || (id===9 && i===1)) {
          g.fillStyle = "#243441";
          g.fillRect(last+2,102,end-last-4,19);
          g.fillStyle = "#7a848d";
          g.fillRect(last+2,105,end-last-4,3);
        }
        last=end;
      }
      for (const x of [5,...mullions,123]) {
        g.fillStyle = "#4a5b66";
        g.fillRect(x-bar/2,2,bar+2,124);
        g.fillStyle = "#bdc3c5";
        g.fillRect(x-bar/2,3,bar,122);
      }
      for (const y of id >= 12 ? [4,48,96,122] : [4,90,122]) {
        g.fillStyle = "#3f4955";
        g.fillRect(4,y,120,6);
        g.fillStyle = "#bdc3c5";
        g.fillRect(4,y,120,3.4);
      }
      g.restore();
    });
  });
}

const coats = {
  "Warm white precast": [2.6, 2.45, 2.25],
  "Oat precast": [2.027, 1.809, 1.574],
  "Pier shadow": [1.47, 1.326, 1.184],
  "Cream return": [2.155, 2.044, 1.827],
};
export function phillipFinish(o, name) {
  if (name === "Phillip windows") {
    if (!sashes) {
      sashes = suiteLights();
      sashes.flipY = false;
      // The towers stream independently, but every suite uses this atlas.
      sashes.userData.sharedCampus = true;
    }
    o.material.color.set(0xffffff);
    o.material.map = sashes;
    o.material.envMapIntensity = 0.92;
    o.material.metalness = 0.21;
    o.material.roughness = 0.26;
  } else if (name === "Copper elm soffit") {
    const m = textures.wood.clone();
    m.color.setRGB(1.34, 0.793, 0.535);
    m.normalScale.setScalar(0.081);
    m.roughness = 0.57;
    o.material = m;
  } else if (coats[name]) {
    const m = textures.pebbled.clone();
    m.color.setRGB(...coats[name]);
    m.normalScale.setScalar(0.097);
    m.roughness = 0.864;
    o.material = m;
  }
}
