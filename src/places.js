import { nrbFrame } from "./nrb-frame.js";
import { cornerFront } from "./corner-floor.js";
import { marketFront } from "./market-floor.js";
import { courtRegisters } from "./court-floor.js";
import { couttsDoors, couttsPoint, couttsFloors } from "./coutts-floor.js";
import { strip } from "./west-plaza-floor.js";
import { shopFront } from "./plaza-floor.js";
import { e6Doors, e6Point, e6Levels } from "./woodbridge-floor.js";
import { towerY } from "./skywalk-floor.js";
import { station, rotation, levels } from "./engineering-floor.js";
import { ground as libraryDeck } from "./library-floor.js";
import { union, mainLevel, flex, studentDoors } from "./student-floor.js";
import { courtPoint, pacFrame } from "./pac.js";
import { fed, fedDoors } from "./federation-floor.js";
import { parkPoint, parkSin, parkCos } from "./ion-park.js";
import { outlets, storefronts } from "./directory.js";
import { hallmanCourt, hFrame } from "./hallman-floor.js";
import { matthewsOpenings } from "./matthews-floor.js";
import { columbia } from "./health-levels.js";
import { biologyDoors } from "./biology-two-floor.js";
// Coordinates in metres in the rotated campus frame. Fronts face local +Z at angle 0.
const lazeez = shopFront("LZ");
const pac = studentDoors.find((door) => door.name === "PAC");
const bioNorth = biologyDoors.find((door) => door.name === "118");
export const places = [
  ["DC", "Davis Centre", 237.4, -108.95, Math.PI / 2, "Davis Centre Library"],
  ["MC", "Mathematics & Computer", 63.45, -58.46, 0, "MC third floor"],
  ["C2", "Chemistry 2", 144.617, -86.731, Math.PI, "Chemistry 2"],
  ["M3", "Mathematics 3", 94, -196.6, 0, "M3 second floor"],
  ["SLC", "Student Life Centre", -23.67, -106.5, 0, "Student Life Centre"],
  ["PAC", "Physical Activities Complex", pac.x, pac.z, pac.angle, "PAC East"],
  [
    "QNC",
    "Quantum Nano Centre",
    -26.912,
    -33.896,
    -Math.PI / 2,
    "Quantum Nano Centre",
  ],
  ["LIB", "Dana Porter Library", 60.071, 208.117, 0, "Dana Porter Library"],
  ["B2", "Biology 2", -25.898, 27.372, -Math.PI / 2, "Biology 2"],
  ["STC", "Science Teaching Complex", -18.38, 44.606, -Math.PI / 2],
  [
    "ESC",
    "Earth Sciences & Chemistry",
    96.58,
    -11.235,
    -Math.PI / 2,
    "Earth Sciences & Chemistry",
  ],
  [
    "EIT",
    "Earth Sciences Museum",
    171.22,
    -14.207,
    Math.PI,
    "Earth Sciences Museum",
  ],
  ["E3", "Engineering 3", 304.524, 39.368, Math.PI / 2, "E3 Ring Road lobby"],
  ["E2", "Engineering 2", 260.955, 164.261, -Math.PI / 2, "E2 south entrance"],
  ["PHY", "Physics", 145.039, 133.565, 0, "Physics main lobby"],
  ["RCH", "J.R. Coutts Engineering Lecture Hall", couttsDoors[0].x, couttsDoors[0].z, 0, "RCH level 3"],
  ["BR", "Engineering 5 Bridge", 323.0, 28.6, 0.34],
  [
    "E5",
    "Engineering 5",
    ...station(67.38, 619.76),
    -Math.PI / 2 + rotation,
    "E5 Design Centre overlook",
  ],
  [
    "PSE",
    "Pearl Sullivan Engineering (E7)",
    ...station(552, 102),
    Math.PI + rotation,
    "E7 atrium",
  ],
  [
    "E6",
    "Engineering 6",
    e6Doors[0].x,
    e6Doors[0].z,
    e6Doors[0].angle,
    "E6 Woodbridge Group Atrium",
  ],
  ["ION", "University of Waterloo Station", 312.94, -137.96, -2.994],
  ["WP", "Waterloo Park West", 263.71, 696.66, -3.016],
  ["SL", "Waterloo Park · Silver Lake", 890.81, 970.43, -3.014],
  [
    "LWP",
    "Laurier–Waterloo Park Station",
    ...parkPoint(12.05, -0.91),
    Math.atan2(-parkSin, -parkCos),
  ],
  [
    "LZ",
    "Lazeez Shawarma",
    lazeez.x,
    lazeez.z,
    lazeez.angle,
    "Lazeez Shawarma",
  ],
  ["DWE", "Douglas Wright Engineering", 192.295, 245.878, -Math.PI / 2, "DWE · Main doors"],
  ["TC", "William M. Tatham Centre", 108.649, 313.435, Math.PI / 2, "TC · Main doors"],
  ["SCH", "South Campus Hall", 183.097, 322.864, 0, "SCH · Main doors"],
  ["V1", "Village 1", -391, -241.21, 0],
  ["NRB", "New Residence Building", ...nrbFrame.point(48.198,8.39), nrbFrame.angle-Math.PI/2, "NRB · Entrance lobby"],
  ["GH", "Graduate House", 152.4394, 234.3315, -1.40464, "Graduate House · Rear entrance"],
  ["AL", "Arts Lecture Hall", 51.937, 273.187, Math.PI, "AL · Main doors"],
  ["HH", "Hagey Hall", 13.56, 429.529, 0, "HH · Humanities Theatre"],
  ["CIF", "Columbia Icefield", -95, -546.38, 0],
  ["EC5", "East Campus 5", 478, -298.43, 0],
  [
    "FED",
    "Federation Hall",
    fedDoors[0].x,
    fedDoors[0].z,
    fedDoors[0].angle,
    "Federation Hall",
  ],
  ["AHS", "Health Expansion", -23.435, -359.255, Math.PI],
  ["BMH", "B.C. Matthews Hall", matthewsOpenings[0].x, matthewsOpenings[0].z, matthewsOpenings[0].angle],
  ["LHI", "Lyle S. Hallman Institute", hallmanCourt.x, hallmanCourt.z, hallmanCourt.angle],
  ["ML", "Modern Languages", 2.512, 243.499, Math.PI / 2, "ML · Theatre of the Arts"],
  ["NH", "Ira G. Needles Hall", -42.165, 145.428, -Math.PI / 2, "NH · The Centre"],
  ["EV1", "Environment 1", -20.619, 304.953, Math.PI, "EV1 · Arts entrance"],
  ["EV2", "Environment 2", -119.545, 331.357, -Math.PI / 2, "EV2 · Ring Road"],
  ["EV3", "Environment 3", -105.887, 303.364, -Math.PI / 2, "EV3 · Atrium"],
  ["CMH", "Claudette Millar Hall", 533, 371, -Math.PI / 2],
  ["B1", "Biology 1", 71.33, 38.405, Math.PI / 2, "Biology 1"],
  ["CPH", "Carl A. Pollock Hall", 337.806, 217.283, 0, "CPH · Main doors"],
].map(([id, name, x, z, angle, interior]) => ({
  id,
  name,
  x,
  z,
  angle,
  interior: interior || (outlets[id] ? name + " shops" : undefined),
}));
places.push(...storefronts);
export const byId = Object.fromEntries(places.map((p) => [p.id, p]));
Object.assign(byId.LZ, lazeez);
byId.E3.walkIn = [299.995, 39.841];
byId.E3.walkHeight = towerY[0];
byId.NRB.walkIn = nrbFrame.point(50.541, 8.39);
byId.NRB.walkHeight = -1.88;
byId.GH.walkIn = [154.414, 234.0004];
byId.GH.walkHeight = 3.982;
byId.AL.walkIn = [51.937, 276.211];
byId.AL.walkHeight = 1.675;
byId.HH.walkIn = [13.56, 425.248];
byId.HH.walkHeight = 2.135;
byId.CPH.walkIn = [337.806, 213.381];
byId.CPH.walkHeight = -1.68;
byId.DWE.walkIn = [194.586, 245.878];
byId.DWE.walkHeight = 2.03;
byId.TC.walkIn = [104.39, 313.435];
byId.TC.walkHeight = 1.602;
byId.ML.walkIn = [-1.305, 243.499];
byId.ML.walkHeight = 1.016;
byId.NH.walkIn = [-36.223, 145.428];
byId.NH.walkHeight = 1.677;
byId.EV1.walkIn = [-20.619, 309.93];
byId.EV1.walkHeight = 1.246;
byId.EV2.walkIn = [-113.339, 331.112];
byId.EV2.walkHeight = -2.769;
byId.EV3.walkIn = [-101.5, 303.36];
byId.EV3.walkHeight = -2.769;
byId.SCH.walkIn = [183.097, 320.193];
byId.SCH.walkHeight = 1.02;
byId.E2.walkIn = [264.435, 164.232];
byId.E2.walkHeight = -1.68;
byId.PHY.walkIn = [145.039, 130.65];
byId.PHY.walkHeight = -0.25;
byId.RCH.walkIn = couttsPoint(-3.63, 10.042);
byId.RCH.walkHeight = couttsFloors[2];
byId.E6.walkIn = e6Point(386, 244);
byId.E6.walkHeight = e6Levels[0];
byId.E5.walkIn = station(144, 619.76);
byId.E5.walkHeight = levels[1];
byId.PSE.walkIn = station(552, 208);
byId.PSE.walkHeight = levels[0];
byId.LIB.walkIn = [60.071, 201.178];
byId.LIB.walkHeight = libraryDeck;
byId.C2.walkIn = [144.617, -83.501];
byId.C2.walkHeight = -2.546;
byId.ESC.walkIn = [100.62, -11.32];
byId.ESC.walkHeight = -2.546;
byId.EIT.walkIn = [171.22, -8.137];
byId.EIT.walkHeight = -1.865;
byId.MC.walkIn = [63.45, -76.52];
byId.QNC.walkIn = [-19.718, -33.112];
byId.B1.walkIn = [66.471, 38.405];
byId.B2.walkIn = [-20.772, 27.372];
byId.STC.walkIn = [-10.719, 44.606];
byId.DC.walkIn = [233.2, -108.95];
byId.FED.walkIn = fed.point(25.864, -2.641);
byId.AHS.walkIn = [-23.435, -354.09];
byId.AHS.walkHeight = columbia;
byId.LHI.walkIn = hFrame.point(30.416, -39.331);
byId.SLC.walkIn = [-23.67, -111];
byId.PAC.walkIn = courtPoint(54.791, -30.3385);
byId.PAC.walkHeight = mainLevel;
byId.PAC.walkAngle = pacFrame.angle + Math.PI / 2;
byId.SLC.walkHeight = mainLevel;
byId.SLCB = {
  ...byId.SLC,
  id: "SLCB",
  walkIn: union.point(-12.88, 20.877),
  walkHeight: flex,
  name: "Student Life Centre lower level",
  interior: "SLC lower level",
};
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const scooters = [
  [255, -107.2],
  [70, -51],
  [143, -94],
  [104, -193],
  [-16, -108],
  [56, 221],
  [408, 5],
  [445.676, 62.319],
  [300, -137],
  [-412, -224],
  [31, 437],
  [-46.31, 43.367],
  [-45.239, 43.353],
  [-44.294, 43.88],
].map(([x, z], i) => ({ x, z, angle: 1.9 + i * 2 }));

