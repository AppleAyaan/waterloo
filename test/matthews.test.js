import test from "node:test";
import assert from "node:assert/strict";
import { Group, Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import { groundY } from "../src/motion.js";
import {
  mFrame,
  inM,
  matthewsDoors,
  matthewsStairs,
} from "../src/matthews-floor.js";
import {
  bmhChairs,
  matthewsSeats,
  wheelchair1016,
} from "../src/matthews-seats.js";
import { hallmanLevels } from "../src/hallman-floor.js";
const { world, doors } = await offlineWorld({
  withBuildings: ["BMH", "AHS", "LHI"],
});
const fixed = new Group();
fixed.children.push(
  ...world.group.children.filter((g) => !g.name.startsWith("Doors · ")),
);
const cast = indexRoutes(world.group);
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0);
const [one, two, three] = hallmanLevels;
const h = (u, v, y) => [...inM(u, v), y];
const pt = ([p, q, y]) => [...mFrame.point(p, q), y];
const J = h(-7.387, -5.591, one),
  green = h(31.751, -5.022, one),
  lobby = [49.301, 19.167, one];
const west = [-0.154, -17.976, one],
  link = [50.019, -3.184, one];
const paths = [
  [
    "2402 to its south alcove",
    [
      [24.294, 6.411, two],
      [24.162, 11.957],
      [25.388, 13.392],
      [25.381, 16.52, two],
    ],
  ],
  [
    "2518 to 2503A via 2515",
    [
      [20.116, 11.612, two],
      [20.112, 12.921],
      [23.546, 16.237],
      [26.091, 18.989],
      [27.982, 20.723],
      [29.353, 21.289],
      [31.441, 21.393, two],
    ],
  ],
  [
    "Stair H from the atrium",
    [
      [34.131, 20.447, one],
      [34.152, 22.867],
      [33.674, 22.939, one],
    ],
  ],
  [
    "2503A to stair H",
    [
      [30.953, 21.484, two],
      [36.326, 21.26],
      [36.178, 23.074],
      [34.729, 23.081],
      [34.122, 24.276, two],
    ],
  ],
  [
    "J lobby to 2420",
    [
      h(-8.433, -4.858, two),
      h(-2.119, -4.843),
      [3.083, -7.976],
      [14.709, -7.847],
      [14.697, -6.081, two],
    ],
  ],
  [
    "Student lounge to the shop",
    [
      [43.564, 23.423, one],
      [44.071, 27.483],
      [44.249, 30.679],
      [44.243, 32.931],
      [44.648, 33.308, one],
    ],
  ],
  [
    "Student lounge to the study room",
    [
      [43.564, 23.423, one],
      [44.071, 27.483],
      [42.904, 30.549],
      [42.913, 32.341],
      [42.429, 33.689, one],
    ],
  ],
  [
    "1021 from 1018",
    [
      [31.439, 1.239, one],
      [35.425, 1.103],
      [35.427, 2.907],
      [35.451, 4.889, one],
    ],
  ],
  [
    "1020 from 1018",
    [
      [30.761, 2.638, one],
      [30.793, 5.277],
      [32.302, 5.302, one],
    ],
  ],
  [
    "2402 both doors",
    [
      [20.147, 1.029, two],
      [21.479, 1.03],
      [21.358, 3.799],
      [21.347, 11.834],
      [20.127, 11.836, two],
    ],
  ],
  [
    "Hallman North gallery through 3801",
    [
      [50.963, -3.471, three],
      [50.929, 1.281],
      [51.11, 4.281],
      [51.091, 5.748],
      [54.85, 5.656],
      [55.72, 6.913],
      [55.845, 18.885],
      [55.636, 21.09],
      [51.323, 21.108],
      [49.104, 20.975, three],
    ],
  ],
  [
    "H landing to the office passage",
    [
      [34.283, 24.162, three],
      [35.896, 24.16],
      [35.763, 25.077],
      [35.799, 31.304],
      [35.791, 38.801],
      [40.712, 38.896],
      [51.13, 38.781],
      [51.136, 35.121, three],
    ],
  ],

  [
    "EXP into 1431 and out to the Green",
    [
      west,
      [-0.162, -15.021],
      [-0.221, -10.421],
      J,
      h(-3.806, -5.56),
      h(16.539, -5.281),
      h(24.83, -5.288),
      green,
      h(31.77, -2.098),
      h(31.769, 0.141, 0),
    ],
  ],
  [
    "1432 out to the sculpture court",
    [west, [-0.182, -15.794], [0.936, -15.862], [3.073, -15.814, 0]],
  ],
  [
    "Green to Hallman North",
    [
      green,
      [27.768, 19.057],
      [30.414, 19.112],
      [33.387, 19.124],
      [41.517, 19.201],
      lobby,
      [49.609, 10.143],
      [50.518, 4.126],
      [50.517, 0.912],
      link,
    ],
  ],
  [
    "1431 to seminar 1633 via Stair J lobby",
    [
      J,
      h(-6.774, -5.117),
      h(-6.764, -2.419),
      h(-8.511, -2.327),
      h(-8.814, -1.292),
      h(-10.43, -1.292),
      h(-10.53, -2.693, one),
    ],
  ],
  [
    "Atrium to 1005",
    [
      [35.266, 19.051, one],
      [35.251, 17.79],
      [35.248, 16.519],
      [35.217, 12.669],
      [35.103, 9.429],
      [34.029, 9.348],
      [32.964, 8.938, one],
    ],
  ],
  [
    "1016 both exits and front",
    [
      [36.429, 18.82, one],
      [36.421, 15.48],
      [36.591, 9.244],
      [45.484, 9.215],
      [45.46, 15.13],
      [45.448, 18.841, one],
    ],
  ],
  [
    "1035 through the AHSUM storefront",
    [
      lobby,
      [43.571, 19.992],
      [43.564, 23.423],
      [44.071, 27.483],
      [49.079, 30.518],
      [49.997, 31.123],
      [51.431, 31.139, one],
    ],
  ],
  [
    "AHSUM to the Computing Lab",
    [
      [51.453, 31.113, one],
      [51.987, 32.381],
      [54.714, 32.447],
      [55.196, 36.321, one],
    ],
  ],
  [
    "1037 from 1516",
    [
      [52.699, 30.931, one],
      [51.508, 31.12],
      [51.438, 32.503],
      [50.163, 32.511, one],
    ],
  ],
  [
    "1048 via 1521",
    [
      [37.194, 20.164, one],
      [37.461, 23.625],
      [37.509, 31.44],
      [37.762, 36.678],
      [37.796, 39.333, one],
    ],
  ],
  [
    "North entrance to 1023",
    [
      link,
      [50.569, 0.931],
      [50.515, 3.271],
      [48.049, 6.711],
      [45.671, 6.71],
      [45.426, 1.093],
      [44.005, 1.124],
      [43.991, 3.102, one],
    ],
  ],
  [
    "1019 via 1018",
    [
      [29.773, 1.172, one],
      [30.773, 2.641],
      [32.287, 2.625, one],
    ],
  ],
  [
    "Upper atrium to 2116",
    [
      [50.981, -3.414, two],
      [50.811, 6.076],
      [47.161, 6.094],
      [45.892, 6.492],
      [45.853, 8.751, two],
    ],
  ],
  [
    "Hallman to the Dean's suite",
    [
      [50.95, -3.412, three],
      [50.933, 1.348],
      [51.032, 5.767],
      [54.367, 5.749],
      [55.902, 6.954],
      [55.971, 18.577],
      [56.932, 19.372],
      [57.843, 21.044],
      [57.841, 18.812, three],
    ],
  ],
  [
    "Sanctuary from the elevator",
    [
      [49.213, 20.988, three],
      [51.406, 21.387],
      [51.394, 27.626],
      [51.383, 35.037],
      [52.823, 35.036, three],
    ],
  ],
  [
    "2420 via 2517",
    [
      [1.137, -7.786, two],
      [14.731, -7.963],
      [14.688, -5.786, two],
    ],
  ],
  [
    "2402 from 2518",
    [
      [20.151, -7.652, two],
      [20.146, 1.053],
      [20.127, 11.786],
      [22.178, 11.841, two],
    ],
  ],
  [
    "Upper corridor to the lab and 2503",
    [
      h(-8.672, -4.846, two),
      h(-3.354, -4.834),
      h(12.872, -4.843),
      h(24.017, -4.858),
      h(31.163, -5.098),
      [27.968, 20.873],
      [29.422, 21.342],
      [31.659, 21.362],
      [44.467, 21.258],
      [49.407, 21.227],
      [51.153, 20.412],
      [51.09, 14.031],
      [53.347, 14.041, two],
    ],
  ],
];
for (const [i, y] of hallmanLevels.entries()) {
  const doorZ = i === 0 ? 4.329 : i === 1 ? 4.314 : 4.309;
  paths.push([
    "Stair F threshold " + (i + 1),
    [
      [51.126, doorZ, y],
      [53.026, doorZ],
      [53.547, 3.701, y],
    ],
  ]);
  paths.push([
    "Stair G threshold " + (i + 1),
    [
      [58.965, 21.192, y],
      [59.018, 22.944],
      [59.364, 23.394, y],
    ],
  ]);
}
for (const [id, q, s] of [
  ["2219", 8.063, 9.725],
  ["2217", 10.956, 12.836],
  ["2216", 14.037, 19.084],
]) {
  const v = id === "2216" ? 19.283 : id === "2217" ? 13.032 : 9.851;
  paths.push([
    id + " through both doors",
    [
      [51.064, q, two],
      [52.484, q],
      [52.501, v],
      [55.707, v],
      [57.117, s, two],
    ],
  ]);
}
for (const { name, runs } of matthewsStairs)
  for (const [i, { out, back }] of runs.entries()) {
    const a = (f) => [...f.at(-0.608, 0), f.low],
      c = (f) => [...f.at(f.run + 0.587, 0), f.high];
    paths.push([
      "Stair " + name + " " + (i + 1),
      [a(out), c(out), a(back), c(back)],
    ]);
  }

