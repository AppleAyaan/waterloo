import { actors, dyes, actorId } from "./appearance.js";
import { cleanName } from "./session.js";

const arrow = (d) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function startScreen({ name, look }, change, done) {
  const form = document.createElement("form");
  form.id = "start";
  form.innerHTML = `
    <input id="player-name" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name" aria-label="Your name">
    <div class="pick"><span>Character</span><button type="button" aria-label="Previous character">${arrow("M15 5l-7 7 7 7")}</button><output></output><button type="button" aria-label="Next character">${arrow("M9 5l7 7-7 7")}</button></div>
    <div class="pick"><span>Colour</span><button type="button" aria-label="Previous colour">${arrow("M15 5l-7 7 7 7")}</button><output></output><button type="button" aria-label="Next colour">${arrow("M9 5l7 7-7 7")}</button></div>
    <button class="gold" type="submit">Play</button>`;
  document.body.append(form);
  const input = form.querySelector("input"),
    play = form.querySelector(".gold"),
    [who, tone] = form.querySelectorAll("output"),
    [lastWho, nextWho, lastTone, nextTone] =
      form.querySelectorAll(".pick button");
  let id = actorId(look),
    dye = look % dyes;
  input.value = name;
  function show() {
    who.textContent = id + 1 + " / " + actors.length;
    tone.textContent = dye + 1 + " / " + dyes;
    change(id * dyes + dye);
  }
  const step = (n, by, size) => (n + by + size) % size;
  lastWho.onclick = () => ((id = step(id, -1, actors.length)), show());
  nextWho.onclick = () => ((id = step(id, 1, actors.length)), show());
  lastTone.onclick = () => ((dye = step(dye, -1, dyes)), show());
  nextTone.onclick = () => ((dye = step(dye, 1, dyes)), show());
  const valid = () => (play.disabled = !cleanName(input.value));
  input.oninput = valid;
  form.onsubmit = (e) => {
    e.preventDefault();
    const chosen = cleanName(input.value);
    if (!chosen) return;
    input.blur();
    form.remove();
    done(chosen, id * dyes + dye);
  };
  show();
  valid();
  input.focus();
}
