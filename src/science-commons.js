import { PI, textures as t } from "./build";
import { furnitureCluster } from "./study-furniture";
import { scienceFloors } from "./science-floor.js";

const [, g, m, h] = scienceFloors;
const ink = 0x272932,
  rail = 0xbbbbb3,
  beige = 0xbeb9ae;

function lockers(b, x, y, z, r, n) {
  const f = furnitureCluster(b, x, y, z, r);
  f.box(0, y + 0.951, 0, 0.379 * n, 1.885, 0.526, 0x4b4c47);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 - n * 0.5) * 0.379;
    f.box(u, y + 0.963, 0.274, 0.371, 1.788, 0.054, i === 7 ? 0xa7a298 : beige);
    f.box(u + 0.071, y + 1.304, 0.302, 0.123, 0.181, 0.014, 0x5d5a57);
    f.box(u + 0.071, y + 1.283, 0.311, 0.083, 0.041, 0.022, ink);
    f.box(u, y + 1.609, 0.303, 0.127, 0.054, 0.023, 0xf8f3df);
    for (const h of [0.271, 0.301, 0.331])
      f.box(u, y + h, 0.303, 0.237, 0.009, 0.017, 0x5d5d58);
  }
  f.restrict(0, 0, n * 0.379, 0.586);
  f.finish(25);
}

