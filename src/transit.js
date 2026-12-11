import { vehicle, station } from "./ion";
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
    const strip = (r, y, w, h, col, m) =>
      b.line(left(r), right(r), y, w, h, col, m);
    const crossing = Math.abs(a.z - 36) < 3.5 || Math.abs(a.z + 32) < 3.3;
    b.floor([left(-2), right(-2), right(2), left(2)], 0.011, t.ballast);
    for (const k of [-0.717, 0.717]) {
      strip(k, 0.077, 0.099, 0.129, 0x69452d);
      strip(k, 0.145, 0.069, 0.023, 0xc6c1b0, t.zinc);
    }
    strip(0, 5.71, 0.022, 0.022, 0x292525);
    strip(0, 6.32, 0.017, 0.017, 0x362c27);
    if (crossing) {
      for (const [k, w] of [
        [0, 1.26],
        [-1.34, 1.035],
        [1.34, 1.035],
      ])
        strip(k, 0.081, w, 0.14, 0xa49d91);
    } else if (a.z > -211 && a.z < 177) {
      for (let j = 0; j < 5; j++) {
        const x = d + j * 0.6;
        b.line(point(x, -1.26), point(x, 1.26), 0.047, 0.238, 0.079, 0x958671);
      }
    }
    if (d % 9 === 0) b.pole(a.x, 6.01, a.z, 0.019, 0.61, 0x383837);
    if (side === 1 && d % 39 === 0 && !crossing && Math.abs(a.z - 24) > 8) {
      const [x, z] = left(-3.25);
      b.pole(x, 3.64, z, 0.224, 7.27, 0x555b5c);
      b.pole(x, 0.25, z, 0.51, 0.51, 0x898783);
      b.line(left(-7.03), left(0.53), 6.56, 0.096, 0.108, 0x626467);
      for (const k of [-6.5, 0]) {
        const [X, Z] = left(k);
        b.tube([x, 7, z], [X, 6.56, Z], 0.046, 0x474645);
        b.pole(X, 6.16, Z, 0.044, 0.86, 0x464341);
      }
    }
    if (a.z > -162 && a.z < -88) {
      strip(side * 3.24, 0.109, 3.15, 0.23, 0xbab9b1);
      strip(side * 1.93, 0.233, 0.43, 0.019, 0xf1c440);
      strip(side * 1.67, 0.221, 0.108, 0.023, 0x777570);
      if (side === 1 && a.z > -144 && a.z < -103) {
        strip(3.51, 3.49, 3.16, 0.15, 0x45616e, t.zinc);
        if (d % 9 === 0) {
          const [x, z] = left(3.81);
          b.pole(x, 1.8, z, 0.16, 3.46, 0x676968);
        }
      }
    }
  }
}
export function train(b, data) {
  const line = railLine(data.rail, -6.5);
  lay(b, line, -1);
  lay(b, railLine(data.rail, 0), 1);
  station(b);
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
      g.rotation.y = Math.atan2(front.x - back.x, front.z - back.z);
    });
  };
}
