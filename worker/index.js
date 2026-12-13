import { DurableObject } from "cloudflare:workers";
import {
  roomKey,
  publicKey,
  roomCapacity,
  inSight,
  cleanName,
  playerName,
  validSnapshot,
  validDoorRequest,
  validGesture,
  carOf,
  nearest,
  relayTick,
} from "../src/session.js";
export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/session")
      return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, { status: 426 });
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const key = url.searchParams.get("room") || "";
    if (!roomKey.test(key) && !publicKey.test(key))
      return new Response(null, { status: 400 });
    return ctx.exports.CampusRoom.getByName(key).fetch(request);
  },
};
export class CampusRoom extends DurableObject {
  clients = new Map();
  key = "";
  listed = 0;
  waiting = false;
  timer = null;
  constructor(ctx, env) {
    super(ctx, env);
    for (const ws of ctx.getWebSockets()) {
      const { id, state, key, name } = ws.deserializeAttachment();
      this.key = key;
      this.clients.set(ws, client(id, state, name));
    }
    // After a wake, assume each client still shows everyone in sight. The
    // next relay sends them fresh states and drops the extras.
    for (const a of this.clients.values())
      for (const b of this.clients.values())
        if (a !== b && b.state && this.near(a, b)) a.known.set(b.id, -1);
  }
  near(a, b) {
    return !publicKey.test(this.key) || inSight(a.state, b.state);
  }
  post(target, message) {
    if (target.readyState !== 1) return;
    try {
      target.send(
        typeof message === "string" ? message : JSON.stringify(message),
      );
    } catch {
      target.close(1011, "Connection lost");
    }
  }
  census() {
    const message = JSON.stringify(["count", this.clients.size]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  // Public rooms only relay nearby players. Everyone still gets a coarse
  // list of where the rest are, for the map.
  roster(now) {
    if (!publicKey.test(this.key)) return;
    if (now - this.listed < 2000) {
      if (!this.waiting) {
        this.waiting = true;
        this.ctx.storage.setAlarm(this.listed + 2000);
      }
      return;
    }
    this.listed = now;
    const list = [];
    for (const { id, state, name } of this.clients.values())
      if (state)
        list.push([
          id,
          state[0],
          Math.round(state[1]),
          Math.round(state[2]),
          name,
        ]);
    const message = JSON.stringify(["where", list]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  alarm() {
    this.waiting = false;
    this.roster(Date.now());
  }
  // Where drivers left cars in this room, for everyone and for late joiners.
  park(state) {
    const packet = [state[11], state[1], state[2], state[3], state[9]];
    this.ctx.storage.put("car:" + state[11], packet);
    const message = JSON.stringify(["park", packet]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  async fetch(request) {
    const url = new URL(request.url);
    this.key = url.searchParams.get("room");
    const pair = new WebSocketPair(),
      ws = pair[1];
    const used = new Set(Array.from(this.clients.values(), (c) => c.id));
    let id = 0;
    while (used.has(id)) id++;
    if (id >= roomCapacity(this.key)) {
      ws.accept();
      ws.close(4001, "Room full");
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    const name = cleanName(url.searchParams.get("name")) || playerName(id);
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ id, state: null, key: this.key, name });
    this.clients.set(ws, client(id, null, name));
    ws.send(JSON.stringify(["hello", id, Date.now(), name]));
    const parked = await this.ctx.storage.list({ prefix: "car:" });
    if (parked.size) this.post(ws, ["parked", [...parked.values()]]);
    this.census();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  watchers(source, peer) {
    return Array.from(this.clients).filter(
      ([target, other]) => target !== source && other.known.has(peer.id),
    );
  }
  schedule() {
    this.timer ??= setTimeout(() => this.relay(), relayTick);
  }
  // Moves are merged and sent once a tick, one frame per client, so a full
  // shard costs one send per player per tick instead of one per pair.
  relay() {
    this.timer = null;
    const live = [];
    for (const [ws, peer] of this.clients) {
      if (!peer.state) continue;
      live.push(peer);
      if (!peer.dirty) continue;
      peer.dirty = false;
      ws.serializeAttachment({
        id: peer.id,
        state: peer.state,
        key: this.key,
        name: peer.name,
      });
    }
    const crowd = publicKey.test(this.key);
    for (const [target, me] of this.clients) {
      if (!me.state) continue;
      const shown = crowd
        ? nearest(me, live)
        : live.filter((other) => other !== me);
      const parts = [],
        keep = new Set();
      for (const other of shown) {
        keep.add(other.id);
        const sent = me.known.get(other.id);
        if (sent === other.version) continue;
        other.packed ||= JSON.stringify(other.state);
        parts.push(
          sent === undefined
            ? `[${other.id},${other.packed},${JSON.stringify(other.name)}]`
            : `[${other.id},${other.packed}]`,
        );
        me.known.set(other.id, other.version);
      }
      for (const id of me.known.keys())
        if (!keep.has(id)) {
          me.known.delete(id);
          parts.push(`["gone",${id}]`);
        }
      if (parts.length) this.post(target, "[" + parts.join(",") + "]");
    }
  }
  webSocketMessage(ws, message) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const now = Date.now();
    peer.credit = Math.min(20, peer.credit + (now - peer.time) * 0.018) - 1;
    peer.time = now;
    if (typeof message !== "string" || message.length > 180) {
      ws.close(1008, "Invalid packet");
      return;
    }
    // A stalled connection can deliver a burst. Drop the excess and close
    // only a client that keeps flooding.
    if (peer.credit < 0) {
      if (peer.credit < -120) ws.close(1008, "Too many packets");
      return;
    }
    let state;
    try {
      state = JSON.parse(message);
    } catch {}
    if (validGesture(state, peer.state)) {
      const hand = state[1];
      const key = Math.abs(hand) === 2 ? "reaction" : "swing";
      if (now - (peer[key] ?? 0) > 520) {
        peer[key] = now;
        const out = JSON.stringify(["gesture", [peer.id, hand]]);
        for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      }
      return;
    }
    if (validDoorRequest(state, peer.state)) {
      const out = JSON.stringify(["open", [state[1], peer.state]]);
      for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      return;
    }
    if (!validSnapshot(state)) {
      ws.close(1008, "Invalid state");
      return;
    }
    const car = carOf(peer.state);
    if (car >= 0 && carOf(state) !== car) this.park(peer.state);
    peer.state = state;
    peer.version++;
    peer.packed = "";
    peer.dirty = true;
    this.schedule();
    this.roster(now);
  }
  webSocketClose(ws) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const message = JSON.stringify([peer.id, null]);
    for (const [target, other] of this.watchers(ws, peer)) {
      other.known.delete(peer.id);
      this.post(target, message);
    }
    this.clients.delete(ws);
    if (carOf(peer.state) >= 0) this.park(peer.state);
    if (!this.clients.size) this.ctx.storage.deleteAll();
    else this.schedule();
    this.census();
  }
  webSocketError(ws) {
    this.webSocketClose(ws);
  }
}
function client(id, state, name) {
  return {
    id,
    state,
    name,
    known: new Map(),
    version: 0,
    packed: "",
    dirty: false,
    credit: 20,
    time: Date.now(),
  };
}
