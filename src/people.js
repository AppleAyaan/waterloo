import { tapPhase, tapWeight } from "./ion-fare.js";
import { Player, damp, delta, groundY } from "./motion.js";
import { crowdLooks } from "./appearance.js";
import { pedestrianPaths } from "./pedestrian-paths.js";
import { gestureTiming } from "./gesture-timing.js";
import { inReach, startGesture, tickGesture } from "./gestures.js";
import { studentPose } from "./pose";
import * as T from "three";
import { Build, PI, canvas, rand } from "./build";
import { scooters } from "./places";
function scooter() {
  const b = new Build(),
    black = 0x1d2122,
    lime = 0x84db16;
  for (const z of [-0.47, 0.47]) {
    b.pole(0, 0.154, z, 0.302, 0.083, black, 0, 0, PI / 2);
    b.pole(0, 0.154, z, 0.18, 0.095, 0xacb3af, 0, 0, PI / 2);
    b.pole(0, 0.154, z, 0.107, 0.115, black, 0, 0, PI / 2);
  }
  b.box(0, 0.135, 0, 0.2, 0.083, 0.85, lime);
  b.box(0, 0.182, 0, 0.195, 0.022, 0.81, black);
  b.tube([0, 0.15, 0.47], [0, 1.24, 0.365], 0.069, lime);
  b.tube([0, 0.14, 0.24], [0, 0.44, 0.44], 0.092, black);
  b.box(0, 0.83, 0.45, 0.098, 0.48, 0.068, 0xf2f6e9, 0, -0.097);
  b.pole(0, 1.23, 0.365, 0.047, 0.58, black, 0, 0, PI / 2);
  for (const side of [-1, 1]) {
    b.pole(side * 0.202, 1.23, 0.365, 0.056, 0.157, 0x161919, 0, 0, PI / 2);
    b.tube(
      [side * 0.133, 1.215, 0.373],
      [side * 0.252, 1.189, 0.413],
      0.013,
      0x44484c,
    );
  }
  b.box(0, 1.26, 0.366, 0.119, 0.08, 0.129, black);
  b.box(0, 1.24, 0.437, 0.08, 0.042, 0.019, 0xfaf6c1);
  b.sign(0.102, 0.134, 0, 0.32, 0.074, PI / 2, "Lime", "#88d930", "#172719");
  return b.finish();
}
let shadowTemplate;
function shadow() {
  if (shadowTemplate) return shadowTemplate.clone();
  const map = canvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 9, 64, 64, 64);
    r.addColorStop(0, "#19140790");
    r.addColorStop(1, "#19140700");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1.1, 0.85),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -PI / 2;
  mesh.position.y = 0.043;
  shadowTemplate = mesh;
  return mesh;
}
export function human(scene, gltf, p, parked = scooters) {
  const body = gltf.scene,
    root = new T.Group(),
    bike = scooter(),
    contact = shadow();
  root.add(body, contact, bike);
  scene.add(root);
  for (const s of parked) {
    s.object = bike.clone();
    s.object.position.set(s.x, groundY(s.x, s.z), s.z);
    s.object.rotation.y = s.angle;
    scene.add(s.object);
  }
  body.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  let card;
  const animate = studentPose(gltf, p);
  const update = (dt) => {
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1);
    animate(dt);
    const paying = p.tap && !p.tap.reader.collect;
    if (paying && !card) {
      card = new T.Mesh(
        new T.BoxGeometry(0.0017, 0.0856, 0.054),
        new T.MeshStandardMaterial({ color: 0xf5f2e7, roughness: 0.316 }),
      );
      card.name = "WatCard";
      card.position.set(-0.038, 0.146, 0);
      const band = new T.Mesh(
        new T.BoxGeometry(0.0026, 0.014, 0.054),
        new T.MeshStandardMaterial({ color: 0xeec32c }),
      );
      band.position.y = 0.022;
      const strip = new T.Mesh(
        new T.BoxGeometry(0.0026, 0.009, 0.054),
        new T.MeshStandardMaterial({ color: 0x1b1d20 }),
      );
      strip.position.y = 0.0335;
      card.add(band, strip);
      body.getObjectByName("hand_R")?.add(card);
    }
    if (card) card.visible = !!paying && tapWeight(tapPhase(p.tap)) > 0.066;
    contact.visible = !p.seated;
    bike.visible = !!p.board;
    if (p.board) {
      const t = p.ride;
      if (p.state === "mount") {
        const dx = p.board.x - p.x,
          dz = p.board.z - p.z;
        bike.position.set(
          dx * Math.cos(p.angle) - dz * Math.sin(p.angle),
          0,
          dx * Math.sin(p.angle) + dz * Math.cos(p.angle),
        );
        bike.rotation.y = delta(p.angle, p.board.angle) * (1 - t);
      } else {
        bike.position.set(0, 0, 0);
        bike.rotation.y = 0;
        if (p.state === "dismount") {
          const u = 1 - t;
          body.position.x = 0.58 * u * u * (3 - 2 * u);
        }
      }
    }
    if (p.seatFrame) {
      p.seatFrame.decompose(root.position, root.quaternion, root.scale);
    } else {
      root.position.set(p.x, p.indoor ? 0 : (p.y ?? groundY(p.x, p.z)), p.z);
      root.rotation.set(0, p.angle, p.lean, "YXZ");
    }
    for (const s of parked) {
      s.object.visible = s !== p.board;
      s.object.position.set(s.x, groundY(s.x, s.z), s.z);
      s.object.rotation.y = s.angle;
    }
  };
  update(0);
  update.root = root;
  update.avatar = body;
  return update;
}

