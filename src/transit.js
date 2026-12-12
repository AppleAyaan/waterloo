import { stationDatum } from "./east-grade";
import { station } from "./station";
import { vehicle } from "./ion";
import { articulated, displacement, railLine } from "./rail";
import { textures as t } from "./build";

function lay(b, line, side) {
  const at = (d) => line.sample(d);
  const lateral = (p, v, r) => [p.x + v.z * r, p.z - v.x * r];
  const facing = (d) =>
    at(d + 0.14)
      .sub(at(d - 0.14))
      .normalize();
  const point = (d, r) => lateral(at(d), facing(d), r);
  for (let d = 0; d < line.length - 3; d += 3) {
    const a = at(d),
      c = at(d + 3),
      v = facing(d),
      u = facing(d + 3);
    const left = (r) => lateral(a, v, r),
      right = (r) => lateral(c, u, r);
    const strip = (r, y, w, h, col, m) => {
      const [x, z] = left(r),
        [X, Z] = right(r);
      const run = Math.hypot(X - x, Z - z),
        rise = c.y - a.y;
      b.box(
        (x + X) / 2,
        y + (a.y + c.y) / 2,
        (z + Z) / 2,
        Math.hypot(run, rise) + 0.003,
        h,
        w,
        col,
        -Math.atan2(Z - z, X - x),
        0,
        Math.atan2(rise, run),
        m,
      );
    };
    const crossing = Math.abs(a.z - 36) < 3.5 || Math.abs(a.z + 32) < 3.3;
    const corners = [left(-2), right(-2), right(2), left(2)];
    b.face(
      corners.map(([x, z], i) => [
        x,
        (i === 1 || i === 2 ? c : a).y + 0.018,
        z,
      ]),
      t.ballast,
      corners,
    );
    for (const k of [-0.717, 0.717]) {
      strip(k, 0.077, 0.099, 0.129, 0x69452d);
      strip(k, 0.145, 0.069, 0.023, 0xc6c1b0, t.zinc);
    }
    strip(0, 5.71, 0.022, 0.022, 0x292525);
    strip(0, 6.32, 0.017, 0.017, 0x362c27);
    if ((a.z > -189 && a.z < -171) || Math.abs(a.z + 80) < 3.1) {
      for (const [k, w] of [
        [0, 1.26],
        [-1.34, 1.035],
        [1.34, 1.035],
      ])
        strip(k, 0.081, w, 0.14, 0xa49d91);
    } else if (a.z > -211 && a.z < 177) {
      for (let j = 0; j < 5; j++) {
        const x = d + j * 0.6;
        b.line(
          point(x, -1.26),
          point(x, 1.26),
          at(x).y + 0.047,
          0.238,
          0.079,
          0x958671,
        );
      }
    }
    if (Math.abs(a.z - 36) < 6.88 || Math.abs(a.z + 32) < 6.72) {
      // Recesses either side of the steel in the two crossing slabs.
      for (const k of [-0.717, 0.717]) strip(k, 0.137, 0.183, 0.018, 0x433b36);
    }
    if (d % 9 === 0) b.pole(a.x, a.y + 6.01, a.z, 0.019, 0.61, 0x383837);
    if (
      (a.z < -190 || a.z > -68) &&
      side === 1 &&
      d % 39 === 0 &&
      !crossing &&
      Math.abs(a.z - 24) > 8
    ) {
      const [x, z] = left(-3.25);
      b.pole(x, a.y + 3.64, z, 0.224, 7.27, 0x555b5c);
      b.pole(x, a.y + 0.25, z, 0.51, 0.51, 0x898783);
      b.line(left(-7.03), left(0.53), a.y + 6.56, 0.096, 0.108, 0x626467);
      for (const k of [-6.5, 0]) {
        const [X, Z] = left(k);
        b.tube([x, a.y + 7, z], [X, a.y + 6.56, Z], 0.046, 0x474645);
        b.pole(X, a.y + 6.16, Z, 0.044, 0.86, 0x464341);
      }
    }
  }
}
export function train(b, data) {
  const line = railLine(data.rail, -6.5);
  lay(b, line, -1);
  lay(b, railLine(data.rail, 0), 1);
  station(b.raised(stationDatum), b);
  const cars = Array.from({ length: 5 }, (_, i) => vehicle(i));
  b.group.add(...cars);
  const solve = articulated(line);
  let elapsed = -9;
  return (dt, player, sound, clock = null) => {
    if (
      elapsed < 3.6 &&
      elapsed + dt >= 3.6 &&
      player &&
      Math.hypot(player.x - 314, player.z + 125) < 88
    ) {
      sound(810, 0.84, 0.072);
      sound(1215, 0.69, 0.025);
    }
    elapsed = clock === null ? elapsed + dt : clock % 172;
    if (elapsed > 96) elapsed -= 172;
    const joints = solve(line.station + 15.1 + displacement(elapsed));
    const visible =
      !!player &&
      Math.hypot(player.x - joints[2].x, player.z - joints[2].z) < 200;
    cars.forEach((g, i) => {
      g.visible = visible;
      const front = joints[i],
        back = joints[i + 1];
      g.position.lerpVectors(front, back, 0.5);
      // The local positive Z axis runs from the back joint to the front.
      // Keep the pitch too, so neighbouring bellows meet on the downhill.
      const dx = front.x - back.x,
        dz = front.z - back.z;
      g.rotation.set(
        -Math.atan2(front.y - back.y, Math.hypot(dx, dz)),
        Math.atan2(dx, dz),
        0,
        "YXZ",
      );
    });
  };
}
