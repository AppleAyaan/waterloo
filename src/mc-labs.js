// Computer rooms off 2084. The exposed 2063 pier and both duct enclosures
// step in different directions. The 2061 rear worktop is inside the return.
import { Build, textures as t } from "./build";
import { floorWalls } from "./plan";
import { classroomHeads } from "./mc-first-classes";
import { secondLabDoors } from "./mc-classrooms";
import { labSeats, secondLabs } from "./mc-lab-floor";
import { officeCeiling, officeFronts } from "./mc-office-fronts";
import { registerClass } from "./mc-teaching";
import { computer } from "./mc-workstation";

const paint = 0xe5e1d6,
  trim = 0x484746,
  concrete = 0xd3d0c6;

export function labPartitions(b, h) {
  return (l, r, n, s, c = paint) => {
    const x = (l + r) / 2,
      z = (n + s) / 2,
      w = r - l,
      d = s - n;
    b.box(x, h / 2, z, w, h, d, c);
    b.box(x, 0.064, z, w + 0.013, 0.128, d + 0.014, trim);
    b.walls.rect(x, z, w, d);
  };
}

export function secondLabWalls(b) {
  const room = b.raised(2.56);
  const h = 3.371,
    mass = labPartitions(room, h);
  // The north boundary and three inset piers are shared with 2017 and
  // 2054. Keep the access to 2060 on the opposite side of its partition.
  mass(47.986, 48.139, -92.791, -79.58);
  mass(55.789, 55.908, -92.791, -92.508);
  mass(55.789, 55.908, -91.585, -80.855);
  mass(63.422, 63.558, -92.791, -80.855);
  mass(71.26, 71.396, -92.791, -80.706);
  mass(71.396, 79.54, -92.791, -80.868);
  officeFronts(
    b,
    [[0, -80.706, 0, 71.396, 79.54, [[72.402, "2060", -1]]]],
    2.56,
    5.931,
  );
  b.walls.add([71.396, -80.787], [79.54, -80.787], 0.081);
  for (const [l, r] of [
    [53.966, 54.63],
    [60.185, 60.849],
    [66.421, 67.085],
  ])
    mass(l, r, -82.492, -81.912, concrete);

  // 2063 and the short offset into 2004.
  mass(48.139, 48.19, -80.587, -80.438);
  mass(49.263, 50.064, -80.587, -80.438);
  mass(49.894, 50.064, -80.438, -79.888);
  mass(50.064, 53.387, -80.022, -79.888);
  mass(53.387, 54.29, -80.914, -79.888);
  mass(54.29, 54.443, -81.912, -80.706);
  mass(54.443, 54.511, -80.855, -80.706);
  mass(55.567, 56.505, -80.855, -80.706);

  // The return in 2062 is a hollow bay, not a full-depth partition.
  mass(57.561, 57.782, -80.855, -80.706);
  mass(57.612, 57.782, -80.706, -79.828);
  mass(57.782, 61.565, -79.962, -79.828);
  mass(61.565, 61.718, -80.855, -79.828);
  mass(61.718, 61.769, -80.855, -80.706);
  mass(62.843, 64.138, -80.855, -80.706);

  mass(65.211, 65.415, -80.855, -80.706);
  mass(65.262, 65.415, -80.706, -79.828);
  mass(65.415, 68.414, -79.962, -79.828);
  mass(68.414, 68.568, -80.855, -79.828);
  mass(68.568, 68.687, -80.855, -80.706);
  mass(69.743, 69.845, -80.855, -80.706);
  mass(69.845, 71.26, -82.075, -79.828);
  classroomHeads(
    room,
    secondLabDoors.filter((d) => d.angle === 0),
    h,
    paint,
  );
  const transfer = secondLabDoors.find((d) => d.angle);
  room.box(
    transfer.x,
    (2.266 + h) / 2,
    transfer.z,
    0.119,
    h - 2.266,
    transfer.width,
    paint,
  );
}

