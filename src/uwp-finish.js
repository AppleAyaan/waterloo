import { canvas } from "./build.js";

export function finishUWPlace(mesh, name, textures) {
  if (name === "UWP • Island turf") mesh.material = textures.grass;
  if (name === "UWP • apron") mesh.material = textures.path;
  if (name === "Grit finish") mesh.material = textures.road;
  if (name === "UW Place • carpet" || name === "UW Place • rubber runner") {
    mesh.material = textures.broadloom.clone();
    mesh.material.color.set(name.endsWith("carpet") ? 0xe2dacb : 0x9b9083);
  }
  if (name === "Maple brown tile") {
    mesh.material = textures.terrazzo.clone();
    mesh.material.color.setRGB(0.939, 0.536, 0.378);
  }
  if (name === "Millar ironspot brick")
    mesh.material.color.setRGB(0.688, 0.775, 0.768);
  if (name === "UWP brown aggregate" || name === "UWP precast panels")
    towerPanel(mesh.material);
  if (name === "UW Place • joinery") towerFinish(mesh.material);
}

// The two towers share a single sheet. The complete upper ribbons each
// sample several cells, including the narrow returns into the corner bays.
let sheet;
function towerFinish(material) {
  sheet ??= canvas(1024, 1024, draw);
  sheet.flipY = false;
  sheet.userData.sharedCampus = true;
  material.map = sheet;
  material.color.set(0xffffff);
}

