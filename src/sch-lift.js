import { Build, textures } from "./build.js";
import { schLevels } from "./sch-floor.js";
import { trip, walkPassenger } from "./lift-trip.js";

// The openings of 7A / 122 / 249 are offset towards the north side of
// the shaft. Both leaves telescope into the deep jamb on the south.
const x = 160.649,
  z = 307.507;
const steel = 0xb1b0a7,
  black = 0x282525;
const names = ["B1 · Arts tunnel", "1 · W Store", "2 · South Side Marketplace"];
const codes = ["B1", "1", "2"];
function doors(group, offset, y) {
  const panels = [-1, 1].map((s) => {
    const b = new Build(Infinity);
    b.box(0, 1.101, 0, 0.035, 2.198, 0.496, steel, 0, 0, 0, textures.zinc);
    b.box(0, 1.092, -0.244, 0.039, 2.181, 0.012, black);
    b.box(0, 0.066, 0, 0.039, 0.132, 0.491, 0x827f75);
    const part = b.finish();
    part.position.set(offset - s * 0.031, y, 0);
    group.add(part);
    return part;
  });
  return (open) => {
    panels[0].position.z = -0.246 + 0.989 * open;
    panels[1].position.z = 0.246 + 0.497 * open;
  };
}

function cabin() {
  const b = new Build(Infinity);
  b.box(-1.011, -0.056, 0.226, 1.697, 0.11, 1.734, 0x7c7469);
  b.box(-1.011, 2.364, 0.226, 1.691, 0.074, 1.72, 0xe3e3db);
  b.box(
    -1.074,
    2.316,
    0.225,
    1.318,
    0.044,
    1.34,
    0xfff6db,
    0,
    0,
    0,
    textures.lit,
  );
  b.box(-1.827, 1.182, 0.219, 0.049, 2.368, 1.736, 0xae8258);
  b.box(-1.716, 0.912, 0.216, 0.069, 0.062, 1.445, steel);
  for (const side of [-1, 1]) {
    const u = 0.225 + 0.825 * side;
    b.box(-1.04, 1.18, u, 1.579, 2.362, 0.059, 0xc39e71);
    b.box(-1.04, 0.075, u - 0.035 * side, 1.575, 0.15, 0.028, black);
    b.box(-1.054, 0.912, u - 0.105 * side, 1.248, 0.062, 0.073, steel);
    for (const i of [-1.563, -0.484])
      b.box(i, 0.91, u - 0.075 * side, 0.049, 0.048, 0.096, steel);
    for (const i of [-1.36, -0.789])
      b.box(i, 1.216, u - 0.03 * side, 0.021, 2.225, 0.018, 0x694932);
  }
  b.box(-0.26, 1.186, -0.552, 0.084, 2.377, 0.133, steel);
  b.box(-0.26, 1.186, 0.784, 0.084, 2.377, 0.584, steel);
  b.box(-0.321, 1.214, 0.822, 0.044, 0.895, 0.304, 0x52514c);
  for (const y of [0.994, 1.181, 1.368]) {
    b.pole(-0.35, y, 0.82, 0.063, 0.053, steel, 0, 0, Math.PI / 2);
  }
  b.box(-0.263, 2.291, 0, 0.088, 0.196, 1.054, steel);
  const mesh = b.finish(),
    slide = doors(mesh, -0.161, 0);
  mesh.visible = false;
  mesh.traverse((o) => {
    o.castShadow = false;
  });
  return { mesh, slide };
}

export function installSouthLift(world) {
  const b = new Build(Infinity);
  const slides = schLevels.map((y, i) => {
    b.panel(
      0.149,
      y + 2.516,
      0,
      0.275,
      0.153,
      Math.PI / 2,
      (g, W, H) => {
        g.fillStyle = "#17181a";
        g.fillRect(0, 0, W, H);
        g.font = "bold " + H * 0.832 + "px monospace";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#ffbe62";
        g.fillText(codes[i], W * 0.5, H * 0.565);
      },
      96,
    );
    const slide = doors(b.group, -0.028, y);
    slide(0);
    return slide;
  });
  const assembly = b.finish(),
    car = cabin();
  assembly.name = "SCH lift · 7A, 122, 249";
  assembly.add(car.mesh);
  assembly.position.set(x, 0, z);
  assembly.userData.range = 44;
  assembly.userData.center = assembly.position;
  world.group.add(assembly);
  let ride;
  function floor(p) {
    return schLevels.findIndex((h) => Math.abs(p.y - h) < 0.095);
  }
  function at(p) {
    return (
      !ride &&
      !p.board &&
      !p.car &&
      !p.seated &&
      !p.air &&
      p.x > x &&
      p.x < x + 1.57 &&
      p.z > z - 0.68 &&
      p.z < z + 0.93 &&
      floor(p) >= 0
    );
  }
  function call(p, open, button, close, tone) {
    if (!at(p)) return;
    const from = floor(p);
    open("South Campus Hall · Elevator");
    for (const to of [2, 1, 0]) {
      if (to === from) continue;
      button(names[to], () => {
        close();
        if (!at(p) || floor(p) !== from) return;
        // The upper corridor is only 1.52 m wide.
        const path = trip(
          p.x - x,
          p.z - z,
          schLevels[from],
          schLevels[to],
          0.866,
        );
        ride = { from, to, path, time: 0, tone };
        p.speed = p.vx = p.vz = p.lean = p.waving = 0;
        p.change("idle");
        tone(695, 0.139);
      });
    }
    button("Cancel", close);
  }
  function cancel() {
    if (!ride) return;
    slides[ride.from](0);
    slides[ride.to](0);
    car.slide(0);
    car.mesh.visible = false;
    ride = undefined;
  }
  function advance(p, dt) {
    const s = ride;
    const time = (s.time += dt);
    const a = s.path.at(time);
    if (time - dt < s.path.stop && time >= s.path.stop) s.tone(868, 0.241);
    slides[s.from](a.origin);
    slides[s.to](a.destination);
    car.mesh.visible = true;
    car.mesh.position.y = a.y;
    car.slide(a.door);
    walkPassenger(p, dt, x + a.u, z + a.v, a);
    s.camera = a;
    if (time >= s.path.duration) cancel();
  }
  return {
    at,
    call,
    cancel,
    advance,
    get moving() {
      return !!ride;
    },
    get camera() {
      return ride?.camera;
    },
    get destination() {
      return names[ride?.to];
    },
  };
}