function posting(b, x, y, z, r, heading) {
  b.panel(
    x,
    y,
    z,
    2.979,
    1.324,
    r,
    (ctx, w, h) => {
      ctx.fillStyle = "#223649";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffd85f";
      ctx.fillRect(28, 24, 97, 9);
      ctx.fillStyle = "#f2f2ec";
      ctx.font = "bold 30px Arial";
      ctx.fillText(heading, 26, 71);
      for (const [u, v, angle, paper, banner, lines] of [
        [22, 109, -0.04, "#f0e9dc", "#335d76", ["BIOLOGY", "Seminar series"]],
        [222, 98, 0.062, "#ffc838", "#302e31", ["WATERLOO", "Science"]],
        [418, 134, -0.113, "#f9f5ef", "#a6422d", ["POSTER", "Session"]],
        [650, 100, 0.02, "#d7e8ef", "#134985", ["SCISOC", "Get involved"]],
        [843, 104, -0.05, "#eeeeec", "#252832", ["SCIENCE", "Workshops"]],
      ]) {
        ctx.save();
        ctx.translate(u, v);
        ctx.rotate(angle);
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, 158, 231);
        ctx.fillStyle = banner;
        ctx.fillRect(0, 0, 158, 37);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 20px Arial";
        ctx.fillText(lines[0], 9, 26, 137);
        ctx.fillStyle = "#23232a";
        ctx.font = "bold 18px Arial";
        ctx.fillText(lines[1], 9, 65, 143);
        for (let j = 0; j < 3; j++) {
          ctx.fillRect(11, 82 + j * 39, 121 - j * 17, 4);
          ctx.fillRect(11, 93 + j * 39, 116 + j * 9, 3);
          ctx.fillRect(11, 103 + j * 39, 94 + j * 11, 3);
        }
        ctx.fillStyle = "#e7b738";
        ctx.beginPath();
        ctx.arc(79, 5.5, 4, 0, 2 * PI);
        ctx.fill();
        ctx.restore();
      }
    },
    1024,
  );
}
export function commons(b) {
  // The café faces along the glazed diagonal, with a wide gap at the
  // narrowest part of the window wall below the lecture theatre.
  const angle = -Math.atan2(25.25, 37.13);
  const c = furnitureCluster(b, -18.17, 0, 61.76, angle);
  for (const u of [
    4.331, 10.836, 15.143, 25.781, 28.97, 32.071, 35.102, 38.491,
  ]) {
    c.pendant(u, -1.682);
    if (u > 29.5) c.pendant(u, -4.351);
  }
  // All coordinates above are offsets on the glazed line. Use the ground
  // plane for the second group, which is centred at the seating.
  c.finish(55);
  const west = furnitureCluster(b, -18.17, g, 61.76, angle);
  west.cafeSet(3.414, -1.63, 4, 0.025);
  west.cafeSet(6.524, -1.586, 2, -0.075);
  west.cafeSet(9.928, -1.571, 4, 0.006);
  west.cafeSet(13.236, -1.675, 2, 0.061);
  west.cafeSet(5.395, -4.861, 2, 0.083);
  west.cafeSet(9.022, -4.937, 4, 0.195);
  west.finish(44);
  const east = furnitureCluster(b, -18.17, g, 61.76, angle);
  east.cafeSet(25.89, -1.726, 2, 0.046);
  east.cafeSet(29.277, -1.625, 4, -0.078);
  east.cafeSet(32.417, -1.691, 2, 0.114);
  east.cafeSet(35.162, -1.629, 2, 0.015);
  east.cafeSet(38.313, -1.679, 2, -0.095);
  east.cafeSet(30.936, -4.536, 2, -0.054);
  east.cafeSet(34.198, -4.441, 4, 0.083);
  east.cafeSet(37.746, -4.539, 2, 0.045);
  east.finish(57);
  const inside = furnitureCluster(b, 16.55, g, 76.56, 0);
  inside.cafeSet(0.513, -1.859, 4, -0.034);
  inside.cafeSet(3.363, -1.72, 4, 0.067);
  inside.cafeSet(6.378, -1.761, 2, 0.192);
  inside.cafeSet(0.516, 1.178, 4, 0.121);
  inside.cafeSet(3.688, 1.118, 4, -0.041);
  for (const u of [0.406, 3.54, 6.575]) {
    inside.pendant(u, -1.63);
    if (u < 6) inside.pendant(u, 1.21);
  }
  inside.finish();
  const lounge = furnitureCluster(b, 35.118, m, 69.779, -PI / 2);
  lounge.groupTable(-3.33, -2.118, 4);
  lounge.groupTable(3.081, -2.118, 4);
  lounge.groupTable(-3.369, 1.829, 4);
  lounge.groupTable(2.906, 1.829, 4);
  lounge.finish();
  lockers(b, 30.397, m, 69.355, PI / 2, 31);
  const overlook = furnitureCluster(b, 17.047, m, 78.786, 0);
  overlook.groupTable(0.123, -3.019, 3);
  overlook.groupTable(5.221, -2.993, 2);
  overlook.groupTable(0.164, 0.739, 3);
  overlook.groupTable(5.119, 1.29, 2);
  overlook.finish();
  for (const [x, z] of [
    [25.34, 83.166],
    [29.981, 83.166],
    [34.647, 83.166],
    [39.244, 83.166],
  ]) {
    b.box(x, m + 0.382, z, 2.913, 0.425, 0.814, 0x444858);
    b.box(x, m + 0.699, z + 0.382, 2.911, 0.76, 0.204, 0x2b2f3b);
    for (const s of [-1.405, 1.405]) {
      b.box(x + s, m + 0.445, z, 0.171, 0.725, 0.909, 0x2b2f3b);
      for (const v of [-0.31, 0.317])
        b.pole(x + s, m + 0.096, z + v, 0.059, 0.194, rail);
    }
    b.pole(x, m + 0.581, z - 0.911, 0.791, 0.058, 0xd0a76c);
    b.pole(x, m + 0.293, z - 0.911, 0.068, 0.578, rail);
    b.pole(x, m + 0.035, z - 0.911, 0.364, 0.069, rail);
    b.contact(x, z - 0.217, 3.995, 2.69, m + 0.013);
    b.walls.between(3.68, 5.62).rect(x, z - 0.473, 2.989, 1.842, false);
  }
  const b2 = furnitureCluster(b, 38.122, m, 31.29, -PI / 2);
  for (const d of [-8.713, -5.131, -1.023, 1.497, 4.601, 9.438])
    b2.pair(d, 0.987);
  b2.finish();
  b.actions.push(
    {
      x: 38.594,
      z: 32.628,
      y: m,
      building: "B2",
      name: "Study in the Biology corridor",
    },
    {
      x: 34.978,
      y: m,
      z: 70.471,
      building: "STC",
      name: "Study in the student commons",
    },
  );
  // The lab noticeboards occupy the three large aluminium cases.
  for (const y of [g, m, h]) {
    posting(b, -12.927, y + 1.53, 26.975, 0, "Biology");
    posting(b, 13.84, y + 1.53, 29.916, PI, "Science");
    posting(b, 29.846, y + 1.53, 26.975, 0, "Department of Biology");
    b.sign(
      38.124,
      y + 2.68,
      27.026,
      0.99,
      0.219,
      0,
      y === m ? "QNC   ↑" : "BIOLOGY 2",
    );
    b.box(38.124, y + 3.189, 26.999, 0.081, 0.869, 0.033, rail);
  }
  b.sign(
    37.97,
    7.088,
    36.031,
    3.251,
    0.236,
    PI,
    "Science Teaching Complex     ↑",
  );
  b.sign(37.97, 7.088, 36.25, 3.251, 0.236, 0, "Quantum Nano Centre     ↑");
  // Noticeboard across from the club doors, paired water stations,
  // the projecting print kiosk and sorted bins under the blue wall.
  for (const [z, name] of [
    [56.452, "SCIENCE SOCIETY"],
    [61.309, "CHEM CLUB"],
    [67.323, "PHYSICS CLUB"],
  ]) {
    b.sign(23.402, 1.863, z, 2.061, 0.216, PI / 2, name, "#25374e");
    for (const d of [-0.61, 0, 0.61]) {
      b.box(
        23.416,
        1.341,
        z + d,
        0.092,
        0.567,
        0.451,
        d === 0 ? 0xe3f2f1 : 0xf1e5cc,
      );
      for (const h of [1.303, 1.398, 1.494])
        b.box(23.467, h, z + d, 0.011, 0.024, 0.318, 0x858da0);
    }
  }
  const wall = b.walls.between(-0.4, 1.88);
  for (const [x, c] of [
    [16.437, 0x305487],
    [17.122, 0x336343],
    [17.808, 0x43464b],
  ]) {
    b.box(x, g + 0.482, 53.869, 0.656, 0.964, 0.589, 0xa5acaa);
    b.box(x, g + 0.941, 53.869, 0.638, 0.06, 0.566, c);
    b.box(x, g + 0.979, 53.871, 0.476, 0.044, 0.219, ink);
    b.box(x, g + 0.676, 53.559, 0.494, 0.239, 0.044, c);
  }
  wall.rect(17.127, 53.866, 2.041, 0.628, false);
  b.box(-4.039, g + 0.713, 54.139, 1.647, 1.406, 0.893, 0xcdcbc5);
  b.box(-4.048, g + 1.473, 54.079, 1.397, 0.171, 0.789, rail);
  b.box(-4.497, g + 1.612, 53.875, 0.466, 0.23, 0.292, ink);
  b.box(-4.041, g + 1.121, 53.689, 1.526, 0.192, 0.174, ink);
  b.box(-4.109, g + 1.061, 53.57, 1.061, 0.042, 0.469, 0xf0ece4);
  b.sign(
    -4.303,
    g + 0.699,
    53.666,
    0.811,
    0.239,
    PI,
    "W PRINT",
    "#272b31",
    "#ffe080",
  );
  wall.rect(-4.035, 54.115, 1.673, 1.019, false);
  for (const x of [-8.249, -7.284]) {
    b.box(x, g + 0.711, 54.16, 0.773, 1.402, 0.806, ink);
    b.box(x, g + 0.648, 53.755, 0.718, 1.185, 0.069, rail);
    b.box(x, g + 0.786, 53.696, 0.629, 0.212, 0.107, ink);
    b.box(x, g + 0.987, 53.554, 0.661, 0.083, 0.457, rail);
    b.pole(x + 0.231, g + 1.073, 53.533, 0.058, 0.171, rail);
  }
  wall.rect(-7.813, 54.127, 1.756, 0.917, false);
}
