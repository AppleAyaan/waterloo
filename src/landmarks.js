import { studentLink } from "./student-link";
import { courtPoint } from "./pac.js";
import { PI, textures as t } from "./build";
const graphite = 0x2e383e,
  silver = 0xbac2c3,
  white = 0xe3e1d8;

export function slc(b) {
  b.floor(
    [
      [-51.3, -74.03],
      [-47.85, -82.1],
      [-45.25, -87.92],
      [-41.12, -91.74],
      [-30.67, -100.21],
      [-26.66, -99.94],
      [-26.18, -74.02],
    ],
    0.035,
    t.pavers,
  );
  b.walls.poly([
    [-49.51, -74.23],
    [-26.34, -74.23],
    [-26.52, -91.29],
  ]);
  b.walls.add([-26.54, -96.24], [-26.64, -99.76]);
  for (const [x, z] of [
    [-64.05, -149.12],
    [-60.6, -152.59],
    [-57.26, -156.06],
    [-49.54, -160.17],
    [-45.03, -163.38],
    [-64.04, -158.02],
    [-61.24, -161.74],
    [-57.77, -165.46],
    [-54.51, -168.98],
    [-44.43, -76.44],
    [-41.45, -77.86],
    [-38.13, -78.01],
    [-34.03, -78.53],
    [-29.09, -82.63],
    [-29.09, -85.99],
    [-29.11, -89.11],
    [-40.66, -83.62],
  ]) {
    b.walls.add([x, z], [x, z], 1.06, false);
    b.contact(x, z, 3.65, 3.71);
  }
  b.floor(
    [
      [-27, -106.6],
      [-27, -98.6],
      [-17.9, -98.6],
      [-11.47, -103.77],
      [-11.86, -108],
      [-16.09, -108],
      [-16.56, -143.57],
      [-19.87, -143.46],
      [-19.69, -106.6],
    ],
    0.036,
    t.pavers,
  );
  b.floor(
    [
      [-20.06, -141.6],
      [-13.6, -141.6],
      [-14.34, -176.93],
      [-17.33, -211.45],
      [-22.37, -211.21],
      [-19.08, -175.82],
    ],
    0.034,
    t.pavers,
  );
  // The strength room extends below the lawn. End the level plaza at
  // the grass bank and leave an inset for the sloping walk into 1809.
  b.floor(
    [
      courtPoint(55.3, -19.95),
      [-41.24, -181.13],
      [-39.99, -159.78],
      [-50.53, -153.39],
      [-54.52, -156.13],
      [-63.06, -144.96],
      courtPoint(67.12, 21.36),
      courtPoint(55.3, 21.36),
    ],
    0.032,
    t.pavers,
  );
  b.floor(
    [
      courtPoint(54.104, 24.458),
      courtPoint(67.12, 24.458),
      courtPoint(67.12, 25.109),
      [-66.55, -143],
      [-70.74, -138.48],
      courtPoint(55.262, 31.134),
      courtPoint(54.104, 31.134),
    ],
    0.032,
    t.pavers,
  );
  for (let j = 0; j < 8; j++)
    b.walls.add(
      [-16.99, -106.9 - j * 4.94],
      [-16.99, -106.9 - j * 4.94],
      0.264,
    );
  for (const x of [-12.74, -3.26])
    for (const z of [-133.17, -128.09, -123.01, -117.93, -112.85])
      b.walls.rect(x, z, 0.114, 0.114);
  studentLink(b);
  b.panel(-21.512, 7.56, -212.36, 3.37, 7.79, PI / 2, (g, w, h) => {
    g.fillStyle = "#17181b";
    g.fillRect(0, 0, w, h);
    g.textAlign = "center";
    g.fillStyle = "#ffcf0a";
    g.fillRect(0.13 * w, h * 0.044, w * 0.74, h * 0.033);
    g.font = "bold 100px Arial";
    g.fillText("WATERLOO", w * 0.5, h * 0.775, w * 0.84);
    g.fillStyle = "#fff";
    g.font = "bold 75px Arial";
    g.fillText("GO BLACK", w * 0.5, h * 0.21, w * 0.84);
    g.fillText("GO GOLD", w * 0.5, h * 0.49, w * 0.84);
    g.fillRect(w * 0.33, h * 0.825, w * 0.34, h * 0.015);
  });
}
