import { mathHeight, mcDoors } from "./mc-floor.js";
export const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class Walls {
  cells = new Map();
  add(a, b, r = 0, high = true) {
    const [x, z] = a,
      [u, v] = b;
    for (
      let i = Math.floor((Math.min(x, u) - r - 1) / 10);
      i <= Math.floor((Math.max(x, u) + r + 1) / 10);
      i++
    )
      for (
        let j = Math.floor((Math.min(z, v) - r - 1) / 10);
        j <= Math.floor((Math.max(z, v) + r + 1) / 10);
        j++
      ) {
        const key = i * 10000 + j;
        if (!this.cells.has(key)) this.cells.set(key, []);
        this.cells.get(key).push({ x, z, dx: u - x, dz: v - z, r, high });
      }
  }
  poly(p) {
    for (let i = 1; i < p.length; i++) this.add(p[i - 1], p[i]);
  }
  rect(x, z, w, d, high = true) {
    const p = [
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2, z + d / 2],
      [x - w / 2, z + d / 2],
    ];
    p.forEach((a, i) => this.add(a, p[(i + 1) % 4], 0, high));
  }
  resolve(p, r, camera = false) {
    const nearby = this.cells.get(
      Math.floor(p.x / 10) * 10000 + Math.floor(p.z / 10),
    );
    if (!nearby) return false;
    let hit = false;
    for (const s of nearby) {
      if (camera && !s.high) continue;
      const t = clamp(
        ((p.x - s.x) * s.dx + (p.z - s.z) * s.dz) /
          (s.dx * s.dx + s.dz * s.dz || 1),
        0,
        1,
      );
      const dx = p.x - s.x - s.dx * t,
        dz = p.z - s.z - s.dz * t,
        d = Math.sqrt(dx * dx + dz * dz);
      if (d < r + s.r) {
        if (camera) return true;
        hit = true;
        p.x += dx * ((s.r + r) / Math.max(d, 0.00001) - 1);
        p.z += dz * ((s.r + r) / Math.max(d, 0.00001) - 1);
      }
    }
    return hit;
  }
}
export class Player {
  x = 0;
  z = 0;
  angle = 0;
  speed = 0;
  vx = 0;
  vz = 0;
  state = "idle";
  time = 0;
  ride = 0;
  board = null;
  stride = 0;
  lean = 0;
  boost = 0;
  change(state) {
    if (this.state !== state) {
      this.state = state;
      this.time = 0;
    }
  }
  place(x, z, angle) {
    Object.assign(this, {
      x,
      z,
      angle,
      vx: 0,
      vz: 0,
      speed: 0,
      ride: 0,
      board: null,
      lean: 0,
    });
    this.waving = 0;
    this.change("idle");
  }
  mount(board) {
    if (this.board || this.speed > 3) return;
    this.board = board;
    this.mountStart = { x: this.x, z: this.z };
    this.change("mount");
    this.vx = this.vz = this.speed = 0;
  }
  park() {
    if (this.board && this.state !== "mount" && this.speed < 1.5) {
      this.speed = this.vx = this.vz = 0;
      this.change("dismount");
    }
  }
  step(dt, input, cam, walls, inside) {
    this.time += dt;
    this.boost = Math.max(0, this.boost - dt);
    const { x, y, run, brake } = input;
    const a = this.x,
      b = this.z;
    if (this.board) {
      if (this.state === "mount" || this.state === "dismount") {
        const t = Math.min(1, this.time / 0.46),
          k = t * t * (3 - 2 * t);
        this.ride = this.state === "mount" ? k : 1 - k;
        if (this.state === "mount") {
          this.x = this.mountStart.x * (1 - k) + this.board.x * k;
          this.z = this.mountStart.z * (1 - k) + this.board.z * k;
          walls.resolve(this, 0.44);
        }
        if (t >= 1) {
          if (!this.ride) {
            Object.assign(this.board, {
              x: this.x,
              z: this.z,
              angle: this.angle,
            });
            this.board = null;
            this.x += 0.58 * Math.cos(this.angle);
            this.z -= 0.58 * Math.sin(this.angle);
            walls.resolve(this, 0.31);
            this.change("idle");
          } else this.change("coast");
        }
        return;
      }
      const slowing = brake || y < 0;
      this.speed = clamp(
        this.speed + dt * (slowing ? -10 : y > 0 ? 4.3 * y : -1.4),
        0,
        8.8,
      );
      const turn = -x * (2.95 - 0.17 * this.speed);
      this.angle += turn * dt;
      this.lean = damp(this.lean, -turn * this.speed * 0.019, 9, dt);
      this.vx = Math.sin(this.angle) * this.speed;
      this.vz = Math.cos(this.angle) * this.speed;
      this.change(
        slowing && this.speed > 0.1 ? "brake" : y > 0 ? "ride" : "coast",
      );
    } else {
      const mag = Math.hypot(x, y),
        moving = mag > 0.05;
      const target = cam + Math.atan2(-x, y) + Math.PI;
      const diff = delta(this.angle, target);
      if (moving) this.angle += clamp(diff, -dt * 12, dt * 12);
      const v =
        (inside ? 2.4 : run ? 5.1 + (this.boost ? 1.1 : 0) : 1.88) *
        Math.min(mag, 1) *
        Math.max(0.05, Math.cos(diff));
      this.vx = damp(this.vx, Math.sin(target) * v, moving ? 12 : 18, dt);
      this.vz = damp(this.vz, Math.cos(target) * v, moving ? 12 : 18, dt);
      this.lean = damp(this.lean, 0, 10, dt);
    }
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    walls.resolve(this, this.board ? 0.44 : 0.31);
    if (this.board && !inside)
      for (const door of mcDoors) {
        const dx = this.x - door.x,
          dz = this.z - door.z;
        const depth = door.angle === 0 ? dz : -dx;
        if (
          depth >= 0 &&
          depth < 0.59 &&
          Math.abs(door.angle === 0 ? dx : dz) < door.width * 0.5 + 0.2
        ) {
          if (door.angle === 0) this.z = door.z + 0.59;
          else this.x = door.x - 0.59;
        }
      }
    if (!inside) {
      const east = clamp((2 * this.x + this.z) / Math.sqrt(5), -677, 673);
      const south = clamp((-this.x + 2 * this.z) / Math.sqrt(5), -646, 650);
      this.x = (2 * east - south) / Math.sqrt(5);
      this.z = (east + 2 * south) / Math.sqrt(5);
    }
    const speed = Math.hypot(this.x - a, this.z - b) / dt;
    if (this.board) {
      if (speed < this.speed * 0.35) this.speed = speed;
    } else {
      this.speed = speed;
      this.change(speed < 0.09 ? "idle" : speed > 3 ? "run" : "walk");
      this.stride +=
        (speed * dt) / (1.58 + clamp((speed - 2) / 3, 0, 1) * 1.24);
    }
  }
}

// Cross-section of the west bank at Engineering 5. The average tread
// slope keeps the camera steady as each foot moves up to the next riser.
export function groundY(x, z) {
  if (x >= 28 && x < 87 && z < -58 && z > -147) return mathHeight(x, z);
  if (x < 355 || x > 370 || z < -71.25 || z > 1.75) return 0;
  if (Math.abs(z + 32.25) <= 4.725)
    return clamp((x - 357.1) / 7.632, 0, 1) * 3.12;
  return clamp((x - 365.14 - (z + 32.37) * 0.047 + 7.33) / 7.33, 0, 1) * 3.12;
}
