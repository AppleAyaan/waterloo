import { axes } from "./plan";
import { union, mainLevel, flex } from "./student-floor";
import { outlets } from "./directory";
import { counter } from "./retail";

// Counter coordinates are measured to the service edge. Keep the approach
// and collision in that same frame, including the oblique Brubakers bays.
export function service(b, world, building = "SLC") {
  const y = building === "SLC" ? mainLevel : flex;
  return (index, u, v, face, w, front = 1.31) => {
    const store = outlets[building][index];
    const { point } = axes(u, v, face);
    if (w) {
      counter(b, store, u, v, w, face);
      const box = [
        [-w / 2, -2.551],
        [w / 2, -2.551],
        [w / 2, 0.496],
        [-w / 2, 0.496],
      ].map((q) => point(...q));
      box.forEach((p, i) => b.walls.add(p, box[(i + 1) % 4]));
    }
    const [x, z] = union.point(...point(0, front));
    world.actions.push({
      building,
      name: (store.menu.length ? "Order at " : "Visit ") + store.name,
      store,
      x,
      y,
      z,
      face: face + union.angle,
    });
  };
}