function checkSupport([u, v, h], points) {
  for (const [x, z] of points) {
    const n = Math.max(1, Math.ceil(Math.hypot(x - u, z - v) / 0.097));
    for (let i = 0; i <= n; i++) {
      const [a, c] = mFrame.point(u + (i / n) * (x - u), v + (i / n) * (z - v));
      const y = groundY(a, c, h),
        at = [a, y, c].map((n) => n.toFixed(3)).join(", ");
      assert.ok(Math.abs(y - h) < 0.167, "drop at " + at);
      h = y;
      const p = new Vector3(a, h + 0.215, c);
      assert.ok(
        cast([fixed], new Raycaster(p, down, 0, 0.433)),
        "unsupported at " + at,
      );
      assert.ok(
        !cast([fixed], new Raycaster(p, up, 0.014, 1.686)),
        "clipped at " + at,
      );
    }
    u = x;
    v = z;
  }
}
for (const [name, points] of paths)
  test("Matthews · " + name, () => {
    for (let i = 0; i < 790; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, points.map(pt), points[0][2], doors);
    checkSupport(points[0], points.slice(1));
  });

test("Every Matthews threshold clears head and feet", () => {
  for (const d of matthewsDoors) {
    const q = (l) => [
      d.x + l * Math.sin(d.angle),
      d.z + l * Math.cos(d.angle),
      d.y,
    ];
    checkSupport(q(-0.497), [q(0.497)]);
  }
});

