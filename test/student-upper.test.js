import {
  nestLevel,
  studyLevel,
  northFlights,
} from "../src/student-north-floor.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walkBothWays } from "./walk.js";
import {
  studentDoors,
  union,
  balcony,
  lounge,
  tower,
} from "../src/student-floor.js";
import { meetingWells } from "../src/student-atrium.js";
import { outward, returning } from "../src/student-switchback.js";

const { world, doors } = await offlineWorld({ withBuildings: ["SLC", "PAC"] });
const cast = indexRoutes(world.group);
const groups = [
  "SLC",
  "PAC",
  "SLC Market",
  "SLC Brubakers",
  "SLC 2",
  "SLC 3",
  "SLC PAC",
  "SLC Great Hall",
].map((name) => world.group.getObjectByName(name));
function vector(u, v, h) {
  const [x, z] = union.point(u, v);
  return new Vector3(x, h, z);
}
function clear(name, start, end) {
  const v = end.clone().sub(start);
  const hit = cast(
    groups,
    new Raycaster(start, v.clone().normalize(), 0.001, v.length()),
  );
  assert.ok(!hit, name + " blocked at " + hit?.point.toArray());
}
for (const d of studentDoors.filter(
  (d) => d.name === "1519" || (d.y > 3 && d.internal && d.name !== "Red South"),
)) {
  test(
    "The SLC " +
      d.name +
      " opening clears fixed joinery, partitions and furnishings",
    () => {
      const [u, v] = union.local(d.x, d.z);
      const a = d.angle - union.angle;
      for (const offset of [-0.17, 0.17])
        for (const high of [0.215, 1.27, 1.879]) {
          const at = (t) =>
            vector(
              u + t * Math.sin(a) + offset * Math.cos(a),
              v + t * Math.cos(a) - offset * Math.sin(a),
              d.y + high,
            );
          clear(d.name, at(-0.66), at(0.66));
        }
    },
  );
}
test("The stacked flights and landings of 1519, 2508 and 3505 have headroom", () => {
  for (const f of tower) {
    for (const lane of [outward, returning])
      for (let u = -22.179; u <= f.east + 0.725; u += 0.118) {
        const y = f.height(u, lane);
        for (const v of [lane - 0.23, lane + 0.23])
          clear(
            "Stair " + [u, v, y],
            vector(u, v, y + 0.284),
            vector(u, v, y + 2.082),
          );
      }
  }
});
for (const [[left, front], [right], [, rear]] of meetingWells) {
  test(
    "The " +
      (left < 0 ? "west" : "east") +
      " light well opens between 01 and 02",
    () => {
      for (const u of [left + 0.983, right - 0.983])
        for (const v of [front + 1.424, rear - 1.424]) {
          clear("Wells " + [u, v], vector(u, v, 1.899), vector(u, v, 6.879));
        }
    },
  );
}
for (const [name, y, points] of [
  [
    "2132",
    balcony,
    [
      [9.004, -25.826],
      [8.995, -20.516],
      [8.997, -18.589],
    ],
  ],
  [
    "2133",
    balcony,
    [
      [2.285, -25.771],
      [2.285, -23.588],
      [4.453, -23.588],
    ],
  ],
  [
    "2136",
    balcony,
    [
      [-3.443, -25.771],
      [-3.443, -23.588],
      [-5.772, -23.588],
    ],
  ],
  [
    "2134 and 2135",
    balcony,
    [
      [-4.235, -25],
      [-4.235, -20.916],
      [3.026, -20.916],
      [3.026, -25],
    ],
  ],
  [
    "2139",
    balcony,
    [
      [-11.72, -37.846],
      [-11.543, -47.227],
      [-14.74, -47.168],
    ],
  ],
  [
    "3106A",
    lounge,
    [
      [-13.007, -30.295],
      [-8.899, -30.295],
      [-5.216, -31.998],
    ],
  ],
  [
    "3106 north",
    lounge,
    [
      [-11.74, -53.055],
      [-10.57, -55.492],
      [-8.334, -53.042],
      [-7.617, -49.836],
    ],
  ],
  [
    "3202",
    lounge,
    [
      [-11.74, -53.055],
      [-10.75, -55.52],
      [-7.758, -59.612],
      [-5.918, -59.083],
      [-4.216, -60.182],
      [-2.799, -61.367],
    ],
  ],
  [
    "3221",
    studyLevel,
    [
      [-35.774, -83.254],
      [-39.061, -83.251],
      [-41.457, -82.798],
      [-42.658, -82.716],
    ],
  ],
  [
    "3223",
    studyLevel,
    [
      [-35.774, -84.414],
      [-39.053, -84.416],
      [-42.922, -84.542],
      [-43.299, -86.481],
    ],
  ],
  [
    "3229",
    studyLevel,
    [
      [-39.694, -94.735],
      [-39.694, -92.205],
    ],
  ],
  [
    "3231",
    studyLevel,
    [
      [-40.845, -94.735],
      [-40.845, -92.205],
    ],
  ],
  [
    "3233",
    studyLevel,
    [
      [-45.957, -94.735],
      [-45.957, -92.205],
    ],
  ],
]) {
  test("Walk through " + name + " and back out to the SLC gallery", () => {
    for (let j = 0; j < 810; j++) doors.step(null, 1 / 90);
    walkBothWays(
      world.walls,
      points.map((p) => [...union.point(...p), y]),
      y,
      doors,
    );
  });
}

