import { MathUtils, Vector3 } from "three";
import { copyPose, blendPose } from "./basketball-motion.js";
import { steps } from "./basketball-steps.js";
import { transition } from "./basketball-blend.js";
import { shotAim, shotFlight, passFlight } from "./basketball-flight.js";

const { smoothstep, clamp } = MathUtils;
const up = new Vector3(0, 1, 0);
const yaw = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ground = (p) => p.clone().setY(0);
const opposite = (side) => (side === "R" ? "L" : "R");

function take(library, clip, origin, angle, flip, start = 0) {
  const pose = library.makePose();
  const shift = new Vector3();
  const sample = (out, t) => {
    library.sample(out, clip, t, flip, origin, angle);
    if (shift.lengthSq() > 0) {
      const u = smoothstep(t, start, clip.release);
      out.root.addScaledVector(shift, u);
      out.ball.addScaledVector(shift, u);
    }
    return out;
  };
  const offset = ground(sample(pose, start).root).sub(origin);
  origin.sub(offset);
  return {
    clip,
    origin,
    angle,
    flip,
    shift,
    sample,
    at: (t) => sample(pose, t),
  };
}

function receiveStance(at, passer, rim, mirror) {
  const face = yaw(at, passer);
  const diff = face - yaw(at, rim);
  const flip = mirror ?? Math.sin(diff) < 0;
  return { flip, angle: face + (flip ? 0.56 : -0.56) };
}

function makePlay(
  library,
  { id, from, to, angle, flip, rim, normal, start = 0, live, end },
) {
  const clip = library.clips.get(id);
  const passer = take(library, clip, from.clone(), angle, flip, start);
  const play = { clip, passer, start, end, events: [] };
  for (const t of clip.bounces ?? [])
    if (t > start && t <= end) play.events.push({ time: t, type: "floor" });
  if (!clip.release) return play;
  if (id === "dunk" || id === "layup") {
    const reach = passer.at(clip.release).ball;
    const destination = ground(rim);
    if (id === "layup") {
      destination.addScaledVector(normal, -0.87);
      destination.addScaledVector(
        new Vector3().crossVectors(up, normal),
        flip ? 0.52 : -0.52,
      );
    }
    passer.shift.copy(destination).sub(reach).setY(0);
  }
  const launch = passer.at(clip.release).ball.clone();
  play.events.push({ time: clip.release, type: "release" });
  if (clip.group === "Passing") {
    const receive = library.clips.get("catch");
    const stance = receiveStance(to, from, rim, live ? undefined : !flip);
    const receiver = take(
      library,
      receive,
      to.clone(),
      stance.angle,
      stance.flip,
    );
    const hands = receiver.at(receive.receive).ball.clone();
    play.receiver = receiver;
    play.flight = passFlight(id, launch, hands);
    play.arrival = clip.release + play.flight.duration;
    play.catchStart = play.arrival - receive.receive;
    play.end = play.catchStart + receive.duration;
    for (const e of play.flight.events)
      play.events.push({ ...e, time: e.time + clip.release });
    play.events.push({ time: play.arrival, type: "catch" });
  } else {
    const aim = shotAim(
      id,
      launch,
      rim,
      live && (id === "jumper" || id === "pullup"),
    );
    play.halfWindow = aim.half;
    play.cue = clip.release - 0.095;
    play.shoot = (error) => {
      play.error = error;
      play.flight = shotFlight(id, launch, rim, normal, aim.offset(error));
      play.end = clip.release + play.flight.duration;
      play.events.length = 1;
      for (const e of play.flight.events)
        play.events.push({ ...e, time: e.time + clip.release });
    };
    play.shoot(0);
  }
  return play;
}

export class Basketball {
  constructor(library, { rim, normal, home, partner, onEvent }) {
    this.lib = library;
    this.transition = transition(library);
    this.step = steps(library);
    this.rim = rim;
    this.normal = normal;
    this.home = [home, partner];
    this.onEvent = onEvent;
    this.players = [library.makePose(), library.makePose()];
    this.previous = [library.makePose(), library.makePose()];
    this.ball = new Vector3();
    this.beforeBall = new Vector3();
    this.ready = library.clips.get("catch");
    this.repeats = [];
    this.reserve = library.makePose();
    this.reset();
  }