// Each walking leg accelerates from rest, travels at a steady pace and
// decelerates to an exact stop. A pause at the end gives feet time to
// settle before the turn. Use the same distance phase as the player.
function pedestrian([x, z, u, v, h = 0], look) {
  const length = Math.hypot(u - x, v - z);
  const heading = Math.atan2(u - x, v - z);
  const height = 0.939 + rand() * 0.111;
  const pace = (1.217 + rand() * 0.492) * height;
  const ease = 0.506;
  const duration = length / pace + ease;
  const pause = 1.23 + rand() * 3.43;
  const period = duration + pause;
  let clock = rand() * period * 2,
    wait = 0,
    dodge = 0,
    greet = 0,
    facing = 0,
    bumped = 0,
    mode = null,
    modeTime = 0,
    loose = false,
    cooldown = 0,
    hand = 1;
  const brave = rand() < 0.35;
  const p = new Player();
  p.appearance = look;
  p.brave = brave;
  p.react = (side = 1, damage = 0, from) => {
    if (p.action === "react" || p.down) return false;
    if (damage) p.provoked = true;
    if (from) p.knock(from.x, from.z, damage ? 1.7 : 1);
    if (damage && p.hurt(damage)) {
      mode = "flee";
      modeTime = 7;
      loose = true;
      return true;
    }
    if (damage) p.provoke();
    p.action = "react";
    p.actionSide = side;
    p.actionTime = 0;
    wait = gestureTiming.react.duration + (damage ? 1.6 : 0.907);
    return true;
  };
  p.provoke = () => {
    if (p.down) return;
    if (mode !== "fight") {
      mode = brave ? "fight" : "flee";
      modeTime = brave ? 12 : 6 + rand() * 3;
    } else modeTime = 12;
    loose = true;
  };
  p.alarm = () => {
    if (p.down || mode) return;
    mode = "flee";
    modeTime = 4 + rand() * 4;
    loose = true;
    greet = 0;
  };
  p.greet = () => {
    if (p.down || p.action || greet) return false;
    greet = 2.6;
    wait = Math.max(wait, 2.9);
    return true;
  };
  p.free = () => !loose;
  // A shove or a shoulder sends a pedestrian back a step. A deliberate
  // shove can start a fight; a runner brushing past only gets a look.
  p.stumble = (side, from, strength, deliberate) => {
    if (bumped > 0 || p.down || p.action === "react") return false;
    bumped = 1.2;
    p.action = "stagger";
    p.actionSide = side;
    p.actionTime = 0;
    p.knock(from.x, from.z, strength);
    if (deliberate) p.provoke();
    else loose = true;
    greet = 0;
    return true;
  };
  p.move = (dt, player, walls, hit) => {
    p.recover(dt);
    bumped = Math.max(0, bumped - dt);
    if (p.down) {
      p.time += dt;
      p.speed = 0;
      return;
    }
    const contact = tickGesture(p, dt);
    if (loose) {
      roam(dt, player, walls, hit, contact);
      return;
    }
    wait = Math.max(0, wait - dt);
    greet = Math.max(0, greet - dt);
    if (wait === 0) clock = (clock + dt) % (2 * period);
    const back = clock >= period,
      time = clock % period;
    const a = Math.min(time, duration - time),
      tail = Math.max(0, a);
    const d =
      tail < ease
        ? (0.5 * pace * tail * tail) / ease
        : pace * (tail - ease * 0.5);
    const distance = time < duration * 0.5 !== back ? d : length - d;
    const reverse = T.MathUtils.smoothstep(
      time,
      duration + pause * 0.38,
      duration + pause * 0.95,
    );
    p.angle = heading + (Number(back) + reverse) * PI;
    const px = x + (u - x) * (distance / length),
      pz = z + (v - z) * (distance / length);
    const fx = Math.sin(p.angle),
      fz = Math.cos(p.angle);
    let aside = 0;
    if (player && Math.abs(player.y - p.y) < 0.9) {
      const rx = player.x - px,
        rz = player.z - pz;
      const ahead = rx * fx + rz * fz,
        lateral = rx * fz - rz * fx;
      const close = Math.hypot(rx, rz) < 1.2 && player.speed < 0.5;
      if (close || wait > 0 || player.speed > 3) aside = dodge;
      else if (ahead > -0.4 && ahead < 2.4 && Math.abs(lateral - dodge) < 0.8) {
        aside = lateral > 0 ? -0.8 : 0.8;
      }
      if (ahead > -0.2 && ahead < 0.9 && Math.abs(lateral - dodge) < 0.5)
        wait = Math.max(wait, 0.35);
      facing = damp(facing, greet ? 1 : 0, 5, dt);
      if (facing > 0.001)
        p.angle += delta(p.angle, Math.atan2(rx, rz)) * facing;
      if (greet && facing > 0.6) p.waving = Math.max(p.waving, 0.3);
    }
    dodge = damp(dodge, aside, 2.6, dt);
    p.x = px + fz * dodge;
    p.z = pz - fx * dodge;
    p.y = groundY(p.x, p.z, h);
    p.speed = wait > 0 ? 0 : pace * Math.min(1, tail / ease);
    p.change(p.speed < 0.05 ? "idle" : "walk");
    p.time += dt;
    p.stride += (dt * p.speed) / height / Player.strideLength(p.speed / height);
  };
  const route = () => {
    const back = clock >= period,
      time = clock % period;
    const tail = Math.max(0, Math.min(time, duration - time));
    const d =
      tail < ease
        ? (0.5 * pace * tail * tail) / ease
        : pace * (tail - ease * 0.5);
    const distance = time < duration * 0.5 !== back ? d : length - d;
    return [
      x + (u - x) * (distance / length),
      z + (v - z) * (distance / length),
    ];
  };
  const roam = (dt, player, walls, hit, contact) => {
    modeTime -= dt;
    cooldown = Math.max(0, cooldown - dt);
    const rx = player.x - p.x,
      rz = player.z - p.z,
      range = Math.hypot(rx, rz);
    if (mode === "fight" && (player.down || range > 15 || player.car))
      modeTime = 0;
    if (mode && modeTime <= 0) mode = null;
    let goal = 0,
      heading = p.angle;
    if (mode === "flee") {
      heading = Math.atan2(-rx, -rz);
      goal = range < 22 ? 4.6 * height : 0;
    } else if (mode === "fight") {
      heading = Math.atan2(rx, rz);
      goal = range > 0.82 ? (range > 3 ? 4.2 : 2) * height : 0;
      if (contact && walls && inReach(p, player, walls))
        hit?.(-p.actionSide, p);
      if (
        range < 1.05 &&
        cooldown === 0 &&
        Math.abs(delta(p.angle, heading)) < 0.4 &&
        startGesture(p, "punch", hand)
      ) {
        hand *= -1;
        cooldown = 0.75 + rand() * 0.5;
      }
    } else {
      const [px, pz] = route();
      const dx = px - p.x,
        dz = pz - p.z,
        d = Math.hypot(dx, dz);
      if (d < 0.12) {
        loose = false;
        dodge = 0;
        p.x = px;
        p.z = pz;
        wait = 0.6;
      } else {
        heading = Math.atan2(dx, dz);
        goal = Math.min(pace, d * 3);
      }
    }
    p.angle += delta(p.angle, heading) * Math.min(1, dt * 9);
    if (p.action === "react" || p.action === "stagger") goal = 0;
    p.fighting = mode === "fight";
    p.speed = damp(p.speed, goal, 6, dt);
    p.x += (Math.sin(p.angle) * p.speed + p.pushX) * dt;
    p.z += (Math.cos(p.angle) * p.speed + p.pushZ) * dt;
    p.pushX = damp(p.pushX, 0, 7, dt);
    p.pushZ = damp(p.pushZ, 0, 7, dt);
    walls?.resolve(p, 0.3);
    p.y = groundY(p.x, p.z, h);
    p.change(p.speed < 0.05 ? "idle" : p.speed > 3 ? "run" : "walk");
    p.time += dt;
    p.stride += (dt * p.speed) / height / Player.strideLength(p.speed / height);
  };
  p.move(0);
  let outfit,
    animate,
    elapsed = 0;
  p.render = (world, library, dt, range, close) => {
    const visible = range < 83;
    elapsed += dt;
    if (!visible) {
      if (p.object) p.object.visible = false;
      return;
    }
    if (!outfit) {
      if (!library.available(look)) return;
      outfit = library.make(look, close);
      animate = studentPose(outfit, p);
      p.object = new T.Group();
      p.object.add(outfit.scene, shadow());
      world.add(p.object);
      elapsed = 0.26;
    }
    const o = p.object;
    const first = !o.visible;
    o.visible = true;
    outfit.detail(close ? range : 100);
    if (
      first ||
      p.action ||
      close ||
      elapsed > (range > 39 ? 1 / 10 : 1 / 24)
    ) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(1);
      animate(Math.min(0.31, elapsed));
      elapsed = 0;
      o.scale.setScalar(height);
    }
    o.position.set(p.x, p.y, p.z);
    o.rotation.y = p.angle;
  };
  return p;
}

