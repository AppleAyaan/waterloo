// DC 2577 is one of the two Software Engineering undergraduate rooms on the
// second floor. Its door is the last one before 2531 on the east gallery.
// The plan is shared by the walking surface, the collision map and the room.
const { PI } = Math;
export const lounge = {
  west: 237.303,
  lining: 237.5,
  east: 243.6,
  north: -61.7,
  south: -51.4,
  ceiling: 2.88,
};
export const loungeDoor = {
  name: "2577",
  x: 237.278,
  z: -56.525,
  angle: -PI / 2,
  width: 0.978,
  clear: 0.94,
  single: true,
  internal: true,
  hinge: -1,
  swing: -1,
  kind: "club",
};
// The round riser from the library below passes just inside the doorway.
export const riser = [238.051, -55.52, 0.6];
// Centre, heading of the front and number of cushions.
export const sofas = [
  [241.05, -61.18, 0, 3],
  [243.08, -59.25, -PI / 2, 3],
  [239.02, -59.25, PI / 2, 2],
];
export const sofaWidth = (cushions) => 0.36 + cushions * 0.62;
export const sofaDepth = 0.88;
export const coffeeTable = [241.05, -59.3, 1.15, 0.62];
// Two upright cabinets stand against the wall shared with 2531.
export const cabinets = [
  [241.35, -51.82, PI, 0],
  [242.25, -51.82, PI, 1],
];
export const cabinetSize = [0.68, 0.82];
export const workTable = [239.6, -53.1, 1.5, 0.8];
export const stools = [
  [239.15, -53.78, 0.12],
  [240.05, -53.78, -0.1],
  [239.15, -52.42, PI + 0.08],
  [240.05, -52.42, PI - 0.14],
];
export const beanBags = [
  [242.75, -54.35, 0.48, 0x2e6f73, -1.2],
  [242.95, -55.55, 0.44, 0xd6a436, -1.75],
];
export const fig = [243.1, -51.88];
export function inLounge(x, z) {
  return (
    x >= lounge.west - 0.055 &&
    x <= lounge.east &&
    z >= lounge.north &&
    z <= lounge.south
  );
}
// Called with the collision layer between the second and third decks.
export function loungeWalls(layer) {
  const { west, lining, east, north, south } = lounge;
  layer.poly([
    [west, north],
    [east, north],
    [east, south],
    [west, south],
  ]);
  // Jambs through the thickened gallery wall.
  for (const side of [-1, 1]) {
    const z = loungeDoor.z + side * 0.489;
    layer.add([west, z], [lining, z], 0.02);
  }
  layer.add([riser[0], riser[1]], [riser[0], riser[1]], riser[2]);
  for (const [x, z, angle, cushions] of sofas) {
    const along = Math.abs(Math.sin(angle)) > 0.5;
    const w = sofaWidth(cushions);
    layer.rect(x, z, along ? sofaDepth : w, along ? w : sofaDepth, false);
  }
  layer.rect(...coffeeTable, false);
  for (const [x, z] of cabinets) layer.rect(x, z, ...cabinetSize);
  layer.rect(...workTable, false);
  for (const [x, z] of stools) layer.add([x, z], [x, z], 0.2, false);
  for (const [x, z, r] of beanBags) layer.add([x, z], [x, z], r, false);
  layer.add(fig, fig, 0.2, false);
}
