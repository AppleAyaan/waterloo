import { shopApron } from "./university-residences.js";
import { planWalls } from "./plan-walk.js";
import { layers } from "./lester-court-walls.js";
import { lesterLandings, lesterLobbies } from "./lester-lobbies.js";
import { lesterWalls } from "./lester-parcels.js";

// Plate positions from the returns either side of the entrance glazing.
// prettier-ignore
const signs=[
 ["246",825.2681,10.268,98.2387,2.081,.744],
 ["250",827.1099,10.54,62.3164,1.269,.61],
 ["RK",824.713,15.499,8.3594,5.355,.883],
 ["styles0",824.9441,12.199,6.5133,2.773,1.987],
 ["styles1",825.1835,12.199,13.4101,2.773,1.987],
 ["lease",825.7791,12.33,32.3609,2.255,1.134],
];
function lettering(g, w, h, key) {
  const type = (label, c, y, s, font = "Arial") => {
    g.font = "bold " + h * s + "px " + font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = c;
    g.fillText(label, w / 2, h * y, w * 0.95);
  };
  if (key === "246" || key === "250")
    return type(key, key === "246" ? "#1d2021" : "#eee4ce", 0.5, 0.848);
  if (key === "RK") {
    type("RAZOR KING", "#c5a76a", 0.202, 0.484, "Georgia");
    type("BARBER SHOP", "#ecebe2", 0.728, 0.621);
  } else if (key === "lease") {
    g.fillStyle = "#53466c";
    g.fillRect(0, 0, w, h);
    type("COMMERCIAL", "#f1e5cc", 0.34, 0.179);
    type("FOR LEASE", "#ffffff", 0.626, 0.247);
  } else {
    g.fillStyle = "#202429";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#a69373";
    g.fillRect(0, h * 0.84, w, h * 0.024);
    type("R K", "#caae79", 0.36, 0.411, "Georgia");
    type(
      key === "styles0" ? "CUTS & FADES" : "BEARD TRIMS",
      "#efe9df",
      0.673,
      0.114,
    );
  }
}
export function lesterCourt(b) {
  planWalls(b.walls, layers);
  planWalls(b.walls, lesterWalls);
  for (const { apron, r, y, length, steps } of lesterLandings)
    if (!steps) shopApron(b, apron, -r, r, y, length);
  for (const { apron, r, y, length, steps } of lesterLobbies)
    if (!steps) shopApron(b, apron, -r, r, y, length);
  for (const [key, x, y, z, w, h] of signs)
    b.panel(
      x,
      y,
      z,
      w,
      h,
      -1.536106,
      (g, a, c) => lettering(g, a, c, key),
      key === "RK" ? 512 : 192,
    );
}