  get clip() {
    return this.play.clip;
  }
  get duration() {
    return this.play.end - this.play.start;
  }
  get time() {
    return this.clock - this.play.start;
  }
  get carrier() {
    return this.play.arrival <= this.clock ? 1 - this.owner : this.owner;
  }
  get hand() {
    let side = this.clip.contacts?.[0]?.[1] ?? "R";
    for (const [time, hand] of this.clip.contacts ?? []) {
      if (time > this.clock + 1e-6) break;
      side = hand;
    }
    return this.play.passer.flip ? opposite(side) : side;
  }

  reset(flip = false) {
    this.live = true;
    this.owner = 0;
    this.next = null;
    this.result = null;
    this.begin(
      { id: "idle", flip, from: this.home[0], to: this.home[1] },
      false,
    );
  }

  review(id, flip = false) {
    this.live = false;
    this.owner = id === "catch" ? 1 : 0;
    this.next = null;
    this.result = null;
    const clip = this.lib.clips.get(id);
    const from = ground(this.rim).addScaledVector(this.normal, -7.35);
    const to = from.clone().addScaledVector(this.normal, 6.1);
    if (clip.group === "Passing") {
      from.addScaledVector(this.normal, -2.4);
      to.addScaledVector(this.normal, -2.4);
    } else if (clip.release) {
      const d = { jumper: 4.25, pullup: 6.85, layup: 3.32, dunk: 2.34 }[id];
      from.copy(this.rim).setY(0).addScaledVector(this.normal, -d);
      if (id === "layup")
        from.addScaledVector(
          new Vector3().crossVectors(up, this.normal),
          flip ? 0.52 : -0.52,
        );
    }
    this.begin(
      {
        id: id === "catch" ? "chest" : id,
        from,
        to,
        angle: Math.atan2(this.normal.x, this.normal.z),
        flip,
      },
      false,
    );
  }

  begin(action, blend = true) {
    const { id, from, to, flip, timed = false } = action;
    if (blend) {
      this.players.forEach((pose, i) => copyPose(this.previous[i], pose));
      this.beforeBall.copy(this.ball);
    }
    const clip = this.lib.clips.get(id);
    const angle =
      action.angle ?? yaw(from, clip.group === "Passing" ? to : this.rim);
    let start = action.start ?? 0,
      end = clip.duration;
    if (this.live && clip.sections) {
      const options = clip.sections
        .slice(0, -1)
        .filter((s) => !this.repeats.includes(s));
      start = options[Math.floor(Math.random() * options.length)];
      end = clip.sections[clip.sections.indexOf(start) + 1];
      this.repeats = [start, this.repeats[0]];
    }
    const caught = blend && this.play.receiver;
    // A pivot shifts the hips without moving the player's spot on court.
    if (caught) this.spot = this.target;
    else if (!blend || !this.clip.loop) this.spot = action.spot ?? from;
    const set = clip.loop || id === "jumper" || clip.group === "Passing";
    this.plant = blend && set && (this.clip.loop || !!caught);
    if (caught && (clip.loop || id === "jumper")) {
      const side = caught.flip ? "toe_L" : "toe_R";
      const pivot = this.lib.point(
        new Vector3(),
        this.previous[this.owner],
        side,
      );
      const pose = take(this.lib, clip, from.clone(), angle, flip, start).at(
        start,
      );
      const nextToe = this.lib.point(new Vector3(), pose, side);
      from.add(pivot.sub(nextToe).setY(0));
    }

    const rotation = blend
      ? Math.acos(Math.cos(angle - this.play.passer.angle))
      : 0;
    this.play = makePlay(this.lib, {
      id,
      from,
      to,
      angle,
      flip,
      rim: this.rim,
      normal: this.normal,
      live: this.live,
      start,
      end,
    });
    if (action.early) this.play.shoot?.(-0.24);
    this.target = to;
    this.partner = this.play.receiver ?? receiveStance(to, from, this.rim);
    if (this.play.receiver)
      this.recovery = receiveStance(this.spot, to, this.rim);
    this.clock = start;
    this.timed = timed;
    this.showPartner = this.live || Boolean(this.play.receiver);
    const firstBounce =
      this.play.events.find((e) => e.type === "floor")?.time ?? Infinity;
    const turn = caught
      ? 0.3
      : clip.group === "Passing"
        ? 0.21 + 0.105 * smoothstep(rotation, 0.5, 1.45)
        : clip.release || id === "wrap"
          ? 0.17
          : 0.141;
    this.blendTime = blend ? Math.min(turn, firstBounce - start - 0.008) : 0;
    this.render();
  }