function islands(b, r) {
  const mac = r.computer === "iMac";
  for (const [l, end, z, count, side] of r.desks) {
    const w = end - l,
      x = (l + end) / 2;
    b.box(x, 0.728, z, w, 0.034, 0.653, mac ? 0xdddcd6 : 0x916340);
    b.box(x, 0.695, z, w - 0.006, 0.032, 0.65, 0x414244);
    const channels = Math.ceil(count / 2);
    for (let j = 0; j <= channels; j++) {
      const u = l + 0.063 + ((w - 0.126) * j) / channels;
      b.box(u, 0.348, z, 0.046, 0.665, 0.407, 0x333435);
      b.box(u, 0.021, z, 0.051, 0.042, 0.596, 0x2e2e30);
      if (j > 0 && j < channels)
        b.box(u, 0.745, z, 0.003, 0.0018, 0.647, 0x363738);
    }
    b.box(x, 0.559, z - side * 0.226, w - 0.097, 0.142, 0.118, 0x535458);
    if (side > 0 || count === 1) {
      b.box(
        x,
        0.778,
        z - side * 0.305,
        w - 0.044,
        0.067,
        count === 1 ? 0.039 : 0.077,
        mac ? 0xd5d3c6 : 0x232526,
      );
    }
    b.walls.rect(x, z + side * 0.264, w, 1.161, false);
    b.contact(x, z + side * 0.264, w * 1.462, 1.864, 0.013);
  }
  for (const seat of labSeats(r)) computer(b, seat, mac);
}

function lighting(b, r) {
  const edge = r.width / 2;
  b.floor(
    [
      [-edge, 0],
      [edge, 0],
      [edge, r.depth],
      [-edge, r.depth],
    ],
    3.018,
    officeCeiling(),
    [],
    true,
  );
  for (const u of [-2.417, 0, 2.417]) {
    for (const z of [1.418, 3.805, 6.192, 8.579, 10.966]) {
      b.box(u, 3.005, z, 0.609, 0.043, 1.218, 0x929294);
      b.box(u, 2.982, z, 0.545, 0.021, 1.144, 0xffffff, 0, 0, 0, t.lit);
    }
  }
  for (const x of [-1.205, 1.205]) {
    const z = x < 0 ? 2.684 : 9.831;
    b.box(x, 3.005, z, 0.598, 0.032, 0.598, 0x666660);
    b.box(x, 2.977, z, 0.436, 0.035, 0.436, 0xccc8bd);
    b.box(x, 2.958, z, 0.291, 0.019, 0.29, 0xe2ded6);
  }
}
function labEnd(b, r) {
  const half = r.width / 2;
  // Narrow wall cabinets near the cable drops. Leave the cross doorway
  // at the north end of 2062 and 2063 clear of the teaching board.
  const panel = (x, z, w) => {
    b.box(x, 1.592, z, w, 1.226, 0.043, 0x878683);
    b.box(x, 1.592, z + 0.024, w - 0.053, 1.16, 0.012, 0xf7f6f1);
    b.box(x, 0.958, z + 0.038, w, 0.035, 0.091, 0xb0aeaa);
  };
  panel(-0.929, 0.033, 1.861);
  panel(0.943, 0.033, 1.861);
  const side = r.number === "2063" ? -1 : 1;
  b.box(2.723 * side, 1.443, 0.067, 1.117, 0.932, 0.086, 0x686764);
  b.box(2.723 * side, 1.443, 0.114, 1.042, 0.871, 0.018, 0xd2ae5a);
  for (const s of [-1, 1]) {
    for (const z of [2.585, 5.542, 8.499])
      b.box((half - 0.041) * s, 1.886, z, 0.062, 1.058, 1.814, 0xbcbcb6);
    b.box((half - 0.035) * s, 0.517, 5.548, 0.063, 0.111, 8.893, 0xc8c6bc);
  }
  if (r.computer === "nettop") {
    b.box(0.04, 2.86, 3.492, 0.048, 0.324, 0.05, trim);
    b.box(0.04, 2.634, 3.492, 0.374, 0.162, 0.346, 0xd9d7ce);
    b.box(0.144, 2.641, 3.311, 0.081, 0.082, 0.039, 0x313438);
  }
}

export function installLabs(world) {
  for (const r of secondLabs) {
    const b = new Build(Infinity);
    b.walls = floorWalls(
      world.walls.between(r.y - 0.235, r.y + 1.589),
      r.frame,
    );
    islands(b, r);
    lighting(b, r);
    labEnd(b, r);
    registerClass(world, r, b.finish());
  }
}
