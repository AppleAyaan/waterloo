import { PI, textures as t } from "./build";
const steel = 0x424447,
  ash = 0xb28457,
  gold = 0xfcca34;
// WUSA's map is oriented with the PAC end on the left. The food court
// opens onto the Great Hall around the central multipurpose room.
export function greatHall(b, list, install, table, couch, actions, layout) {
  const a = PI / 2;
  const bays = {
    "Tim Hortons": [27.91, -12, -a],
    "Flock Stop": [27.91, 3, -a],
    "W Store Essentials": [4, 16, PI],
    "Jugo Juice": [-28.1, -9, a],
    Chaska: [2.1, -15],
    "The Bomber": [17.7, -15, 0, 12.6],
    "Smarty Pants": [8.73, -15],
    "Shawarma Hub": [-28.1, -1, a],
    Quesada: [-28.1, 7, a],
    Subway: [-20.56, 15.7, PI],
    Masala: [-13.72, 15.7, PI],
    "Pizza Pizza": [-6.88, 15.7, PI],
    "Teriyaki Experience": [-21, -15],
    "Chef and the Farmer": [-14, -15],
    "Turnkey Desk": [22, 15.7, PI],
  };
  for (const s of list) {
    const [x, z, yaw = 0, width = 6.55] = bays[s.name];
    install(s, x, z, width, yaw);
  }
  for (const [x, z, width, name, yaw] of [
    [-16.6, 14.86, 10.74, "B R U B A K E R S", PI],
    [19.4, -14.21, 8.3, "G R E A T   H A L L", 0],
  ]) {
    for (let k of [-1, 1])
      b.pole(x + k * width * 0.44, 6.43, z, 0.041, 3.27, steel);
    b.sign(x, 4.66, z, width, 0.84, yaw, name, "#252423", "#ffcd43");
  }
  // Timber-clad core and the glass balustrade above the hall.
  b.box(2.5, 2.023, 0, 6, 4.046, 11, ash);
  layout.push([2.5, 0, 6, 11]);
  b.walls.rect(2.5, 0, 6, 11);
  for (let j = 0; j < 38; j++)
    b.box(-0.41 + j * 0.157, 2, 5.557, 0.061, 3.97, 0.114, 0x73553b);
  b.sign(2.5, 2.93, 5.67, 5.2, 0.51, 0, "← Food court     |     Great Hall →");
  for (let j = 0; j < 2; j++) {
    b.box(
      2.5 + (j - 0.5) * 1.16,
      1.21,
      5.72,
      1.09,
      2.42,
      0.131,
      0xa9a6a3,
      0,
      0,
      0,
      t.zinc,
    );
  }
  b.sign(2.5, 2.159, 5.81, 1.88, 0.38, 0, "↓  Lower level");
  actions.push({
    name: "Take lift to lower level",
    x: 2.5,
    z: 6.92,
    level: "SLCB",
  });
  for (let s of [-1, 1]) {
    b.box(0, 4.054, s * 16.88, 62, 0.359, 4.19, 0xe3e0d3);
    b.box(0, 4.742, s * 14.78, 62, 1.072, 0.038, 0xbed5d9, 0, 0, 0, t.atrium);
    b.box(0, 5.31, s * 14.78, 62, 0.071, 0.069, steel);
    for (let x = -30; x <= 30; x += 2)
      b.pole(x, 4.782, s * 14.78, 0.047, 1.07, steel);
  }
  for (let x = -27; x < 30; x += 6) {
    b.box(x, 7.54, 0, 0.19, 0.61, 37.86, ash);
    b.box(x + 0.31, 7.21, 0, 0.149, 0.082, 27.66, 0xffffee, 0, 0, 0, t.lit);
  }
  for (let x of [-21, -15, -9]) for (let z of [-8, -3, 2, 7]) table(x, z);
  for (let x of [11, 17, 22])
    for (let z of [-6, 1, 8]) {
      couch(x, z);
      b.pole(x, 0.423, z + 1.44, 1.24, 0.106, ash);
      b.pole(x, 0.184, z + 1.44, 0.127, 0.368, steel);
      b.walls.add([x, z + 1.44], [x, z + 1.44], 0.6, false);
    }
  actions.push({ name: "Meet friends at the SLC", x: 14, z: 4 });
}
export function lowerHall(b, list, install, table) {
  const bays = [
    [20, 4, -PI / 2],
    [11, 8, PI],
    [10, -8],
    [2, -8],
    [-7, -8],
    [-16, -8],
  ];
  list.forEach((s, i) => {
    const [x, z, yaw] = bays[i];
    install(s, x, z, 7.11, yaw);
  });
  b.sign(
    0,
    2.87,
    10.68,
    3.76,
    0.482,
    PI,
    "↑  Great Hall",
    "#202322",
    "#ffdd68",
  );
  for (let x of [-15, -10]) table(x, 2.4);
  // Thrift rack with six garments on hangers. Leave the approach from the lift clear.
  for (let x of [6.5, 15.45]) {
    b.pole(x, 0.81, 4, 0.044, 1.62, steel);
    b.pole(x, 0.05, 4, 0.55, 0.08, steel);
    b.box(x, 1.603, 4, 0.05, 0.047, 2.17, steel);
    for (let j = 0; j < 6; j++) {
      const z = 3.14 + j * 0.346;
      const c = [0x823531, 0x2f4255, 0xc2a06d, 0x31554d, 0xf3f0eb, gold][j];
      b.pole(x, 1.51, z, 0.016, 0.179, steel);
      b.box(x, 1.04, z, 0.484, 0.763, 0.091, c);
      for (let s of [-1, 1])
        b.box(x + s * 0.283, 1.24, z, 0.218, 0.273, 0.113, c, 0, 0, s * 0.55);
    }
    b.walls.rect(x, 4, 0.834, 2.21, false);
  }
  for (let j = 0; j < 3; j++) {
    const z = 2.3 + j * 1.4;
    for (let k of [0, 1]) {
      const x = 20.092 + k * 0.085;
      b.pole(x, 1.56, z, 0.758, 0.052, steel, 0, 0, PI / 2);
      b.pole(x, 1.56, z, 0.619, 0.06, k ? 0x8e9692 : 0x3e4851, 0, 0, PI / 2);
    }
  }
}
