// Teaching rooms round the MC courtyard. Centre lines and jambs from
// the December 2023 plan. The east stairs are at the top of the drawing.
import { mcGrid, mcRoom, fifth, westLandings } from "./mc-grid.js";
const PI = Math.PI;
const left = -PI / 2,
  right = PI / 2;

// Number of chairs along each edge of the rectangular table, clockwise
// from the front. The two study tables have individual chairs drawn.
const boardroom = {
  number: "5201",
  frame: mcRoom(27.965, 7.159),
  width: 5.459,
  depth: 8.119,
  annex: [2.729, 4.258, 5.217, 8.119],
  table: [0.087, 4.095, 1.715, 4.786, 2, 7, 2, 7],
};
const pureMath = [
  {
    number: "5403",
    frame: mcRoom(-31.068, -4.282, PI),
    width: 4.89,
    depth: 10.241,
    table: [0, 4.982, 1.196, 6.878, 1, 10, 1, 10],
  },
  {
    number: "5413",
    frame: mcRoom(-28.527, -7.995, right),
    width: 4.321,
    depth: 12.234,
    table: [0, 5.87, 1.084, 7.913, 1, 11, 1, 11],
  },
];
const maths = [
  {
    number: "5417",
    frame: mcRoom(-8.969, -5.784, PI),
    width: 9.29,
    depth: 8.783,
    annex: [-5.718, -4.645, 0, 4.381],
    range: 37,
    // Five rows of three-seat tables, with the six-foot side table
    // between the west aisle and the drop screen.
    runs: [2.115, 3.183, 4.251, 5.319, 6.387].flatMap((z) => [
      [z, -2.802, -0.59, 3],
      [z, 0.59, 2.802, 3],
    ]),
    loose: true,
  },
  {
    number: "5479",
    frame: mcRoom(-8.969, 6.448),
    width: 9.29,
    depth: 9.067,
    annex: [4.645, 5.718, 0, 4.463],
    range: 37,
    runs: [2.252, 3.36, 4.468, 5.576, 6.684].flatMap((z) => [
      [z, -3.054, -0.688, 3],
      [z, 0.688, 3.054, 3],
    ]),
    loose: true,
  },
];

export const tutte = {
  number: "5501",
  frame: mcRoom(-28.028, 0.395, right),
  width: 12.246,
  depth: 11.347,
  // The Faculty film shows short front and back banks, wider at the
  // centre. The C&O inventory counts the three wall benches separately.
  rows: [
    [3.139, 4],
    [4.124, 5],
    [5.109, 5],
    [6.094, 5],
    [7.079, 5],
    [8.064, 3],
  ],
  benches: [2.311, 5.554, 8.807],
};
export const commons = [
  {
    number: "5437",
    frame: mcRoom(20.237, -14.608),
    width: 5.65,
    range: 33,
    depth: 3.563,
    table: [0, 1.754, 2.254, 1.031, 3, 1, 3, 1],
  },
  {
    number: "5459",
    frame: mcRoom(20.237, 11.803),
    width: 5.65,
    range: 33,
    depth: 3.822,
    table: [0, 1.965, 2.254, 1.031, 3, 1, 3, 1],
  },
];
export const fifthClasses = [
  boardroom,
  ...pureMath,
  ...maths,
  tutte,
  ...commons,
];
for (const r of fifthClasses) r.y = fifth;

export function seminarSeats(r) {
  const seats = [];
  function chair(u, v, facing, stand, bench = false) {
    const [x, z] = r.frame.point(u, v);
    const seat = {
      id: "MC/" + r.number + "/" + seats.length,
      x,
      z,
      y: r.y + 0.467,
      u,
      v,
      facing,
      angle: r.frame.angle + facing,
      bench,
    };
    if (stand) seat.approach = [...r.frame.point(...stand), r.y];
    seats.push(seat);
  }
  if (r === tutte) {
    for (const [v, n] of r.rows) {
      for (const side of [-1, 1])
        for (let j = 0; j < n; j++) {
          const u = side * (0.964 + j * 0.789);
          let stand;
          if (!j) stand = [side * 0.245, v];
          else if (j === n - 1) stand = [u + side * 0.744, v];
          chair(u, v, PI, stand);
        }
    }
    for (const z of r.benches)
      for (const offset of [-0.833, -0.278, 0.278, 0.833]) {
        const v = z + offset;
        chair(-5.691, v, right, [-4.891, v], true);
      }
  } else {
    const [cx, cz, w, d, n, e, s, a] = r.table;
    const l = cx - w / 2,
      h = cx + w / 2,
      near = cz - d / 2,
      far = cz + d / 2;
    for (const side of [-1, 1]) {
      const horizontal = side > 0 ? s : n,
        along = side > 0 ? e : a;
      for (let j = 0; j < horizontal; j++) {
        const u = l + ((j + 0.5) * w) / horizontal,
          v = cz + side * (d / 2 + 0.361);
        const stand = v + side * 0.742;
        chair(
          u,
          v,
          side > 0 ? PI : 0,
          stand > 0.401 && stand < r.depth - 0.401 ? [u, stand] : undefined,
        );
      }
      for (let j = 0; j < along; j++) {
        const u = cx + side * (w / 2 + 0.376),
          v = near + ((j + 0.5) * (far - near)) / along;
        const stand = u + side * 0.739;
        chair(
          u,
          v,
          side > 0 ? left : right,
          Math.abs(stand) < r.width / 2 - 0.384 ? [stand, v] : undefined,
        );
      }
    }
  }
  return seats;
}

export function seminarHeads(level, records) {
  return records.map(([room, side, x, z, angle, width, hinge, swing]) => ({
    classroom: room,
    name: room + " " + side,
    storey: room[0],
    building: "MC",
    internal: true,
    x,
    z,
    y: level,
    angle,
    width,
    clear: width - 0.091,
    single: !!hinge,
    hinge,
    swing,
  }));
}

export function worldHead(d) {
  const [x, z] = mcGrid.point(d.x, d.z);
  return { ...d, x, z, angle: d.angle + mcGrid.angle };
}

export const fifthHeads = seminarHeads(fifth, [
  ["5403", "5824", -29.281, -14.571, PI, 0.913, -1, -1],
  ["5413", "5819", -17.798, -10.207, PI, 1.827, 0, 1],
  ["5417", "5824", -5.405, -14.571, PI, 1.929, 0, -1],
  ["5479", "5826", -5.405, 15.57, 0, 1.929, 0, -1],
  ["5501", "east", -16.619, -3.427, right, 1.817, 0, 1],
  ["5501", "west", -16.619, 4.227, right, 1.817, 0, 1],
  ["5201", "5821", 25.156, 7.738, left, 1.018, -1, -1],
  ["5201", "5201A", 30.139, 15.359, 0, 1.064, 1, 1],
]);
export const fifthDoors = fifthHeads.map(worldHead);
fifthDoors.push(westLandings[1]);