for (const [i, f] of northFlights.entries()) {
  test(
    "East gallery headroom SLC " + ["3808A", "3808B", "3812A", "3812B"][i],
    () => {
      for (const side of [-0.27, 0.27]) {
        for (let t = -0.53; t < f.run + 0.53; t += 0.16) {
          const [x, z] = f.at(t, f.width * side);
          const y = f.surface(t);
          clear(
            "Flight " + [x, z, y],
            new Vector3(x, y + 0.243, z),
            new Vector3(x, y + 2.124, z),
          );
        }
      }
    },
  );
}
for (const [name, path] of [
  [
    "3501 via 3808A steps and the Nest",
    [
      [...union.point(-11.77, -53.055), lounge],
      [-36.542, -151.923, lounge],
      [-36.497, -155.722, lounge],
      [-33.946, -155.914, lounge],
      [-29.277, -155.797, lounge],
      [-25.359, -155.774, nestLevel],
      [-23.754, -155.708, nestLevel],
      [-23.53, -147.25, nestLevel],
    ],
  ],
  [
    "3808B ramp",
    [
      [-36.327, -154.011, lounge],
      [-25.393, -154.011, nestLevel],
      [-23.776, -154.011, nestLevel],
    ],
  ],
  [
    "3812A to the service offices",
    [
      [-22.909, -149.817, nestLevel],
      [-22.909, -158.42, nestLevel],
      [-22.909, -163.047, studyLevel],
      [-22.911, -181.31, studyLevel],
    ],
  ],
  [
    "3812B to the service offices",
    [
      [-22.903, -151.875, nestLevel],
      [-20.03, -151.875, nestLevel],
      [-20.03, -171.179, studyLevel],
      [-23.34, -172.1, studyLevel],
    ],
  ],
]) {
  test(name + " and back", () => {
    walkBothWays(world.walls, path, path[0][2], doors);
  });
}

const junction = [
  [-23.424, -175.683, studyLevel],
  [-23.525, -184.291, studyLevel],
  [-32.382, -184.281, studyLevel],
  [-34.337, -186.349, studyLevel],
  [...union.point(-33.342, -85.935), studyLevel],
];
for (const [target, branch] of [
  [
    "3906 and 3223",
    [
      [-36.021, -84.391],
      [-39.087, -84.412],
    ],
  ],
  [
    "3907 and 3231",
    [
      [-35.711, -89.361],
      [-36.436, -94.493],
      [-40.834, -94.516],
      [-40.832, -92.17],
    ],
  ],
  [
    "the multi-faith room lobby",
    [
      [-35.893, -89.822],
      [-36.014, -94.488],
      [-41.226, -98.671],
      union.local(-35.867, -207.316),
      union.local(-34.389, -214.272),
    ],
  ],
]) {
  test("The grade holds from student services to " + target, () => {
    walkBothWays(
      world.walls,
      [...junction, ...branch.map((p) => [...union.point(...p), studyLevel])],
      studyLevel,
      doors,
    );
  });
}

test("Each bay of 3221 has one pane and a clear view over PAC", () => {
  for (const u of [-44.212, -42.473, -40.827]) {
    const from = vector(u, -77.832, studyLevel + 1.637);
    const to = vector(u, -75.714, studyLevel + 1.637);
    const ray = new Raycaster(
      from,
      to.clone().sub(from).normalize(),
      0.001,
      from.distanceTo(to),
    );
    ray.layers.enableAll();
    const faces = ray
      .intersectObject(groups[0], true)
      .map((h) => h.object.userData.surface);
    assert.deepEqual(faces, ["Science vision"]);
  }
});