// Keep the entire starting circle, the camera behind it and the path to
// the first Lime clear of the bike racks along the Davis Centre walk.
export function firstArrival(direction = Math.random(), area = Math.random()) {
  const angle = direction * 2 * Math.PI,
    radius = 3 * Math.sqrt(area);
  const x = 264 + Math.sin(angle) * radius,
    z = -111.15 + Math.cos(angle) * radius;
  return { x, z, yaw: Math.atan2(x - scooters[0].x, z - scooters[0].z) };
}

export function arrival(place, exit = false) {
  // Approach Biology 1 through the northern cross-hall. Its east
  // vestibule faces the unfinished connection to Earth Sciences.
  if (place.id === "B1")
    return {
      x: bioNorth.x,
      z: bioNorth.z - (exit ? 2.2 : 4.995),
      yaw: exit ? 0 : Math.PI,
      pitch: exit ? 0.095 : -0.076,
    };
  // Frame approaches down the actual open space, especially along the two narrow lanes.
  const [approach, elevation, angle = place.angle] =
    {
      WP: [14.1, -0.088],
      SL: [14.3, -0.134],
      DC: [22, -0.09],
      XI: [4.941, -0.054, -1.28],
      DS: [13.617, -0.094, 0.19],
      HG: [12.12, -0.093, 0.135],
      AD: [12.62, -0.116, -0.141],
      CC: [12.534, -0.09, 0.013],
      KS: [12.28, -0.127, 1.482],
      HP: [12.37, -0.106, 1.317],
      C2: [5.647, 0.14, Math.PI],
      FED: [21.089, -0.129],
      AHS: [19.1, -0.192],
      BMH: [20.2, -0.121],
      LHI: [6.65, -0.14],
      B2: [12.51, -0.164, -1.568],
      STC: [18.91, -0.126, -1.637],
      ESC: [15.12, -0.15, -1.556],
      EIT: [21.382, -0.247, 3.194],
      MC: [22, -0.106],
      LIB: [20.884, -0.127, 0],
      PSE: [18.2, -0.231],
      SLC: [18, -0.172, 0.317],
      PAC: [11.53, -0.121],
      M3: [38, -0.204, -0.882],
      LZ: [13.316, -0.085],
      PH: [13.188, -0.132, 0.795 + 0.212],
      BM: [12.617, -0.135, 0.795 - 0.297],
      RC: [11.648, -0.079],
      SS: [11.738, -0.076],
      IP: [12.014, -0.085],
      WF: [12.746, -0.109],
      ION: [15.025, 0.059, -2.994],
      E3: [11.27, -0.205],
      TC: [17.432, -0.168],
      ML: [8.898, -0.156],
      NH: [16.232, -0.144],
      EV1: [11.705, -0.16],
      EV2: [6.845, -0.15],
      EV3: [8.947, -0.185],
      SCH: [23.46, -0.165],
      NRB: [8.733, -0.169],
      GH: [5.104, -0.115],
      AL: [11.613, -0.149],
      HH: [12.948, -0.119],
      CPH: [11.734, -0.164],
      DWE: [11.36, -0.078],
      E2: [12.36, -0.085],
      PHY: [9.86, -0.084],
      RCH: [6.58, -0.077],
      BR: [26, -0.035],
      E5: [26, -0.249],
      E6: [17.106, -0.14],
      QNC: [24.741, -0.221, -1.477],
    }[place.id] ||
    (courtRegisters[place.id] || marketFront(place.id) || cornerFront(place.id)
      ? [12.402, -0.127]
      : place.angle === strip.angle
        ? [11.763, -0.108]
        : [place.store ? 4.7 : 7.7, 0]);
  // The Porter doors sit under the arcade. Exit on the outer landing
  // between the line of the overhang and the first stair nosing.
  const d = exit
      ? place.id === "LIB"
        ? 7.05
        : place.store
          ? 1.7
          : 4.6
      : approach,
    a = exit ? place.angle : angle;
  // PAC has two pairs of outer doors. Aim at an openable pair instead
  // of sending a player who walks straight ahead into the centre post.
  const heading = place.id === "PAC" ? a - Math.atan2(pac.width / 4, d) : a;
  return {
    yaw: exit ? a + Math.PI : heading,
    pitch: exit ? 0.095 : elevation,
    // Align the view with the right leaf of 2085 and the stair beyond.
    x: place.x + Math.sin(a) * d +
      (place.id === "MC" ? 0.46 : place.id === "PHY" ? -0.818 : 0),
    z: place.z + Math.cos(a) * d,
  };
}

export const entries = places.filter((p) => p.interior && !p.walkIn);
