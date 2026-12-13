import { validLook } from "./appearance.js";
// A private room is addressed by an unlisted 128-bit invite. The public room
// is split into numbered shards. The server assigns the slot. Players choose
// a display name: letters, digits, spaces and . _ ' - only. No chat or accounts.
export const roomKey = /^[0-9a-f]{32}$/;
export const publicKey = /^public-([0-9]|[1-5][0-9]|6[0-3])$/;
export const publicRoom = (shard) => "public-" + shard;
export const roomCapacity = (key) => (publicKey.test(key) ? 100 : 8);
export const sightRange = 90;
export const playerNames = [
  "Maple",
  "Spruce",
  "Goose",
  "Birch",
  "Pine",
  "Cedar",
  "Elm",
  "Willow",
];
export function cleanName(value) {
  const name = String(value ?? "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
  return /^[\p{L}\p{M}\p{N} ._'-]{1,16}$/u.test(name) ? name : "";
}
export function playerName(id) {
  const base = playerNames[id % playerNames.length];
  return id < playerNames.length
    ? base
    : base + " " + (Math.floor(id / playerNames.length) + 1);
}
export function inSight(a, b) {
  return (
    !!a &&
    !!b &&
    a[0] === b[0] &&
    Math.hypot(a[1] - b[1], a[2] - b[2]) <= sightRange
  );
}
export const states = [
  "idle",
  "walk",
  "run",
  "mount",
  "ride",
  "brake",
  "coast",
  "dismount",
  "jump",
  "down",
  "vault",
];
const round = (x) => Math.round(x * 1000) / 1000;
export function snapshot(p, zone) {
  return [
    zone,
    round(p.x),
    round(p.z),
    round(p.angle % (Math.PI * 2)),
    states.indexOf(p.state),
    round(Math.min(p.speed, 14)),
    round(p.ride),
    round(p.lean),
    p.waving > 0 ? 1 : 0,
    round(p.y ?? 0),
    p.appearance ?? 0,
  ];
}
export function validSnapshot(s) {
  return (
    Array.isArray(s) &&
    (s.length === 9 ||
      ((s.length === 10 || (s.length === 11 && validLook(s[10]))) &&
        s[9] >= -20 &&
        s[9] <= 98)) &&
    typeof s[0] === "string" &&
    /^[A-Za-z0-9_-]{1,20}$/.test(s[0]) &&
    s.slice(1).every(Number.isFinite) &&
    Math.abs(s[1]) <= 970 &&
    Math.abs(s[2]) <= 970 &&
    Math.abs(s[3]) <= 6.284 &&
    Number.isInteger(s[4]) &&
    !!states[s[4]] &&
    s[5] >= 0 &&
    s[5] <= 14 &&
    s[6] >= 0 &&
    s[6] <= 1 &&
    Math.abs(s[7]) <= 1 &&
    (s[8] === 1 || s[8] === 0)
  );
}

// The server supplies the sender's last accepted pose, never a second
// position in the request. Clients also check reach against their own jamb.
export function validDoorRequest(event, state) {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "open" &&
    typeof event[1] === "string" &&
    /^-?\d{1,6}\/-?\d{1,6}\/-?\d{1,5}\/\d{1,2}$/.test(event[1]) &&
    validSnapshot(state) &&
    state[0] === "world" &&
    state[4] < 3 &&
    state[6] === 0
  );
}

// Only broadcast the sender's animation. A client cannot name another
// participant or apply a reaction to one through this packet.
export function validGesture(event, state) {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "gesture" &&
    [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].includes(event[1]) &&
    validSnapshot(state) &&
    state[4] < 3 &&
    state[6] === 0
  );
}