test("The rows follow the booking inventory and chair returns are clear", () => {
  for (const [room, count] of [
    [1005, 50],
    [1016, 60],
    [1019, 4],
    [1020, 4],
    [1021, 12],
    [1023, 6],
    [1037, 1],
    [1048, 12],
    [2116, 20],
    [2216, 10],
    [2217, 4],
    [2219, 4],
    [2402, 24],
    [2420, 10],
    [3119, 24],
    [1034, 8],
  ]) {
    assert.equal(
      bmhChairs.filter((c) => c.room === room).length,
      count,
      "BMH " + room,
    );
  }
  const [x, z] = mFrame.point(...wheelchair1016);
  assert.equal(world.walls.blocked({ x, z, y: one }, 0.372), false);
  for (const {
    approach: [x, z, y],
    id,
  } of matthewsSeats) {
    assert.equal(world.walls.blocked({ x, z, y }, 0.302), false, id);
    assert.ok(Math.abs(groundY(x, z, y) - y) < 0.055, id);
  }
});

test("Outside views through both stairwells, the offices, 1048 and both arms of the skylight", () => {
  for (const [x, y, z, a, h, b] of [
    [34.417, 1.748, 40, 34.417, 1.748, 42.21],
    [31.535, 5.72, 35.985, 30, 5.72, 35.985],
    [57.36, 5.61, 2, 57.36, 5.61, 0.1],
    [68.15, 9.183, 12.117, 73.812, 9.183, 12.117],
    [33.75, 1.638, 33.177, 31.11, 1.638, 33.177],
    [53.76, 5.57, -0.365, 52.378, 5.57, -1.713],
    [42.231, 5.3, 18.729, 42.231, 14.15, 18.729],
    [48.534, 1.673, 11.263, 48.534, 14.11, 11.263],
    [28.627, 8.831, 24.422, 26.74, 8.831, 24.422],
    [60.106, 1.663, 7.1, 60.106, 1.663, 2.1],
  ]) {
    const [wx, wz] = mFrame.point(x, z),
      [px, pz] = mFrame.point(a, b);
    const p = new Vector3(wx, y, wz),
      d = new Vector3(px - wx, h - y, pz - wz);
    const ray = new Raycaster(p, d.clone().normalize(), 0.002, d.length());
    ray.layers.enableAll();
    const hits = ray.intersectObject(world.group.getObjectByName("BMH"), true);
    const at = "from " + [x, y, z].join(", ");
    assert.deepEqual(
      hits.map((i) => i.object.userData.surface),
      ["Science vision"],
      at,
    );
    const { face, object } = hits[0];
    assert.ok(
      object.material.transparent &&
        !object.material.depthWrite &&
        object.material.opacity < 0.25,
      at,
    );
    const dot = face.normal
      .clone()
      .transformDirection(object.matrixWorld)
      .dot(d.normalize());
    assert.ok(dot > (h === y ? 0.963 : 0.68), at);
  }
});