export function crowd(world, library, player, phone, walls, hit) {
  const looks = crowdLooks(pedestrianPaths.length, player.appearance);
  const people = pedestrianPaths.map((path, i) => pedestrian(path, looks[i]));
  const nearby = [];
  world.pedestrians = people;
  const alarm = (x, z, radius = 14, source) => {
    for (const n of people)
      if (n !== source && Math.hypot(n.x - x, n.z - z) < radius) n.alarm();
  };
  const update = (dt, p) => {
    nearby.length = 0;
    for (const n of people) {
      n.move(dt, p, walls, hit);
      if (n.provoked) {
        n.provoked = false;
        alarm(n.x, n.z, 14, n);
      }
      const d = Math.hypot(n.x - p.x, n.z - p.z, n.y - p.y);
      n.range = d;
      if (d < (phone ? 10 : 17)) nearby.push(n);
    }
    // Bound the cost of close-up figures even if a group converges in one
    // lane. The smaller mesh uses the same actor, clothing and live rig.
    const limit = phone ? 4 : 8;
    if (nearby.length > limit) {
      nearby.sort((a, b) => a.range - b.range);
      nearby.length = limit;
    }
    for (const n of people)
      n.render(world, library, dt, n.range, nearby.includes(n));
  };
  update.alarm = alarm;
  return update;
}