// Fine vertical formwork lines on the pale surrounds and on the
// aggregate spandrels. Fade below one screen pixel at distant angles.
function towerPanel(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
        float repeatX = vMapUv.x * 8.41;
        float edgeX = abs(fract(repeatX + .5) - .5);
        float pixel = fwidth(repeatX);
        float seam = 1. - smoothstep(.012, .038 + pixel, edgeX);
        diffuseColor.rgb *= 1. - .32 * seam * (1. - smoothstep(.031, .33, pixel));`,
    );
  };
}

function draw(g) {
  const black = "#171819",
    gold = "#f5c933",
    steel = "#c1c3be",
    white = "#f1efe6",
    grey = "#545958";
  function wash(a, b, horizontal = false) {
    const gradient = g.createLinearGradient(
      0,
      0,
      horizontal ? 124 : 0,
      horizontal ? 0 : 128,
    );
    gradient.addColorStop(0, a);
    gradient.addColorStop(1, b);
    return gradient;
  }
  function fill(colour, x, y, w, h) {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  }
  function label(s, x, y, size, w, colour = white) {
    g.fillStyle = colour;
    g.font = "bold " + size + "px Arial";
    g.textBaseline = "middle";
    g.fillText(s, x, y, w);
  }
  function tile(x, y, w, h, bg, paint) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    fill(bg, 0, 0, w, h);
    paint();
    g.restore();
  }
  function disc(colour, x, y, r) {
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Separate anodised mullions and a header shadow run behind the reveal.
  // Pair partial blinds across neighbouring lights, as in the long elevation.
  const drop = [
    97, 113, 24, 15, 76, 93, 94, 91, 68, 19, 34, 36, 122, 121, 101, 80, 68, 49,
    38, 16, 71, 118, 121, 119, 77, 0, 4, 3, 115, 121, 96, 115,
  ];
  for (const [i, open] of drop.entries()) {
    const x = (i % 8) * 128,
      y = Math.floor(i / 8) * 128;
    tile(x, y, 128, 128, "#787a76", () => {
      const reverse = (i & 2) !== 0;
      fill(
        wash(i % 3 ? "#839299" : "#677479", i % 4 ? "#34434a" : "#273738"),
        4,
        3,
        120,
        121,
      );
      const tint = ["#d4d2c2", "#c9c8bf", "#acb6b5", "#969e9c"][(i >> 1) % 4];
      for (let j = 0; j < open; j += 9) {
        const u = reverse ? 115 - j : 4 + j;
        fill(tint, u, 6, 9, 116);
        fill("#f1f3ed39", u, 6, 2, 116);
        fill("#494a4857", u + 7, 6, 2, 116);
      }
      fill(wash("#19303964", "#adb8c21f"), 4, 2, 120, 121);
      fill("#1319175b", 5, 3, 118, 7);
      fill("#edf2e774", 3, 122, 121, 2);
      fill("#d2d6cd", 125, 2, 2, 123);
      fill("#383b36", 3, 1, 2, 123);
      if (i % 4 === 2 || i % 4 === 3) {
        fill("#4d5551", 5, 90, 118, 3);
        fill(steel, 5, 91, 118, 1);
      }
    });
  }

  for (const [i, hall] of ["Eby", "Beck"].entries()) {
    tile(i * 128, 512, 128, 256, black, () => {
      fill(gold, 0, 17, 128, 23);
      for (let k = -1; k <= 8; k++) {
        g.save();
        g.translate(k * 15, 28.5);
        g.rotate(Math.PI / 4);
        fill("#956a22", -3.9, -3.9, 7.8, 7.8);
        g.restore();
      }
      label(i ? "BH" : "EH", 17, 71, 28, 94, gold);
      label(hall + " Hall", 17, 106, 16, 94);
      fill("#656863", 17, 122, 91, 1);
      label("UW Place", 17, 138, 10, 80);
    });
  }
  tile(256, 512, 128, 256, "#6b6f69", () => {
    fill(wash("#999d98", "#dfdfd6", true), 7, 18, 114, 235);
    fill(grey, 63, 18, 2, 233);
    fill(white, 65, 18, 1, 233);
    fill(black, 42, 4, 44, 11);
    label("1", 60, 10, 11, 13, "#f48743");
    fill(steel, 6, 249, 116, 2);
  });
  for (const [i, bg] of [
    "#8f9189",
    "#865734",
    "#518b76",
    "#737875",
  ].entries()) {
    const stair = i === 2;
    tile([384, 512, 768, 896][i], 512, 128, 256, grey, () => {
      fill(bg, 8, 9, 112, 240);
      fill(steel, 8, 227, 112, 20);
      if (stair || i === 1) {
        fill(steel, 24, 41, 42, 80);
        fill(wash("#79919b", "#304047"), 28, 45, 34, 72);
      }
      if (stair) {
        fill("#223c32", 8, 142, 110, 16);
        fill(steel, 7, 142, 111, 9);
        label("STAIR", 74, 93, 10, 39);
      } else {
        fill(steel, 104, 122, 9, 29);
        fill(white, 87, 131, 24, 4);
      }
      if (i === 3) {
        fill(black, 21, 179, 82, 31);
        for (let y = 180; y < 210; y += 4) fill(grey, 22, y, 80, 2);
      }
    });
  }
  tile(640, 512, 128, 256, white, () => {
    fill("#454a4a", 5, 6, 118, 39);
    fill("#789996", 21, 15, 43, 13);
    for (let i = 0; i < 4; i++) disc(steel, 77 + 11 * i, 20, 3.1);
    g.scale(1, 1.43);
    disc(steel, 64, 95, 47);
    disc(grey, 64, 95, 42);
    disc(wash("#63858d", "#283339"), 64, 95, 37);
    fill(steel, 100, 84, 6, 29);
  });
  tile(0, 768, 256, 128, "#48453f", () => {
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 7; j++) {
        const x = i * 20.5 + 5,
          y = 6 + j * 16.7;
        fill((i + j) % 5 ? "#aca89a" : "#96948c", x, y, 19.4, 15.4);
        fill("#4f4e47", x + 3, y + 2, 14, 2);
        fill(white, x + 5, y + 8, 5, 3);
        disc(black, x + 15, y + 9, 1.4);
      }
    }
  });
  tile(256, 768, 256, 128, black, () => {
    label("UW Place", 13, 21, 17, 184, gold);
    fill(gold, 13, 37, 228, 2);
    label("Grand Commons", 13, 60, 21, 220);
    label("Lounge  •  Laundry", 13, 96, 14, 211);
  });
  tile(512, 768, 256, 128, "#8f6747", () => {
    for (let i = 0; i < 6; i++) {
      const x = i * 39 + 10,
        y = 11 + ((i * 23) % 46);
      fill([white, "#ccd6ae", "#ecc550", "#bcdbed"][i % 4], x, y, 36, 59);
      fill("#35616a", x + 4, y + 5, 28, 8);
      for (let k = 0; k < 6; k++) fill("#625849", x + 5, y + 19 + 5 * k, 23, 2);
      disc("#a52721", x + 18, y + 3, 2.7);
    }
  });
  tile(768, 768, 256, 128, "#665f56", () => {
    for (let y = 7; y < 124; y += 7) {
      fill("#343638", 7, y, 242, 6);
      fill("#989896", 7, y, 242, 2);
    }
    fill("#77746e", 125, 6, 5, 116);
  });
  tile(0, 896, 256, 128, black, () => {
    fill("#3b4547", 11, 7, 162, 97);
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 6; j++) {
        const x = 17 + 26 * j,
          y = 10 + 15 * i;
        fill(
          ["#de5342", "#d99728", "#236394", "#4e9962"][(i + j) % 4],
          x,
          y,
          20,
          11,
        );
        fill(white, x + 3, y + 2, 14, 4);
      }
    }
    fill("#efefee", 15, 8, 155, 2);
    fill("#343a38", 28, 112, 126, 7);
    fill("#528f96", 189, 23, 48, 8);
    for (let x = 190; x < 239; x += 17)
      for (let y = 40; y < 56; y += 5) fill(white, x, y, 10, 3);
  });
  tile(256, 896, 256, 128, black, () => {
    label("UW Place", 15, 24, 18, 120, gold);
    label("Grand Commons", 15, 64, 29, 222);
    fill(gold, 15, 96, 226, 5);
  });
  tile(512, 896, 256, 128, black, () => {
    label("←", 13, 25, 32, 42, gold);
    label("→", 13, 57, 32, 42, gold);
    for (const [row, title] of ["Beck Hall", "Eby Hall", "CMH"].entries())
      label(title, 58, 25 + row * 32, 22, 169);
  });
  tile(768, 896, 256, 128, grey, () => {
    fill("#64918e", 19, 15, 72, 38);
    fill("#e6dfcb", 20, 71, 178, 10);
    fill("#a65543", 20, 88, 156, 7);
    for (let i = 0; i < 5; i++) disc(white, 117 + i * 25, 40, 11);
  });
}