  // A command can arrive during the bounce. The outgoing hand finishes its
  // flight before the next gather, even if a frame spans both events.
  request(id, { flip, timed = false } = {}) {
    if (!this.live) this.reset();
    const clip = this.lib.clips.get(id);
    if (!clip?.ball || clip.receive) return;
    const action = { id, flip, timed: timed && clip.group === "Finishing" };
    const move = this.clip;
    if (move.release) {
      this.next = action;
      return;
    }
    const min = this.play.start + (move.loop ? 0 : 0.23);
    const now = this.clock;
    const beat = move.contacts?.find(([t]) => t >= Math.max(min, now - 0.036));
    const held =
      move.id === "102_29" ||
      ((move.id === "102_20" || move.id === "102_21") && now < 1.95);
    const cut = held ? now : Math.max(min, beat?.[0] ?? move.duration);
    if (cut <= now + 0.036) this.startAction(action);
    else {
      const rate = clamp((cut - now) / 0.21, 1, move.loop ? 1.55 : 1.22);
      this.next = { ...action, cut, rate };
    }
  }

  startAction(action) {
    const from = ground(this.players[this.owner].root);
    const to = this.play.receiver ? this.spot : this.target;
    const goal = ground(this.rim);
    const d = from.distanceTo(goal);
    const { id } = action;
    const clip = this.lib.clips.get(id);
    this.next = null;
    const flip =
      action.flip ?? (clip.loop && this.hand !== clip.contacts[0][1]);
    if (id === "layup" || id === "dunk") {
      const distance = id === "dunk" ? 2.34 : 3.32;
      if (d > distance + 0.57) {
        const run = this.lib.clips.get("102_05");
        const sample = take(
          this.lib,
          run,
          from.clone(),
          yaw(from, this.rim),
          flip,
        );
        let cut = 0.12;
        while (
          cut < run.duration &&
          ground(sample.at(cut).root).distanceTo(goal) > distance
        )
          cut += 1 / run.fps;
        this.begin({ id: run.id, from, to, flip });
        this.next = { ...action, cut };
        return;
      }
    }
    let start = 0;
    if (id === "dunk" || id === "layup") {
      const approach = take(
        this.lib,
        clip,
        from.clone(),
        yaw(from, this.rim),
        flip,
      );
      const reach = id === "dunk" ? 2.34 : 3.32;
      while (
        start < clip.release - 0.31 &&
        ground(approach.at(start).root).distanceTo(from) < reach - d - 0.06
      )
        start += 1 / clip.fps;
    }
    this.begin({ ...action, from, to, flip, start });
  }

  get meter() {
    if (!this.timed) return null;
    return clamp(
      (this.clock - this.play.start) / (this.play.cue - this.play.start),
      0,
      1.18,
    );
  }

  releaseShot() {
    if (this.next?.timed) {
      this.next.timed = false;
      this.next.early = true;
      return;
    }
    const { shoot, clip } = this.play;
    if (!this.timed || !shoot || this.clock >= clip.release) return;
    this.timed = false;
    shoot(clamp(this.clock - this.play.cue, -0.24, 0.16));
  }

