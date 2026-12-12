import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--enable-webgl", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (
      msg.type() === "error" &&
      /THREE.WebGLProgram|WebGL:|GL_INVALID/.test(msg.text())
    )
      errors.push(msg.text().slice(0, 1600));
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5173/");
  await page.waitForFunction(() => window.debugGame);
  const results = await page.evaluate(async () => {
    const g = window.debugGame,
      { p, pose } = g;
    // Force compilation of local materials. Stepping the player in a
    // single task can otherwise skip every intermediate render.
    g.travel(g.byId.E3);
    p.place(267.74, 27.96, 0, 6.045);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    g.travel(g.byId.E6);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    g.travel(g.byId.LZ);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    g.travel(g.byId.DS);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    // A sign may never face the camera on these walks. Exercise every
    // remaining lazy drawing once, releasing each backing store at once.
    const tested = new Set();
    g.world.group.traverse((o) => {
      const m = o.material,
        map = m?.map;
      if (!map?.isCanvasTexture || map.image || tested.has(map)) return;
      tested.add(map);
      m.onBeforeRender();
      if (!map.image?.width || !map.image.height)
        throw Error("No sign image at " + o.position.toArray());
      map.dispose();
    });
    if (!tested.size) throw Error("No lazy signs found");
    const { shopRoutes } = await import("/scripts/plaza-routes.js");
    const { outlets } = await import("/src/directory.js");
    const failures = [];
    let visited = 0,
      counters = 0;
    for (const place of Object.values(g.byId).filter((q) => q.interior)) {
      g.travel(place);
      let near = Infinity;
      for (let i = 0; i < 1620; i++) {
        const distance = Math.hypot(p.x - place.x, p.z - place.z);
        near = Math.min(near, distance);
        if (distance < (place.store ? 2.44 : 3.6)) break;
        p.step(
          1 / 90,
          { x: 0, y: 1, run: true },
          Math.atan2(p.x - place.x, p.z - place.z),
          g.active.walls,
          false,
        );
      }
      if (near >= (place.store ? 2.44 : 3.6))
        failures.push([place.id, "door", near]);
      g.enter(place);
      visited++;
      const stores = g.active.actions.filter(
        (a) => a.store && (!place.walkIn || a.building === place.id),
      );
      if (stores.length !== (place.store ? 1 : outlets[place.id]?.length || 0))
        failures.push([place.id, "missing"]);
      if (place.store) {
        const goal = stores[0];
        for (
          let i = 0;
          i < 200 && Math.hypot(p.x - goal.x, p.z - goal.z) > 1.7;
          i++
        )
          p.step(
            1 / 90,
            { x: 0, y: 1, run: true },
            Math.atan2(p.x - goal.x, p.z - goal.z),
            g.active.walls,
            !place.walkIn,
          );
        if (Math.hypot(p.x - goal.x, p.z - goal.z) > 2.19)
          failures.push([place.id, "aisle"]);
      }
      stores.forEach((a, i) => {
        counters++;
        g.enter(place, i);
        if (!document.querySelector("#action").textContent.includes(a.name))
          failures.push([place.id, a.name, "prompt"]);
        if (
          g.active.walls.resolve(p, 0.31) ||
          g.active.layout.some(
            ([x, z, w, d, bh]) =>
              (bh === undefined || Math.abs(p.y - bh) < 1.81) &&
              Math.abs(x - p.x) < w / 2 &&
              Math.abs(z - p.z) < d / 2,
          )
        )
          failures.push([place.id, a.name, "obstruction"]);
      });
    }
    // Run the real steering and collision solver through each MC doorway,
    // around its turns to the 2084 junction and back out again.
    const { mcLanding } = await import("/src/mc-floor.js");
    const { engineeringRoutes } =
      await import("/scripts/engineering-routes.js");
    const { courtPoint } = await import("/src/pac.js");
    const { point } = await import("/src/island.js");
    const { crossings } = await import("/src/creek-floor.js");
    const { rampFrame } = await import("/src/science-court-floor.js");
    const { fed } = await import("/src/federation-floor.js");
    const { union, mainLevel, balcony, lounge, flex, flock, upperNorth } =
      await import("/src/student-floor.js");
    const sl = (...path) =>
      path.map(([u, v, y = mainLevel]) => [...union.point(u, v), y]);
    const hall = (...points) => points.map((q) => fed.point(...q));
    const { x, z } = mcLanding;
    g.travel(g.byId.MC);
    const { indexRoutes } = await import("/scripts/route-geometry.js");
    const intersection = indexRoutes(g.world.group);
    const studentMeshes = g.world.group.children.filter((o) =>
      o.name.startsWith("SLC"),
    );
    const { libraryRoutes } = await import("/scripts/library-routes.js");
    const libraryMeshes = g.world.group.children.filter(
      (o) => o.name.startsWith("LIB") && o.name !== "LIB Lift",
    );
    const { chemistryRoutes } = await import("/scripts/chemistry-routes.js");
    const { galleryRoutes } = await import("/scripts/davis-routes.js");
    for (const [name, route] of [
      ...galleryRoutes,
      ...chemistryRoutes,
      ...libraryRoutes,
      ...[
        [
          "QNC link from tie",
          [
            [26.013, -70.19, 0],
            [35.779, -70.19, 2.52],
            [35.779, -73.374, 2.52],
            [37.69, -73.374, 2.52],
            [37.69, -76.628, 2.52],
          ],
          [
            [34.437, -73.693, 6.34],
            [34.437, -68.912, 6.314],
            [34.437, -61.784, 5.405],
            [34.437, -52.961, 4.708],
            [34.437, -44.281, 4.01],
            [34.437, -37.294, 4.01],
            [34.511, -34.298, 4.01],
            [21.26, -34.298, 4.01],
            [19.98, -34.326, 4.01],
            [4.662, -34.326, 0.055],
            [-19.431, -33.824, 0.055],
            [-30.79, -33.824, 0],
          ],
        ],
        [
          "3002 C&D",
          [
            [64.45, -52.7, 0],
            [64.45, -76.56, 2.52],
            [44.535, -76.57, 2.52],
            [44.535, -69.553, 2.52],
            [40.066, -69.553, 2.52],
            [40.172, -74.602, 2.52],
            [37.69, -74.572, 2.52],
            [37.69, -76.627, 2.52],
          ],
          [
            [44.614, -73.952, 6.34],
            [44.588, -78.716, 6.34],
            [75.61, -78.924, 6.34],
            [75.61, -73.41, 6.34],
            [69.963, -73.41, 6.34],
            [72.01, -68.282, 6.34],
            [69.964, -68.29, 6.34],
          ],
        ],
        [
          "W Store",
          [
            [25.11, -144.24, 0],
            [40.15, -144.24, 2.52],
            [40.15, -81.488, 2.52],
            [38.052, -81.488, 2.52],
            [37.69, -76.627, 2.52],
          ],
          [
            [44.47, -73.993, 6.34],
            [44.47, -78.848],
            [46.386, -78.865],
            [46.386, -128.012],
            [51.05, -128.008],
            [52.321, -125.536, 6.34],
          ],
        ],
        [
          "3081",
          [
            [26.013, -70.19, 0],
            [35.779, -70.19, 2.52],
            [35.779, -73.374, 2.52],
            [37.69, -73.374, 2.52],
            [37.69, -76.628, 2.52],
          ],
          [
            [44.412, -73.931],
            [44.412, -78.338],
            [46.12, -78.338],
            [46.12, -82.043],
            [46.12, -100.1, 6.34],
          ],
        ],
      ].map(([name, before, after]) => [
        "MC " + name,
        [
          ...before,
          [31.776, -76.627, 4.43],
          [31.776, -79.089, 4.43],
          [38.189, -79.089, 6.34],
          [38.154, -73.966, 6.34],
          ...after,
        ],
      ]),
      [
        "MC under Math link",
        [
          [25.272, -55.523, 0],
          [42.302, -55.532, 0],
        ],
      ],
      [
        "MC 3081 lift lobby",
        [
          [26.06, -70.19, 0],
          [35.779, -70.19, 2.52],
          [35.779, -73.374, 2.52],
          [37.69, -73.374, 2.52],
          [37.69, -76.627, 2.52],
          [31.776, -76.627, 4.43],
          [31.776, -79.089, 4.43],
          [38.112, -79.089, 6.34],
          [38.032, -81.108, 6.34],
          [28.441, -81.108, 6.34],
          [28.441, -83.412, 6.34],
        ],
      ],
      [
        "MC 1109 to 1107",
        [
          [44.621, -53.933, 0],
          [44.621, -62.739, -1.274],
          [44.621, -76.813, -1.274],
          [62.417, -76.795, -1.274],
          [62.417, -70.87, -1.253],
          [62.417, -60.907, 0],
          [62.417, -54.044, 0],
        ],
      ],
      [
        "MC 1107 to 2068",
        [
          [62.397, -54.716, 0],
          [62.397, -76.234, -1.274],
          [40.059, -76.234, -1.274],
          [40.087, -81.418, -1.274],
          [38.074, -81.398, -1.274],
          [38.016, -76.658, -1.274],
          [31.758, -76.635, 0.623],
          [31.758, -79.125, 0.623],
          [37.694, -79.093, 2.52],
          [37.695, -73.377, 2.52],
          [26.319, -73.377, 0],
        ],
      ],
      [
        "MC 1108 to 1103",
        [
          [44.624, -54.005, 0],
          [44.624, -76.482, -1.274],
          [80.799, -76.535, -1.274],
          [80.802, -127.178, -1.274],
          [40.31, -127.214, -1.274],
          [40.207, -105.593, -1.274],
          [80.817, -105.596, -1.274],
        ],
      ],
      [
        "MC 2068 to 2072",
        [
          [26.014, -73.181, 0],
          [37.68, -73.181, 2.52],
          [37.698, -78.467, 2.52],
          [38.065, -81.456, 2.52],
          [40.171, -81.463, 2.52],
          [40.171, -127.07, 2.52],
        ],
      ],
      [
        "MC 2095 south lane",
        [
          [25.682, -66.851, 0],
          [44.921, -66.862, 2.52],
          [44.934, -76.57, 2.52],
          [63.45, -76.57, 2.52],
        ],
      ],
      [
        "MC 2095 north lane",
        [
          [25.461, -73.524, 0],
          [37.642, -73.553, 2.52],
          [37.69, -76.617, 2.52],
        ],
      ],
      ...crossings.map((bridge) => [
        bridge.name + " footbridge",
        [
          [...bridge.point(-3, 0.31), 0],
          [
            ...bridge.point(bridge.length * 0.5, 0.31),
            bridge.y(bridge.length * 0.5),
          ],
          [...bridge.point(bridge.length + 2.632, 0.31), 0],
        ],
      ]),
      [
        "Laurel Creek to Ring Road crossing",
        [
          [-107.39, 41.721],
          [-99.1, 46.3],
          [-93.21, 49.97],
          [-82.5, 52.91],
          [-68.91, 55.94],
          [-67.19, 44.38],
          [-55.501, 46.351],
          [-49, 45.963],
          [-46.54, 41.454],
          [-38.477, 43.193],
          [-32.428, 44.298],
          [-30.285, 46.455],
          [-22.344, 46.455],
        ],
      ],
      [
        "QNC Ring Road to MC court",
        [
          [-34, -34.862],
          [-19, -34.86],
          [-18, -31.47],
          [35.32, -30.331],
          [35.32, -49],
        ],
      ],
      [
        "QNC north entrance to lobby and retractable stage",
        [
          [-23.94, -63],
          [-23.94, -39.691],
          [-40.09, -39.691],
          [-40.09, -48.08],
          [-50.31, -48.08, -3.073],
        ],
      ],
      [
        "QNC west vestibule to north exit",
        [
          [-33.597, -32.78],
          [-24.332, -32.78],
          [-24.332, -39.386],
          [-23.941, -53.045],
          [-23.94, -59.37],
        ],
      ],
      [
        "QNC Rock Garden corridor",
        [
          [38.843, 14],
          [38.843, 2],
          [37.627, -3],
          [37.632, -31.525],
          [20, -31.52],
        ],
      ],
      [
        "QNC 1853 and cleanroom return",
        [
          [38.843, 14],
          [38.843, 2],
          [37.626, -7.48],
          [0.944, -7.481],
          [0.944, -32.7],
          [-5, -32.7],
        ],
      ],
      [
        "QNC to B2 second floor",
        [
          [5, -34.298, 0.055],
          [20.1, -34.298, 4.01],
          [34.511, -34.298, 4.01],
          [38.143, -32.024, 4.01],
          [38.143, 23, 4.01],
        ],
      ],
      [
        "QNC standing desk return",
        [
          [5, -34.298, 0.055],
          [19.755, -34.298, 4.01],
          [19.755, -30.91, 4.01],
          [34.511, -30.91, 4.01],
          [38.133, -30.91, 4.01],
          [38.133, 23, 4.01],
        ],
      ],
      [
        "QNC IQC reception to second floor",
        [
          [-1.13, -32.125, 0.055],
          [-1.111, -39.021],
          [-5.056, -39.021],
          [-5.056, -45.424, 2.0325],
          [-3.158, -45.424, 2.0325],
          [-3.158, -39.623, 4.01],
          [-1.091, -39.623, 4.01],
          [-1.091, -35.808, 4.01],
          [1.366, -35.808, 4.01],
          [1.366, -31.361, 4.01],
        ],
      ],
      [
        "QNC lower gallery",
        [
          [5, -32.193, 0.055],
          [18, -32.193, -3.864],
          [30, -32.19, -3.864],
        ],
      ],
      [
        "QNC 1502 teaching wall",
        [
          [21, -30.303, 0.055],
          [18.393, -30.38],
          [18.393, -27.478],
          [32.604, -27.478],
          [32.604, -30.408],
        ],
      ],
      [
        "QNC 1502 centre aisle",
        [
          [18.393, -30.373],
          [18.393, -27.478],
          [25.479, -27.478],
          [25.479, -20.181, 0.955],
        ],
      ],
      [
        "QNC 1502 east to centre aisle",
        [
          [32.604, -30.373],
          [32.604, -27.478],
          [25.479, -27.478],
          [25.479, -20.181, 0.955],
        ],
      ],
      [
        "QNC 2502 teaching wall",
        [
          [5, -34.298, 0.055],
          [20.1, -34.298, 4.01],
          [20.1, -30.247, 4.01],
          [18.393, -30.247, 4.01],
          [18.393, -27.478, 4.01],
          [32.604, -27.478, 4.01],
          [32.604, -30.408, 4.01],
        ],
      ],
      [
        "STC west steps",
        [
          [-22.278, 47.949, 0.055],
          [-29.147, 47.949, 0.047],
          [...rampFrame.point(0.79, -0.95), 0.047],
          [...rampFrame.point(0.79, 2.46), -0.473],
          [...rampFrame.point(0.79, 6.97), -0.58],
          [...rampFrame.point(-15.99, 6.97), 0],
          [-53.86, 53.55, 0],
        ],
      ],
      [
        "STC 1012 main aisle",
        [
          [0.445, 51.82],
          [0.445, 56.436],
          [10.42, 56.436],
          [10.42, 73.36, 4.01],
        ],
      ],
      [
        "STC 1012 east aisle",
        [
          [19.683, 51.82],
          [19.683, 56.436],
          [16.92, 56.436],
          [16.92, 69.403, 4.01],
          [10.42, 69.403, 4.01],
          [10.42, 73.36, 4.01],
        ],
      ],
      [
        "STC below the lecture seats",
        [
          [-10.19, 52.106],
          [-10.19, 57.949],
          [-4.623, 63.786],
          [-4.524, 68.859],
          [-2.812, 70.918],
          [-1.322, 71.841],
          [4.286, 73.162],
          [11.911, 71.998],
          [21.412, 72.179],
          [25.852, 72.299],
          [25.852, 79.064],
        ],
      ],
      [
        "STC west to east",
        [
          [-33, 47.95],
          [-15, 47.95],
          [-15, 51.56],
          [42.128, 51.56],
          [42.128, 83.31],
          [44.571, 83.31],
          [44.571, 98],
        ],
      ],
      [
        "STC south to B2",
        [
          [21.294, 91.47],
          [21.294, 79],
          [25.708, 79],
          [25.708, 51.493],
          [38.12, 51.493],
          [38.12, 13.711],
        ],
      ],
      [
        "STC lower atrium",
        [
          [-31, 45.61],
          [-14.35, 45.61],
          [-14.35, 44.96],
          [-1.46, 44.96, -3.645],
          [19.012, 44.96, -3.645],
          [19.012, 52.117, -3.645],
        ],
      ],
      [
        "STC second floor to QNC link",
        [
          [-1.12, 51.49],
          [-1.12, 47.748],
          [10.367, 47.748, 4.01],
          [10.367, 51.57, 4.01],
          [38.144, 51.57, 4.01],
          [38.144, 9.32, 4.01],
        ],
      ],
      [
        "STC third floor to Needles Hall",
        [
          [-1.12, 47.748],
          [10.39, 47.748, 4.01],
          [21.575, 47.748, 7.965],
          [21.575, 51.359, 7.965],
          [33.809, 51.359, 7.965],
          [33.809, 64.974, 7.965],
          [-6.137, 64.974, 7.965],
          [-6.831, 69.316, 7.965],
          [-15.459, 81.372, 7.965],
        ],
      ],
      [
        "B2 Ring Road",
        [
          [-33, 28.32],
          [38.101, 28.32],
          [38.101, 47.785],
        ],
      ],
      [
        "B2 underpass",
        [
          [29.64, 12.567],
          [42.181, 12.567],
        ],
      ],
      [
        "STC underpass",
        [
          [-18.01, 70.948],
          [-4.816, 80.138],
        ],
      ],
      [
        "FED Ring Road to event floor",
        hall(
          [49.56, -2.648],
          [24.658, -2.641],
          [24.66, 12.684],
          [21.33, 12.693],
          [10.327, 11.583],
          [3.567, 11.445],
        ),
      ],
      [
        "FED residence side",
        hall(
          [26.38, -20],
          [26.35, -1.331],
          [24.627, -0.563],
          [24.667, 12.772],
          [24.826, 22.067],
          [21.718, 21.926],
          [17.951, 21.992],
        ),
      ],
      [
        "FED steps",
        hall(
          [19.892, -10.236],
          [21.873, -10.276],
          [21.883, -7.067],
          [26.314, -6.831],
          [26.367, -2.354],
        ),
      ],
      [
        "FED office to foyer",
        hall(
          [28.634, 33.24],
          [20.316, 33.231],
          [21.856, 28.691],
          [21.879, 25.407],
          [21.839, 22.07],
          [23.891, 21.721],
          [25.94, 22.815],
        ),
      ],
      [
        "FED west corridor",
        hall(
          [20.462, 33.858],
          [13.631, 34.19],
          [7.182, 32.966],
          [1.177, 31.93],
          [-5.568, 30.819],
          [-5.514, 34.666],
        ),
      ],
      [
        "FED Columbia A",
        hall([21.623, 21.944], [12.693, 22.13], [12.422, 29.82]),
      ],
      [
        "FED Columbia B",
        hall(
          [8.712, 22.126],
          [-2.462, 22.057],
          [-3.44, 22.147],
          [-3.459, 26.341],
          [2.523, 27.114],
        ),
      ],
      [
        "FED courtyard exits",
        hall(
          [2.607, -9.497],
          [2.603, 1.169],
          [20.001, 1.085],
          [20.029, -9.831],
        ),
      ],

      [
        "EXP north to south",
        [
          [-22.54, -368.42],
          [-22.54, -355.67],
          [-21.77, -325.115],
          [-21.84, -302.061],
          [-21.85, -296.21],
          [-20.935, -270.89],
          [-20.49, -266.32],
        ],
      ],
      [
        "EXP second north bank",
        [
          [-19.92, -362.741],
          [-19.92, -354.6],
          [-21.857, -346.65],
        ],
      ],
      [
        "EXP Lot M to Starbucks",
        [
          [-46.33, -303.43],
          [-36.51, -303.43],
          [-36.421, -306.416],
          [-31.915, -306.356],
        ],
      ],
      [
        "EXP court to Rolltation",
        [
          [-14.892, -326.549],
          [-21.792, -326.55],
          [-21.757, -306.45],
          [-25.476, -306.402],
        ],
      ],
      [
        "Health to BMH",
        [
          [-21.289, -311.617],
          [-13.926, -312.853],
          [-8.918, -309.764],
          [-2.2, -303],
          [35.612, -304.086],
          [35.59, -299.985],
          [35.61, -284.176],
        ],
      ],
      [
        "BMH diagonal lobby",
        [
          [35.6, -300.5],
          [36.67, -304.1],
          [36.635, -306.57],
          [51.11, -322.202],
          [35.182, -336.721],
          [32.664, -340.964],
          [36.043, -344.47],
        ],
      ],
      [
        "DC east to campus",
        [
          [245, -108.95],
          [237.39, -108.95],
          [224, -110.62],
          [201.9, -110.63],
          [195.065, -108.64],
          [185.16, -108.64],
        ],
      ],
      [
        "DC north gallery",
        [
          [234.18, -160.91],
          [234.18, -150.21],
          [234.16, -110.41],
          [224, -110.41],
        ],
      ],
      [
        "DC food court",
        [
          [198.68, -161.43],
          [198.68, -151.044],
          [187.43, -151.044],
          [178, -149.05],
          [167.458, -149.19],
          [167.46, -141.52],
        ],
      ],
      [
        "DC west gallery to Tim Hortons",
        [
          [192.98, -140.81],
          [192.98, -151.044],
          [198.61, -151.044],
          [198.61, -111.581],
          [208.52, -111.58],
          [208.52, -107.08],
        ],
      ],
      [
        "DC café west doors",
        [
          [157.36, -140.82],
          [157.36, -150.19],
          [167.253, -150.19],
        ],
      ],
      [
        "DC cross-corridor",
        [
          [198.72, -150.29],
          [234.16, -150.29],
        ],
      ],
      ...[220.44, 225.92].map((u) => [
        "DC library " + u,
        [
          [u, -111.12],
          [u, -98.148],
          [222.184, -96.35],
          [222.177, -76.241],
          [211.71, -77.546],
        ],
      ]),
      [
        "Under C2–DC",
        [
          [170.92, -91.71, -0.87],
          [170.92, -78.31],
        ],
      ],
      [
        "Under DC–EIT",
        [
          [201.14, 5.64],
          [201.14, 18.906],
        ],
      ],
      [
        "Under DC south wing link",
        [
          [217.37, -22.376],
          [244.33, -22.376],
        ],
      ],
      [
        "PAC red doors",
        [
          [26.67, 54.8],
          [26.67, 45.1],
          [26.67, 38.3],
        ].map((q) => courtPoint(...q)),
      ],
      [
        "PAC corner entrance",
        [
          [44.82, 53.5],
          [44.82, 45.11],
          [45.62, 30.38],
          [39.4, 30.38],
        ].map((q) => courtPoint(...q)),
      ],
      [
        "PAC to SLC Plaza",
        [
          [40, 27.38],
          [46, 27.38],
          [53.36, 30.93],
          [59.3, 23.4],
        ].map((q) => courtPoint(...q)),
      ],
      [
        "PAC service court",
        [
          [-79.23, -146.9],
          [-69.79, -148.31],
          [-42, -169],
        ],
      ],
      [
        "SLC Ring Road to Great Hall",
        sl(
          [13.93, 31.129, 0],
          [13.93, 24, flock],
          [13.93, 20.336, flock],
          [13.93, 17.12],
          [13.93, 10.969],
          [9.337, 10.62],
          [5.675, 6.918],
          [5.676, -3.611],
        ),
      ],
      [
        "SLC ramp to Flock Stop",
        sl(
          [11.938, 31.18, 0],
          [11.938, 24.277, flock],
          [11.881, 20.615, flock],
          [11.5, 12.995, -0.027],
          [11.46, 11.426],
          [0.053, 11.382],
          [0.056, 17.654],
          [4.171, 17.893],
        ),
      ],
      [
        "SLC 1510 and multipurpose room",
        sl(
          [-45.669, 3.375, flex],
          [-38.004, 3.375, 0],
          [-29.139, 2.995, 0],
          [-22.146, 2.995],
          [-12.04, 2.995],
          [-12.316, -11.498],
          [-5.648, -11.498],
          [-5.648, -19.468],
          [-5.677, -28.195],
        ),
      ],
      [
        "SLC service lane to the lower atrium",
        sl(
          [-43.012, 39.557, 0],
          [-43.012, 25.102, flex],
          [-38.129, 24.11, flex],
          [-27.447, 22.683, flex],
          [-21.619, 21.605, flex],
          [-12.744, 21.605, flex],
          [-12.361, 19.141, flex],
          [-12.266, 6.756, flex],
          [-11.923, -8.067, flex],
          [-11.884, -28.36, flex],
          [-1.225, -28.36, flex],
          [-1.225, -33.05, flex],
          [-11.798, -33.05],
        ),
      ],
      [
        "SLC Great Hall to MC",
        [
          ...sl(
            [5.493, -3.73],
            [5.493, -20.116],
            [5.493, -28.079],
            [-1.211, -28.079],
            [-1.211, -33.041],
            [-11.842, -33.041, balcony],
            [-11.421, -38.437, balcony],
            [-7.855, -45.11, balcony],
            [-7.888, -54.707, balcony],
            [-5.509, -59.003, balcony],
          ),
          [-30.331, -149.585, balcony],
          [-23.561, -146.927, balcony],
          [-14.631, -146.927, 4.63],
          [22.619, -146.927, 5.946],
        ],
      ],
      [
        "SLC food court to Lounge on 3",
        sl(
          [-11.852, -33.04, balcony],
          [-11.867, -29.344, balcony],
          [-1.04, -29.344, balcony],
          [-1.04, -33.044, balcony],
          [-11.801, -33.044, lounge],
          [-11.788, -37.911, lounge],
          [-8.487, -39.095, lounge],
          [-8.422, -49.871, lounge],
        ),
      ],
      [
        "SLC bridge to Black and Gold steps",
        [
          [-15.846, -147.073, 4.588],
          [-24.01, -147.073, balcony],
          [-24.01, -157.278, balcony],
          [-24.01, -167.971, upperNorth],
          [-32.884, -167.971, upperNorth],
        ],
      ],
      [
        "SLC bridge to ramp",
        [
          [-20.467, -147.801, balcony],
          [-20.467, -156.874, balcony],
          [-20.467, -166.009, 5.015],
          [-20.467, -175.069, upperNorth],
        ],
      ],
      [
        "SLC garden to Brubakers",
        [
          [-23.581, -101.941, 0],
          [-23.581, -111.921, mainLevel],
          [-23.581, -124.091, mainLevel],
          [-23.581, -141.456, mainLevel],
          [-31.371, -142.779, mainLevel],
          ...sl([0.119, -53.727], [-3.542, -49.262], [-7.665, -43.431]),
        ],
      ],
      [
        "SLC east and west doors",
        [
          [-14.926, -175.55, 0],
          [-23.391, -175.55, mainLevel],
          [-36.123, -175.41, mainLevel],
          [-45.332, -175.36, 0],
        ],
      ],
      [
        "SLC Bomber to patio",
        sl(
          [11.991, -12.807],
          [17.553, -12.807],
          [29.139, -14.047],
          [34.848, -14.711, 0],
        ),
      ],
      [
        "SLC covered walk",
        [
          [-18.16, -104],
          [-18.19, -125],
          [-18.15, -140.9],
          [-15.42, -144.34],
          [-15.98, -174.8],
        ],
      ],
      [
        "MC 3085 via 3012A across to SLC",
        [
          [46.256, -113.709, 6.34],
          [46.256, -141.84, 6.34],
          [36.298, -141.84, 6.34],
          [36.298, -147.03, 6.34],
          [33.587, -147.03, 6.335],
          [8.31, -147.03, 5.442],
          [-16.913, -147.03, 4.55],
        ],
      ],
      [
        "MC cross beneath bridge",
        [
          [18.777, -143.49, 0],
          [18.777, -151.99, 0],
        ],
      ],
      [
        "MC walk beneath bridge",
        [
          [-15.04, -146.86],
          [26.8, -146.86],
        ],
      ],
      [
        "E2 service lane",
        [
          [195.27, 132.56],
          [195.1, 145.69],
          [195.25, 150.3],
        ],
      ],
      [
        "E2 east underpass",
        [
          [278, 102],
          [318.59, 102.11],
        ],
      ],
      [
        "E2 to DWE underpass",
        [
          [252, 229],
          [269.54, 228.72],
          [279, 228.33],
        ],
      ],
      [
        "CPH court",
        [
          [315.35, 220.12],
          [338.51, 220.46],
          [345.01, 220.79],
          [355.5, 220.72],
        ],
      ],
      ...[-1, 1].map((r) => [
        "ION platform " + r,
        [point(-10, r), point(81, r)],
      ]),
      [
        "E5 north walk",
        [
          [348.76, -32.13],
          [347.98, -39.21],
          [361.67, -54.05],
          [361.25, -74.47],
        ],
      ],
      [
        "E5 west to bridge",
        [
          [344, -30.3],
          [363.12, -30.3],
          [362.7, -3.18],
          [362.29, 17.1],
          [361.28, 35.26],
        ],
      ],
      [
        "E5 bank foot",
        [
          [348.76, -32.13],
          [349.56, -27.94],
          [357.46, -3.18],
          [358.64, 8.48],
          [361.03, 17.12],
          [361.28, 35.26],
        ],
      ],
      ...engineeringRoutes,
      ...shopRoutes,
      [
        "2085",
        [
          [64.43, -52],
          [64.43, -76.52, 2.52],
          [x, z],
        ],
      ],
      [
        "2095",
        [
          [26, -70.22],
          [37.67, -70.22],
          [37.67, -68.128],
          [44.691, -68.128],
          [44.69, z],
          [x, z],
        ],
      ],
      [
        "2075",
        [
          [25, -144.24],
          [40.15, -144.24],
          [40.15, -81.414],
          [42.21, -81.414],
          [42.229, z],
          [x, z],
        ],
      ],
    ]) {
      const [a, b, startHeight = 0] = route[0];
      p.place(a, b, Math.atan2(route[1][0] - a, route[1][1] - b), startHeight);
      const models = new Set(
        name.startsWith("Plaza ")
          ? ["Plaza", "PH", "West", "Court"]
          : name.startsWith("PSE") ||
              name.startsWith("E5 ") ||
              name.startsWith("E6 ") ||
              name.startsWith("E3 ") ||
              name.startsWith("DC 2836B")
            ? ["PSE", "E5", "E6", "E3"]
            : name.startsWith("C2")
              ? ["C2", "C2 passages", "DC", "MC", "MC 02", "ESC"]
              : name.startsWith("MC")
                ? ["MC", "QNC", "MC bridge", "MC 02", "MC 03", "SLC"]
                : name.startsWith("QNC")
                  ? ["QNC", "B2"]
                  : name.startsWith("STC") || name.startsWith("B2")
                    ? ["STC", "B2"]
                    : [],
      );
      const chunks = g.world.group.children.filter((q) => models.has(q.name));
      if (name.startsWith("DC"))
        chunks.push(
          ...g.world.group.children.filter(
            (o) => o.name === "DC" || o.name === "DC 01",
          ),
        );
      if (name.startsWith("SLC")) chunks.push(...studentMeshes);
      if (name.startsWith("LIB")) chunks.push(...libraryMeshes);
      const studentCheck =
        name.startsWith("PSE") ||
        name.startsWith("E3 ") ||
        name.startsWith("E5 ") ||
        name.startsWith("E6 ") ||
        name.startsWith("C2") ||
        name.startsWith("DC") ||
        name.startsWith("SLC") ||
        name.startsWith("LIB");
      const ray = new g.Raycaster();
      let last;
      for (const [u, v, level] of [
        ...route.slice(1),
        ...route.slice(0, -1).reverse(),
      ]) {
        if (chunks.length) last = g.camera.position.clone().set(p.x, p.y, p.z);
        for (let i = 0; i < 2000 && Math.hypot(p.x - u, p.z - v) > 0.095; i++) {
          const height = p.y;
          p.step(
            1 / 90,
            { x: 0, y: 1, run: true },
            Math.atan2(p.x - u, p.z - v),
            g.world.walls,
            false,
          );
          // Check the exported models too. A clear collision path can
          // still go through an uncut panel in the GLB.
          if (
            chunks.length &&
            (((name.startsWith("MC") || studentCheck) &&
            (Math.abs(p.y - height) > 0.0005 || Math.abs(p.y - last.y) > 0.0005)
              ? i % 4 === 3
              : i % 31 === 30) ||
              Math.hypot(p.x - u, p.z - v) <= 0.095)
          ) {
            const delta = g.camera.position
              .clone()
              .set(p.x, p.y, p.z)
              .sub(last);
            ray.far = delta.length();
            if (ray.far > 0.0001) {
              delta.normalize();
              for (const dy of [0.24, 1.59]) {
                ray.set(last.clone().setY(last.y + dy), delta);
                const hit = intersection(chunks, ray);
                if (hit) {
                  failures.push([
                    name,
                    "mesh in passage",
                    hit.object.material.name,
                    hit.point.toArray(),
                  ]);
                  chunks.length = 0;
                  break;
                }
              }
            }
            last.set(p.x, p.y, p.z);
          }
          if (Math.abs(p.y - height) > 0.06) {
            failures.push([name, "step", p.x, p.z]);
            break;
          }
        }
        if (level !== undefined && Math.abs(level - p.y) > 0.064)
          failures.push([name, "wrong floor", p.y, level]);
        if (Math.hypot(p.x - u, p.z - v) > 0.1) {
          failures.push([name, "passage", u, v, p.x, p.z]);
          break;
        }
      }
    }
    g.travel(g.byId.BR);
    for (let i = 0; i < 810; i++)
      p.step(1 / 90, { x: 0, y: 1, run: true }, 0.34, g.world.walls, false);
    if (p.z >= 23) failures.push(["underpass", p.x, p.z]);
    const bones = ["upperarm_L", "upperarm_R", "forearm_L", "forearm_R"].map(
      (name) => g.student.scene.getObjectByName(name),
    );
    const prev = bones.map((o) => o.quaternion.clone());
    let max = 0,
      frame = 0;
    for (let i = 0; i < 1800; i++) {
      p.time = i / 60;
      p.state = i < 720 || i >= 1560 ? "idle" : i < 1200 ? "walk" : "run";
      p.speed = p.state === "idle" ? 0 : p.state === "run" ? 4.8 : 1.8;
      if (i === 130) p.waving = 3.5;
      if (i >= 720 && i < 1560)
        p.stride = Math.floor(i / 60) + Math.max(0, (i % 60) - 2) / 58;
      pose(1 / 60);
      bones.forEach(({ quaternion: q }, j) => {
        const a = prev[j].angleTo(q);
        if (i > 0 && a > max) {
          max = a;
          frame = i;
        }
        if (!Number.isFinite(a)) throw Error("nonfinite pose");
        prev[j].copy(q);
      });
    }
    if (max > 0.65) failures.push(["arm snap", frame, max]);
    return { visited, counters, signs: tested.size, max, frame, failures };
  });
  console.log(JSON.stringify(results));
  assert.deepEqual(results.failures, []);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
