import {
  actors,
  dyes,
  actorId,
  appearance,
  outfitId,
  randomLook,
  fabrics,
  hairColours,
  hairId,
  naturalHair,
  outerwear,
} from "./appearance.js";
import { cleanName } from "./session.js";
import { studio } from "./studio.js";
import "./start.css";

const icon = (d) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const swatches = (palette) =>
  palette
    .map(
      ([label, colour]) => `
        <button type="button" aria-label="${label}" title="${label}" style="--swatch:${colour ?? "transparent"}">
          ${icon("M5 12l5 5L20 7")}
        </button>`,
    )
    .join("");

export function startScreen({ name, look }, game, done) {
  const form = document.createElement("form");
  form.id = "start";
  form.innerHTML = `
    <div class="settings">
      <div class="sheet">
        <div class="word">University of Waterloo</div>
        <h2>Create your character</h2>
        <label for="player-name">Display name</label>
        <input id="player-name" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name" aria-describedby="name-hint" required>
        <small id="name-hint" aria-live="polite">Visible to other players</small>
        <fieldset>
          <legend>Character <output></output></legend>
          <div class="portraits">${actors
            .map(
              (_, i) => `
            <button type="button" aria-label="Character ${i + 1}">
              ${i + 1}<canvas width="160" height="160" hidden></canvas>
            </button>`,
            )
            .join("")}</div>
        </fieldset>
        <div class="outfits">
          <label for="outfit">Outfit</label>
          <button type="button" aria-label="Previous outfit">${icon("M15 5l-7 7 7 7")}</button>
          <select id="outfit">${outerwear.map((item) => `<option>${item.name}</option>`).join("")}</select>
          <button type="button" aria-label="Next outfit">${icon("M9 5l7 7-7 7")}</button>
        </div>
        <fieldset aria-label="Colours">
          <div class="palette">
            <button type="button" aria-controls="fabric-colours" aria-pressed="true">Outfit colour</button>
            <button type="button" aria-controls="hair-colours" aria-pressed="false">Hair colour</button>
            <output></output>
          </div>
          <div class="swatches" id="fabric-colours">${swatches(fabrics)}</div>
          <div class="swatches" id="hair-colours" hidden>${swatches(hairColours)}</div>
        </fieldset>
        <div class="actions">
          <button type="button" aria-label="Randomize character" title="Randomize character">${icon("M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5m4-5C15 8 16 6 18 6h3m-3-3 3 3-3 3")}</button>
          <button class="gold" type="submit">Play ${icon("M4 12h16m-6-6 6 6-6 6")}</button>
        </div>
      </div>
    </div>
    <div class="stage">
      <div class="turntable">
        <button type="button" aria-label="Rotate left">${icon("M9 5l-7 7 7 7M3 12h10a7 7 0 0 1 7 7")}</button>
        <button type="button" aria-label="Close-up" aria-pressed="false">${icon("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6m-3-3v6")}</button>
        <button type="button" aria-label="Rotate right">${icon("M15 5l7 7-7 7m6-7h-10a7 7 0 0 0-7 7")}</button>
      </div>
      <span role="status" hidden>Loading character…</span>
    </div>`;
  document.body.classList.add("choosing");
  document.body.append(form);
  const input = form.querySelector("input"),
    hint = form.querySelector("small"),
    [who, tone] = form.querySelectorAll("output"),
    characters = form.querySelectorAll(".portraits button"),
    outfit = form.querySelector("select"),
    [prev, next] = form.querySelectorAll(".outfits button"),
    [fabricTab, hairTab] = form.querySelectorAll(".palette button"),
    [clothing, hair] = form.querySelectorAll(".swatches"),
    colours = clothing.querySelectorAll("button"),
    shades = hair.querySelectorAll("button"),
    [shuffle, play] = form.querySelectorAll(".actions button"),
    [left, zoom, right] = form.querySelectorAll(".turntable button"),
    stage = form.querySelector(".stage"),
    loading = stage.querySelector("span"),
    preview = studio(game, stage, form.querySelectorAll("canvas"));
  input.value = name;
  function validate() {
    const invalid = !cleanName(input.value);
    input.setAttribute("aria-invalid", invalid && !!input.value);
    hint.textContent =
      invalid && input.value
        ? "Use letters, numbers, spaces or . _ ' -"
        : "Visible to other players";
    play.disabled = invalid || !loading.hidden;
  }
  let waiting;
  function showColour() {
    tone.textContent = hair.hidden
      ? fabrics[look % dyes][0]
      : hairColours[hairId(look)][0];
  }
  function select(next) {
    look = next;
    const id = actorId(look),
      dye = look % dyes;
    who.textContent = id + 1 + " / " + actors.length;
    outfit.selectedIndex = outfitId(look);
    showColour();
    colours[0].style.setProperty(
      "--swatch",
      outerwear[outfit.selectedIndex].colour,
    );
    shades[0].style.setProperty("--swatch", naturalHair[id].colour);
    characters.forEach((el, i) => el.setAttribute("aria-pressed", i === id));
    colours.forEach((el, i) => el.setAttribute("aria-pressed", i === dye));
    shades.forEach((el, i) =>
      el.setAttribute("aria-pressed", i === hairId(look)),
    );
    loading.hidden = game.cast.available(look);
    waiting = 0;
    loading.textContent = "Loading character…";
    validate();
  }
  function change({
    actor = actorId(look),
    style = outfitId(look),
    dye = look % dyes,
    shade = hairId(look),
  }) {
    select(appearance(actor, style, dye, shade));
  }
  characters.forEach((el, actor) => (el.onclick = () => change({ actor })));
  colours.forEach((el, dye) => (el.onclick = () => change({ dye })));
  shades.forEach((el, shade) => (el.onclick = () => change({ shade })));
  const dress = (i) =>
    change({ style: (i + outerwear.length) % outerwear.length });
  prev.onclick = () => dress(outfit.selectedIndex - 1);
  next.onclick = () => dress(outfit.selectedIndex + 1);
  outfit.onchange = () => dress(outfit.selectedIndex);
  shuffle.onclick = () => select(randomLook(look));
  left.onclick = () => preview.turn(-Math.PI / 4);
  right.onclick = () => preview.turn(Math.PI / 4);
  function setZoom(close) {
    preview.zoom(close);
    zoom.setAttribute("aria-pressed", close);
    zoom.innerHTML = icon(
      "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6" +
        (close ? "" : "m-3-3v6"),
    );
  }
  zoom.onclick = () => setZoom(zoom.getAttribute("aria-pressed") !== "true");
  function palette(showHair) {
    hair.hidden = !showHair;
    clothing.hidden = showHair;
    fabricTab.setAttribute("aria-pressed", !showHair);
    hairTab.setAttribute("aria-pressed", showHair);
    showColour();
    setZoom(showHair);
  }
  fabricTab.onclick = () => palette(false);
  hairTab.onclick = () => palette(true);
  let lastX;
  stage.onpointerdown = (e) => {
    if (e.target !== stage || !e.isPrimary) return;
    stage.setPointerCapture(e.pointerId);
    lastX = e.clientX;
  };
  stage.onpointermove = (e) => {
    if (!stage.hasPointerCapture(e.pointerId)) return;
    preview.turn((e.clientX - lastX) * 0.015);
    lastX = e.clientX;
  };
  input.oninput = validate;
  form.onsubmit = (e) => {
    e.preventDefault();
    const chosen = cleanName(input.value);
    if (!chosen || play.disabled) return;
    game.avatar.detail(0, look);
    preview.dispose();
    form.remove();
    document.body.classList.remove("choosing");
    done(chosen, look);
  };
  select(look);
  if (matchMedia("(pointer: fine)").matches) input.focus();
  return (dt) => {
    if (!loading.hidden) {
      if (game.cast.available(look)) {
        loading.hidden = true;
        validate();
      } else {
        waiting += dt;
        if (waiting > 8 && waiting - dt <= 8)
          loading.textContent =
            "Still loading. Try another character or outfit.";
      }
    }
    preview.draw(dt, look);
  };
}