  complete() {
    const { arrival, shoot, clip, flight } = this.play;
    if (arrival) this.owner = 1 - this.owner;
    if (shoot) {
      const result = {
        made: flight.score !== null,
        error: this.play.error,
        halfWindow: this.play.halfWindow,
      };
      const next = this.next;
      this.reset();
      this.result = result;
      if (next) this.startAction(next);
    } else {
      const next = this.next;
      this.startAction(
        next ?? { id: "idle", flip: clip.release ? false : this.hand === "L" },
      );
    }
  }

  advance(dt) {
    if (dt <= 0) return;
    while (dt > 1e-7) {
      const stop = Math.min(this.next?.cut ?? Infinity, this.play.end);
      const rate = this.next?.rate ?? 1;
      const step = Math.max(0, Math.min(stop - this.clock, dt * rate));
      const before = this.clock;
      this.clock += step;
      if (Math.abs(stop - this.clock) < 1e-7) this.clock = stop;
      dt -= step / rate;
      if (this.timed && this.clock >= this.clip.release) {
        this.play.shoot(0.16);
        this.timed = false;
      }
      this.render();
      if (this.onEvent)
        for (const e of this.play.events)
          if (e.time > before && e.time <= this.clock) this.onEvent(e.type);
      if (this.clock < stop - 1e-7) break;
      if (!this.live) break;
      if (this.next?.cut !== undefined) this.startAction(this.next);
      else if (this.clip.id === "idle" && !this.next) {
        const { passer } = this.play;
        this.begin(
          {
            id: "idle",
            from: ground(this.players[this.owner].root),
            to: this.target,
            spot: this.spot,
            angle: passer.angle,
            flip: passer.flip,
          },
          false,
        );
      } else this.complete();
    }
  }

  seek(time) {
    this.clock = this.play.start + clamp(time, 0, this.duration);
    this.render();
  }

  render() {
    const { passer, clip, flight, receiver, catchStart, arrival } = this.play;
    const a = this.players[this.owner],
      b = this.players[1 - this.owner];
    const t = this.clock;
    let motionTime = t;
    if (clip.landing && t > clip.landing) {
      // Match the recovery to the rebound without retiming the jump or release.
      const u = (t - clip.landing) / (this.play.end - clip.landing);
      motionTime = MathUtils.lerp(clip.landing, clip.duration, u);
    }
    passer.sample(a, motionTime);
    if (this.showPartner) {
      if (receiver && t > clip.release + 0.105) {
        this.lib.sample(
          this.reserve,
          this.ready,
          0.08,
          this.recovery.flip,
          this.spot,
          this.recovery.angle,
        );
        const recovery = smoothstep(t, clip.release + 0.105, this.play.end);
        this.step(a, this.reserve, recovery);
      }
      if (!receiver || t < catchStart + 0.17) {
        const wait =
          0.051 *
          (1 -
            Math.cos(
              clip.sections
                ? (Math.PI * 2 * this.time) / this.duration
                : 2.75 * t,
            ));
        this.lib.sample(
          b,
          this.ready,
          wait,
          this.partner.flip,
          this.target,
          this.partner.angle,
        );
      }
      if (receiver && t >= catchStart) {
        const dt = t - catchStart;
        if (dt < 0.17) copyPose(this.reserve, b);
        receiver.sample(b, dt);
        if (dt < 0.17) blendPose(b, this.reserve, 1 - smoothstep(dt, 0, 0.17));
      }
    }
    if (!flight || t < clip.release) this.ball.copy(a.ball);
    else if (receiver && t >= arrival) this.ball.copy(b.ball);
    else flight.sample(this.ball, t - clip.release);
    const elapsed = t - this.play.start;
    if (elapsed < this.blendTime) {
      const amount = 1 - smoothstep(elapsed, 0, this.blendTime);
      this.transition(
        a,
        this.previous[this.owner],
        this.ball,
        this.beforeBall,
        amount,
        this.plant ? this.step : blendPose,
      );
      if (this.showPartner) blendPose(b, this.previous[1 - this.owner], amount);
    }
  }
}
