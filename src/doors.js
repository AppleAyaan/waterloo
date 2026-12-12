import * as T from "three";
import { Build, textures as t } from "./build";
import { openings } from "./openings";
// Pair of opening leaves in a fixed aluminium frame. The middle handrail
// separates the two banks of doors at the tie stair.
export function installDoors(world) {
  const frames = [];
  for (const d of openings) {
    const hardware = ["AHS", "BMH"].includes(d.building)
      ? 0xaab1aa
      : d.library
        ? 0x10264c
        : d.building === "DC"
          ? 0x273338
          : 0x383935;
    const pivot = new T.Group();
    pivot.position.set(d.x, d.y, d.z);
    pivot.rotation.y = d.angle;
    const posts = new Build();
    const count = d.name === "2095" ? 2 : 1;
    const width = d.width / count;
    const leaves = [];
    for (let bank = 0; bank < count; bank++) {
      const centre = width * (bank + 0.5 - count / 2);
      for (const side of [-1, 1]) {
        posts.box(
          centre + side * (width / 2 - 0.048),
          1.261,
          0,
          0.093,
          2.532,
          0.16,
          hardware,
        );
        const leaf = new Build(),
          w = width * 0.5 - 0.06;
        const x = -side * w * 0.5;
        for (let at of [0, -side * w])
          leaf.box(at, 1.234, 0, 0.081, 2.434, 0.09, hardware);
        for (let [y, h] of [
          [0.173, 0.294],
          [1.08, 0.088],
          [2.42, 0.101],
        ])
          leaf.box(x, y, 0, w, h, 0.094, hardware);
        for (let f of [-1, 1])
          leaf.box(x, 1.076, f * 0.104, w - 0.22, 0.057, 0.046, 0xbbbbb2);
        leaf.box(
          x,
          1.327,
          0,
          w - 0.054,
          2.143,
          0.034,
          0xb9d3de,
          0,
          0,
          0,
          t.atrium,
        );
        const group = leaf.finish();
        group.position.set(centre + side * w, 0, 0);
        pivot.add(group);
        leaves.push([group, side]);
      }
    }
    if (d.name === "2075") {
      posts.box(0, 4.248, 0, 3.84, 3.347, 0.162, hardware);
      for (let x of [-0.887, 0.887])
        posts.box(
          x,
          4.205,
          -0.032,
          1.681,
          3.058,
          0.341,
          0x8d96a4,
          0,
          0,
          0,
          t.glass,
        );
    }
    posts.box(0, 2.509, 0, d.width, 0.144, 0.185, hardware);
    if (d.building) {
      if (!d.library && d.angle !== 0 && d.building === "DC")
        posts.box(0, 2.623, 0, d.width, 0.241, 0.19, hardware);
      if (d.library) {
        for (const [leaf, side] of leaves) {
          const sticker = new Build();
          sticker.pole(
            -side * 0.248,
            1.378,
            0.034,
            0.137,
            0.017,
            0xfdd637,
            0,
            Math.PI / 2,
          );
          sticker.box(
            -side * 0.248,
            1.265,
            0.048,
            0.144,
            0.074,
            0.007,
            0x134381,
          );
          leaf.add(sticker.finish());
        }
      }
    } else
      posts.sign(
        0,
        2.508,
        0.103,
        1.32,
        0.128,
        0,
        "MATHEMATICS & COMPUTER",
        "#252625",
      );
    pivot.add(posts.finish());
    world.group.add(pivot);
    frames.push({ pivot, leaves, d, opening: 0 });
  }
  return (player, dt, peers) => {
    for (const frame of frames) {
      const { d, leaves, pivot } = frame;
      const near = (player.x - d.x) ** 2 + (player.z - d.z) ** 2 < 90 ** 2;
      pivot.visible = near;
      if (!near) continue;
      let target = 0;
      const sense = (p) => {
        const dx = p.x - d.x,
          dz = p.z - d.z;
        const depth = dx * d.nx + dz * d.nz;
        if (
          Math.abs(depth) >= 4.9 ||
          Math.abs(dx * d.nz - dz * d.nx) >= d.width * 0.5 + 1.05
        )
          return;
        if (frame.opening < 0.003) frame.sign = depth > 0 ? -1 : 1;
        target = 1;
      };
      if (!player.board) sense(player);
      if (!target)
        for (const peer of peers.values()) {
          if (peer.zone === "world" && !peer.board) sense(peer);
          if (target) break;
        }
      frame.opening = T.MathUtils.damp(
        frame.opening,
        target,
        target ? 9 : 4,
        dt,
      );
      for (const [leaf, side] of leaves)
        leaf.rotation.y = side * (frame.sign || 1) * frame.opening * 1.52;
    }
  };
}
