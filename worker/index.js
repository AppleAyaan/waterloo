import { DurableObject } from "cloudflare:workers";
import {
  roomKey,
  playerNames,
  validSnapshot,
  validDoorRequest,
  validGesture,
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
    if (!roomKey.test(key)) return new Response(null, { status: 400 });
    return ctx.exports.CampusRoom.getByName(key).fetch(request);
  },
};
export class CampusRoom extends DurableObject {
  clients = new Map();
  constructor(ctx, env) {
    super(ctx, env);
    for (const ws of ctx.getWebSockets()) {
      const { id, state } = ws.deserializeAttachment();
      this.clients.set(ws, { id, state, credit: 20, time: Date.now() });
    }
  }
  fetch() {
    const pair = new WebSocketPair(),
      ws = pair[1];
    const used = new Set(Array.from(this.clients.values(), (c) => c.id));
    const id = playerNames.findIndex((_, i) => !used.has(i));
    if (id < 0) {
      ws.accept();
      ws.close(4001, "Room full");
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ id, state: null });
    this.clients.set(ws, { id, state: null, credit: 20, time: Date.now() });
    ws.send(JSON.stringify(["hello", id, Date.now()]));
    for (const peer of this.clients.values())
      if (peer.state) ws.send(JSON.stringify([peer.id, peer.state]));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  sendOthers(source, id, state) {
    const msg = JSON.stringify([id, state]);
    for (const target of this.clients.keys())
      if (target !== source && target.readyState === 1) {
        try {
          target.send(msg);
        } catch {
          target.close(1011, "Connection lost");
        }
      }
  }
  webSocketMessage(ws, message) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const now = Date.now();
    peer.credit = Math.min(20, peer.credit + (now - peer.time) * 0.018) - 1;
    peer.time = now;
    if (
      peer.credit < 0 ||
      typeof message !== "string" ||
      message.length > 180
    ) {
      ws.close(1008, "Invalid packet");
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
        this.sendOthers(ws, "gesture", [peer.id, hand]);
      }
      return;
    }
    if (validDoorRequest(state, peer.state)) {
      this.sendOthers(ws, "open", [state[1], peer.state]);
      return;
    }
    if (!validSnapshot(state)) {
      ws.close(1008, "Invalid state");
      return;
    }
    peer.state = state;
    ws.serializeAttachment({ id: peer.id, state });
    this.sendOthers(ws, peer.id, state);
  }
  webSocketClose(ws) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    this.clients.delete(ws);
    this.sendOthers(ws, peer.id, null);
  }
  webSocketError(ws) {
    this.webSocketClose(ws);
  }
}
