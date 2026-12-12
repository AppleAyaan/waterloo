import { collectDoors } from "./door-batches";
import * as T from "three";
import { Build, textures as t } from "./build";
import { openings } from "./openings";
// Pair of opening leaves in a fixed aluminium frame. The middle handrail
// separates the two banks of doors at the tie stair.
export function installDoors(world) {
  const frames = [];
  const shopGlass = t.atrium.clone();
  shopGlass.opacity = 0.435;
  shopGlass.depthWrite = false;
  shopGlass.envMapIntensity = 0.89;
  shopGlass.color.set(0x474240);
  shopGlass.roughness = 0.123;
  const smoked = t.atrium.clone();
  smoked.opacity = 0.655;
  smoked.color.set(0x405064);
  smoked.envMapIntensity = 0.825;
  for (const d of openings) {
    const hardware =
      d.name === "Library gallery"
        ? 0xe4e0d8
        : d.building === "SLC" && d.y > -0.3 && d.internal
          ? 0x414548
          : [
                "LIB",
                "SLC",
                "AHS",
                "BMH",
                "STC",
                "B2",
                "QNC",
                "PSE",
                "E5",
                "E3",
                "E6",
              ].includes(d.building)
            ? 0xaab1aa
            : d.library
              ? 0x10264c
              : d.building === "DC"
                ? 0x273338
                : 0x383935;
    const pivot = new T.Group();
    pivot.position.set(d.x, d.y, d.z);
    pivot.rotation.y = d.angle;
    const posts = new Build(Infinity);
    const count = d.banks ?? (d.name === "2095" ? 2 : 1);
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
        if (d.single && side === 1) continue;
        const leaf = new Build(),
          w = d.single ? width - 0.14 : width * 0.5 - 0.06;
        const x = -side * w * 0.5;
        if (d.kind === "shop") {
          shopLeaf(leaf, d, w, side, shopGlass);
        } else if (d.kind === "split") {
          engineeringStairDoor(leaf, d, w);
        } else if (d.kind === "link") {
          // Charcoal fire doors in the E3 tower. Narrow vertical light
          // with a high transom and a low stainless kickplate.
          const colour = 0x393a3b;
          leaf.box(x, 0.481, 0, w, 0.955, 0.082, colour);
          leaf.box(x, 2.242, 0, w, 0.361, 0.082, colour);
          leaf.box(-side * (w - 0.151), 1.514, 0, 0.302, 1.121, 0.082, colour);
          leaf.box(
            (-side * (w - 0.451)) / 2,
            1.514,
            0,
            w - 0.451,
            1.121,
            0.082,
            colour,
          );
          leaf.box(
            -side * (w - 0.376),
            1.514,
            0,
            0.147,
            1.121,
            0.029,
            0xffffff,
            0,
            0,
            0,
            t.insideGlass,
          );
          for (const f of [-1, 1]) {
            leaf.box(x, 0.118, 0.044 * f, w, 0.207, 0.015, 0x898686);
            leaf.box(
              -side * (w - 0.162),
              1.106,
              f * 0.068,
              0.113,
              0.296,
              0.031,
              0x8a8683,
            );
            leaf.box(
              -side * (w - 0.21),
              1.137,
              0.124 * f,
              0.222,
              0.038,
              0.087,
              0xc0bcad,
            );
            leaf.pole(
              -side * (w - 0.691),
              1.476,
              0.053 * f,
              0.193,
              0.01,
              0xf6b800,
              0,
              Math.PI / 2,
            );
            leaf.box(
              -side * (w - 0.691),
              1.336,
              0.054 * f,
              0.172,
              0.082,
              0.014,
              0x155794,
            );
          }
        } else if (d.kind === "tunnel") {
          // Plain brown leaves with a small paper label. There is no
          // glass vision panel or full-width sign above this door.
          leaf.box(x, 1.233, 0, w - 0.016, 2.433, 0.072, 0x754329);
          for (const f of [-1, 1]) {
            leaf.box(x, 0.151, 0.042 * f, w - 0.051, 0.234, 0.014, 0x807365);
            leaf.box(
              -side * (w - 0.121),
              1.071,
              0.062 * f,
              0.067,
              0.264,
              0.028,
              hardware,
            );
            leaf.box(
              -side * (w - 0.201),
              1.09,
              0.119 * f,
              0.223,
              0.037,
              0.044,
              0xbfb299,
            );
            leaf.box(
              -side * 0.321,
              2.351,
              0.083 * f,
              0.363,
              0.106,
              0.091,
              hardware,
            );
          }
          if (side === 1)
            leaf.sign(
              x,
              1.602,
              0.041,
              0.282,
              0.158,
              0,
              "C2  ↓",
              "#ece7d8",
              "#302c29",
            );
        } else if (d.kind === "lecture") {
          const wood = 0xae8a60;
          // The vision light sits next to the meeting stile.
          leaf.box(x, 0.38, 0, w - 0.009, 0.728, 0.071, wood);
          leaf.box(x, 2.247, 0, w - 0.009, 0.43, 0.071, wood);
          leaf.box(-side * 0.339, 1.388, 0, 0.665, 1.293, 0.071, wood);
          leaf.box(-side * (w - 0.091), 1.388, 0, 0.172, 1.293, 0.071, wood);
          const u = -side * (w * 0.5 + 0.246);
          leaf.box(
            u,
            1.389,
            0,
            w - 0.837,
            1.305,
            0.027,
            0xffffff,
            0,
            0,
            0,
            t.insideGlass,
          );
          for (const face of [-1, 1]) {
            for (const s of [-1, 1]) {
              leaf.box(
                u + s * (w - 0.847) * 0.5,
                1.39,
                face * 0.037,
                0.024,
                1.322,
                0.019,
                0x303137,
              );
              leaf.box(
                u,
                1.39 + s * 0.645,
                face * 0.037,
                w - 0.839,
                0.026,
                0.02,
                0x303137,
              );
            }
            leaf.box(
              -side * (w - 0.113),
              1.058,
              face * 0.071,
              0.043,
              0.427,
              0.044,
              hardware,
            );
            leaf.box(x, 0.143, face * 0.041, w - 0.061, 0.22, 0.019, hardware);
          }
        } else {
          for (let at of [0, -side * w])
            leaf.box(at, 1.234, 0, 0.081, 2.434, 0.09, hardware);
          for (let [y, h] of [
            [0.173, 0.294],
            [1.08, 0.088],
            [2.42, 0.101],
          ])
            leaf.box(x, y, 0, w, h, 0.094, hardware);
          for (let f of [-1, 1]) {
            if (d.building === "QNC" && d.banks === 2) {
              const stile = -side * (w - 0.13);
              for (const h of [0.813, 1.609])
                leaf.tube(
                  [stile, h, 0.055 * f],
                  [stile, h, 0.169 * f],
                  0.043,
                  hardware,
                );
              for (const h of [0.813, 1.609])
                leaf.tube(
                  [stile, h, 0.167 * f],
                  [stile + side * 0.124, 1.213, 0.225 * f],
                  0.049,
                  hardware,
                );
            } else
              leaf.box(x, 1.076, f * 0.104, w - 0.22, 0.057, 0.046, 0xbbbbb2);
          }
          leaf.box(
            x,
            1.327,
            0,
            w - 0.054,
            2.143,
            0.034,
            d.building === "C2" ? 0x514e44 : 0xb9d3de,
            0,
            0,
            0,
            d.internal
              ? t.insideGlass
              : d.name?.startsWith("Taxi stand")
                ? smoked
                : t.atrium,
          );
        }
        const group = leaf.finish();
        group.position.set(centre + side * (d.single ? w * 0.5 : w), 0, 0);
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
          const sticker = new Build(Infinity);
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

    frames.push({ pivot, leaves, d, opening: 0 });
  }
  const batches = collectDoors(world, frames);
  return (player, dt, peers) => {
    for (const frame of frames) {
      const { d, leaves } = frame;
      const near = (player.x - d.x) ** 2 + (player.z - d.z) ** 2 < 90 ** 2;
      if (!near && !frame.opening) continue;
      let target = 0;
      const sense = (p) => {
        if (Math.abs((p.y ?? 0) - d.y) > 2.0) return;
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
      if (frame.opening === target) continue;
      frame.opening = T.MathUtils.damp(
        frame.opening,
        target,
        target ? 9 : 4,
        dt,
      );
      if (Math.abs(target - frame.opening) < 0.0001) frame.opening = target;
      for (const [leaf, side] of leaves)
        leaf.rotation.y = side * (frame.sign || 1) * frame.opening * 1.52;
      batches.update(frame);
    }
    batches.flush(player);
  };
}

// One latch-side vision light and a full-width crash bar. Orient the
// light on the left as seen from DC and on the right outside Stair 3.
function engineeringStairDoor(leaf, d, w) {
  const third = d.name === "Stair 3",
    dc = d.name === "Davis 2",
    finish = d.floor ? 0xe2d9ca : third ? 0x534e4d : 0x8b8982;
  const slot = w - 0.241;
  leaf.box(w * 0.5, 0.463, 0, w, 0.908, 0.076, finish);
  leaf.box(w * 0.5, 2.252, 0, w, 0.36, 0.076, finish);
  leaf.box((slot - 0.061) / 2, 1.494, 0, slot - 0.061, 1.16, 0.076, finish);
  leaf.box(
    (slot + 0.061 + w) * 0.5,
    1.494,
    0,
    w - slot - 0.061,
    1.16,
    0.076,
    finish,
  );
  leaf.box(
    slot,
    1.494,
    0,
    0.121,
    1.166,
    0.024,
    0xc1cfd0,
    0,
    0,
    0,
    t.insideGlass,
  );
  for (const k of [-1, 1]) {
    leaf.box(w * 0.5, 0.114, k * 0.043, w - 0.036, 0.189, 0.012, 0xaaa7a1);
    leaf.box(w * 0.5, 1.055, k * 0.081, w - 0.153, 0.074, 0.079, 0x797774);
    leaf.box(w * 0.5, 1.068, k * 0.129, w - 0.204, 0.059, 0.048, 0xc9c4b4);
    leaf.box(w - 0.108, 1.09, k * 0.083, 0.122, 0.179, 0.079, 0x524f47);
    leaf.box(w - 0.108, 1.094, k * 0.139, 0.098, 0.079, 0.044, 0xb3b2ab);
  }
  if (d.floor) {
    leaf.sign(
      w * 0.409,
      1.732,
      0.046,
      0.245,
      0.284,
      0,
      String(d.floor),
      "#e2d9ca",
      "#171919",
    );
    leaf.sign(
      w * 0.409,
      1.525,
      0.046,
      0.308,
      0.096,
      0,
      d.name.toUpperCase(),
      "#e2d9ca",
      "#171919",
    );
    leaf.box(w * 0.478, 1.031, 0.144, w - 0.16, 0.072, 0.045, 0x222124);
    return;
  }
  const outside = dc ? -1 : 1;
  const label = third ? "3" : dc ? "2" : d.name === "Upper passage" ? "3" : "2";
  leaf.sign(
    w * 0.417,
    1.689,
    0.046 * outside,
    third ? 0.233 : 0.122,
    third ? 0.29 : 0.117,
    outside > 0 ? 0 : Math.PI,
    label,
    third ? "#514c4b" : "#e2decc",
    third ? "#e8dfca" : "#191a17",
  );
  if (third) {
    leaf.sign(
      w * 0.417,
      1.476,
      0.046,
      0.392,
      0.105,
      0,
      "STAIR 3",
      "#514c4b",
      "#ede4d1",
    );
    leaf.pole(
      slot - 0.182,
      1.497,
      0.048,
      0.179,
      0.013,
      0xf0b620,
      0,
      Math.PI / 2,
    );
    leaf.sign(
      slot - 0.182,
      1.496,
      0.061,
      0.173,
      0.047,
      0,
      "CAUTION",
      "#211e16",
      "#fff",
    );
    leaf.box(slot - 0.182, 1.369, 0.045, 0.154, 0.077, 0.013, 0x27609b);
  }
}

// Low bronze stiles and a separate fixed transom. Keep the bar on the
// inside face and the loop pull outside, oriented with the hinge.
function shopLeaf(leaf, d, w, side, shopGlass) {
  const casing = d.building === "WF" ? 0x504943 : 0x242323;
  const x = -side * w * 0.5;
  for (const at of [0, -side * w])
    leaf.box(at, 1.234, 0, 0.058, 2.389, 0.077, casing);
  leaf.box(x, 0.163, 0, w, 0.248, 0.078, casing);
  leaf.box(x, 2.405, 0, w, 0.111, 0.078, casing);
  leaf.box(x, 1.315, 0, w - 0.055, 2.079, 0.027, 0xffffff, 0, 0, 0, shopGlass);
  leaf.box(x, 1.072, -0.096, w - 0.139, 0.052, 0.071, 0x8c867e);
  for (const y of [0.896, 1.307])
    leaf.box(-side * (w - 0.092), y, 0.076, 0.034, 0.036, 0.138, 0xcbc2b2);
  leaf.box(-side * (w - 0.092), 1.099, 0.144, 0.032, 0.431, 0.036, 0xc3bcb0);
  leaf.box(x, 1.616, 0.022, 0.217, 0.26, 0.016, 0xede8d1);
  for (let i = 0; i < 5; i++)
    leaf.box(
      x,
      1.678 - i * 0.033,
      0.031,
      i ? 0.151 : 0.184,
      0.014,
      0.006,
      i ? casing : 0xcc3421,
    );
  if (d.building === "LZ") {
    leaf.box(x, 0.794, 0.039, w - 0.186, 0.772, 0.022, 0xe7e4cc);
    leaf.sign(
      x,
      0.965,
      0.054,
      w - 0.206,
      0.241,
      0,
      "Lazeez",
      "#e7e4cc",
      "#bc2920",
    );
    leaf.sign(
      x,
      0.747,
      0.054,
      w - 0.206,
      0.156,
      0,
      "SHAWARMA",
      "#d7dec7",
      "#302f27",
    );
    for (const y of [0.547, 0.628])
      leaf.box(
        x,
        y,
        0.06,
        w - 0.278,
        0.057,
        0.014,
        y > 0.6 ? 0xa6211c : 0x668540,
      );
  }
}
