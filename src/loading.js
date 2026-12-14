// The first screen. It starts the campus download before the game's own
// module graph arrives, then draws the map from that data while the
// rest loads. Buildings light up outward from the Davis Centre as the
// load moves forward.
import { asset } from "./asset.js";
import "./loading.css";

const root = document.getElementById("loading");
const SVG = "http://www.w3.org/2000/svg";
const START = [212.9, -93.4]; // Davis Centre, where new players arrive
const VIEW = 1180; // metres across the shorter side of the screen
const ROADS = new Set([
  "secondary",
  "tertiary",
  "tertiary_link",
  "residential",
  "unclassified",
]);
const TIPS = [
  "<kbd>WASD</kbd> to walk, <kbd>Shift</kbd> to run outdoors",
  "Find a Lime by the Davis Centre and press <kbd>F</kbd> to ride",
  "Press <kbd>M</kbd> to open the map and travel to a landmark",
  "Lunch is at Lazeez in University Plaza",
  "Press <kbd>/</kbd> or <kbd>T</kbd> to chat with people nearby",
  "Find a parked sedan in Lot B and press <kbd>F</kbd> to drive",
  "Take the elevator in Dana Porter to any public floor",
  "Press <kbd>G</kbd> to wave at a passing student",
];

// The game reuses this request instead of fetching campus.json again.
export const campusData = fetch(asset("/campus.json")).then((r) => {
  if (!r.ok) throw new Error("campus.json " + r.status);
  return r.json();
});

const $ = (selector) => root.querySelector(selector);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let reported = 0.03,
  target = reported,
  shown = 0,
  label = "",
  buildings = [],
  lit = 0,
  frame = 0,
  ended = false;

campusData.then(drawMap, () => {});
rotateTips();
frame = requestAnimationFrame(tick);

// Move the bar to `value` (0–1) and name what the game is doing. With
// `paint`, resolve after the browser has shown it, so a long block of
// synchronous work that follows doesn't hide the new label.
export function loadingStage(value, text, paint) {
  reported = Math.max(reported, Math.min(value, 1));
  target = Math.max(target, reported);
  if (text && text !== label) {
    label = text;
    $(".stage").textContent = text + (value < 1 ? "…" : "");
  }
  if (!paint) return;
  // Heavy work follows, and the animation loop won't run during it.
  shown = Math.max(shown, target - 0.06);
  draw();
  return new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
}

// Fill the bar, light the whole map and fade out. Resolves once removed.
export function loadingDone() {
  if (ended) return Promise.resolve();
  ended = true;
  loadingStage(1, "Ready");
  // The game's first frames block the main thread, so draw the end state
  // now rather than waiting for the animation loop to catch up.
  shown = 1;
  draw();
  root.classList.add("ready");
  return new Promise((done) =>
    setTimeout(
      () => {
        root.classList.add("leaving");
        setTimeout(
          () => {
            cancelAnimationFrame(frame);
            root.remove();
            done();
          },
          still ? 0 : 650,
        );
      },
      still ? 0 : 250,
    ),
  );
}

export function loadingFailed(message) {
  ended = true;
  root.classList.add("failed");
  $(".stage").textContent = message;
}

function tick() {
  // Creep forward so a long step never looks frozen, but stay within
  // ten points of what the game has actually reported.
  if (!ended) {
    const cap = Math.min(reported + 0.1, 0.96);
    if (target < cap) target += (cap - target) * 0.0025;
  }
  shown += (target - shown) * (still ? 1 : ended ? 0.2 : 0.08);
  if (Math.abs(target - shown) < 0.0005) shown = target;
  draw();
  frame = requestAnimationFrame(tick);
}

function draw() {
  const percent = Math.floor(shown * 100);
  $(".bar i").style.transform = `scaleX(${shown})`;
  $(".percent b").textContent = percent;
  root.setAttribute("aria-valuenow", percent);
  const want = Math.round(shown * buildings.length);
  while (lit < want) buildings[lit++].classList.add("on");
}

function drawMap(data) {
  const svg = document.createElementNS(SVG, "svg");
  const half = VIEW / 2;
  svg.setAttribute(
    "viewBox",
    `${START[0] - half} ${START[1] - half} ${VIEW} ${VIEW}`,
  );
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.setAttribute("aria-hidden", "true");

  const layer = (name) => svg.appendChild(group(name));
  const water = layer("water"),
    lots = layer("lots"),
    walks = layer("walks"),
    roads = layer("roads"),
    rail = layer("rail"),
    blocks = layer("blocks");

  for (const ring of data.water ?? []) water.append(shape(ring, true));
  for (const ring of data.lots ?? []) lots.append(shape(ring, true));
  for (const [kind, line] of data.paths ?? [])
    (ROADS.has(kind) ? roads : walks).append(shape(line, false));
  for (const line of data.rail ?? []) rail.append(shape(line, false));

  const near = ([x, z]) => Math.hypot(x - START[0], z - START[1]);
  buildings = (data.buildings ?? [])
    .map(([code, , , , ring]) => {
      const el = shape(ring, true);
      if (code === "DC") el.classList.add("home");
      return [near(centre(ring)), el];
    })
    .sort((a, b) => a[0] - b[0])
    .map(([, el]) => el);
  blocks.append(...buildings);

  const pin = group("pin");
  pin.setAttribute("transform", `translate(${START[0]} ${START[1]})`);
  pin.innerHTML = `<circle class="pulse" r="9"/><circle r="5"/>`;
  svg.append(pin);

  $(".map").append(svg);
  requestAnimationFrame(() => root.classList.add("drawn"));
}

function group(name) {
  const g = document.createElementNS(SVG, "g");
  g.setAttribute("class", name);
  return g;
}

function shape(points, closed) {
  const el = document.createElementNS(SVG, closed ? "polygon" : "polyline");
  el.setAttribute("points", points.map(([x, z]) => x + "," + z).join(" "));
  if (!closed) el.setAttribute("pathLength", "1");
  return el;
}

function centre(ring) {
  let x = 0,
    z = 0;
  for (const p of ring) ((x += p[0]), (z += p[1]));
  return [x / ring.length, z / ring.length];
}

function rotateTips() {
  const tip = $(".tip span");
  let n = Math.floor(Math.random() * TIPS.length);
  const show = () => {
    tip.classList.remove("in");
    setTimeout(
      () => {
        tip.innerHTML = TIPS[n++ % TIPS.length];
        tip.classList.add("in");
      },
      still ? 0 : 300,
    );
  };
  show();
  const timer = setInterval(
    () => (root.isConnected ? show() : clearInterval(timer)),
    4800,
  );
}
