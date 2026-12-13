import { customLook, traitsOf, outerwear } from "./appearance.js";
import { choices, initial, shuffle, swatches } from "./traits.js";
import { cleanName } from "./session.js";
import { studio } from "./studio.js";
import "./start.css";

const paths = {
  shuffle:
    "M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5m4-5C15 8 16 6 18 6h3m-3-3 3 3-3 3",
  reset: "M4 10a8.5 8.5 0 1 1 .7 6M4 4v6h6",
  next: "m9 5 7 7-7 7",
  prev: "m15 5-7 7 7 7",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  left: "m9 6-6 6 6 6M3 12h11a7 7 0 0 1 7 7",
  right: "m15 6 6 6-6 6M21 12H10a7 7 0 0 0-7 7",
  closer: "M16 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7M6 9h6m-3-3v6",
  wider: "M16 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7M6 9h6",
  check: "m4 12 5 5 11-11",
  body: "M15.5 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 21l-1-5c0-2 3-3.5 6-4h4c3 .5 6 2 6 4l-1 5M8 17v4m8-4v4",
  face: "M7 3H3v4m14-4h4v4M3 17v4h4m14-4v4h-4M8 10v1m8-1v1M9 15q3 3 6 0",
  hair: "M10 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0m11 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 15.5 20 3M4 3l11 12.5",
  outfit: "m8 3-6 3 2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const action = (id, label, symbol = id) =>
  `<button type="button" data-action="${id}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
const sections = [
  ["Body", 1, ["sex", "build", "face", "shape", "skin", "complexion"]],
  ["Face", 2, ["eyes", "iris", "nose", "jaw", "lips", "lipColour"]],
  ["Hair", 2, ["hair", "shade", "brow", "beard", "glasses"]],
  ["Outfit", 0, ["outfit", "fabric", "pants", "shoes"]],
];
const labels = {
  build: "Build",
  face: "Face preset",
  shape: "Face shape",
  skin: "Skin tone",
  complexion: "Complexion",
  eyes: "Eye shape",
  iris: "Eye colour",
  nose: "Nose",
  jaw: "Jaw",
  lips: "Lips",
  lipColour: "Lip colour",
  hair: "Hairstyle",
  shade: "Hair colour",
  brow: "Eyebrows",
  beard: "Facial hair",
  glasses: "Eyewear",
  outfit: "Outfit",
  fabric: "Top colour",
  pants: "Trouser colour",
  shoes: "Shoe colour",
};

function field(key) {
  const label = labels[key],
    list = choices[key];
  if (key === "sex")
    return `<div class="trait sex" role="group" aria-label="Sex"><span>Sex</span>
    <div>${list.map((name, i) => `<button type="button" data-trait="sex" data-index="${i}">${name}</button>`).join("")}</div></div>`;
  if (swatches[key]) {
    const cols = list.length > 10 ? 7 : list.length;
    const showNames = key !== "skin";
    const output = showNames ? `<output id="${key}-name"></output>` : "";
    const buttons = swatches[key].map(([name, hex], i) => {
      const title = showNames ? ` title="${name}"` : "";
      return `<button type="button" data-trait="${key}" data-index="${i}" aria-label="${name}"${title} style="--tone:${hex || "var(--original)"}">${icon("check")}</button>`;
    });
    return `<div class="colour" role="group" aria-label="${label}"><div>${label}${output}</div>
    <div class="samples" style="--cols:${cols}">${buttons.join("")}</div></div>`;
  }
  return `<div class="trait">
   <label for="${key}">${label}</label>
   <div class="stepper">
     ${action("prev", "Previous " + label.toLowerCase())}
     <select id="${key}">${list.map((name, i) => `<option value="${i}">${name}</option>`).join("")}</select>
     ${action("next", "Next " + label.toLowerCase())}
   </div>
 </div>`;
}

export function startScreen({ name, look }, game, done) {
  const form = document.createElement("form");
  form.id = "start";
  form.innerHTML = `
   <div class="stage">
     <div class="word">University of Waterloo</div>
     <div class="tools">${action("reset", "Reset appearance")}${action("shuffle", "Randomize character")}</div>
     <div class="turntable">
       ${action("left", "Rotate left")}${action("right", "Rotate right")}
       <i></i>${action("wider", "Zoom out")}${action("closer", "Zoom in")}
     </div>
     <span role="status" hidden>Loading character…</span>
   </div>
   <div class="settings">
    <h2>Create character</h2>
    <div class="tabs" role="tablist" aria-label="Character settings">${sections
      .map(
        ([name], i) => `
       <button type="button" role="tab" id="tab-${i}" aria-controls="page-${i}">${icon(name.toLowerCase())}${name}</button>`,
      )
      .join("")}</div>
    <div class="fields">
      ${sections.map(([, , fields], i) => `<div class="trait-page" role="tabpanel" id="page-${i}" aria-labelledby="tab-${i}" hidden>${fields.map(field).join("")}</div>`).join("")}
    </div>
    <div class="join">
      <div class="pack" hidden>Some character options couldn’t load. <button type="button">Retry</button></div>
      <label for="player-name">Display name <small id="name-hint" aria-live="polite"></small></label>
      <input id="player-name" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name" aria-describedby="name-hint" required>
      <button class="gold" type="submit">Play ${icon("arrow")}</button>
    </div>
   </div>`;
  document.body.classList.add("choosing");
  document.body.append(form);
  const find = (s) => form.querySelector(s);
  const all = (s) => [...form.querySelectorAll(s)];
  const input = find("input"),
    hint = find("small"),
    play = find("button[type=submit]");
  const stage = find(".stage"),
    loading = find("[role=status]"),
    warning = find(".pack");
  const tabs = all("[role=tab]"),
    panels = all("[role=tabpanel]");
  const preview = studio(game, stage);
  const original = traitsOf(look);
  const startingLook = look === customLook(initial);
  const edited = new Set();
  let current = { ...original },
    wait = 0,
    level = 1;
  input.value = name;
  function availableFields() {
    const basic = !game.cast.detailed;
    warning.hidden = !basic;
    tool("shuffle").hidden = basic;
    const supported = (key) =>
      !basic || ["sex", "outfit", "fabric"].includes(key);
    sections.forEach(([, , fields], i) => {
      tabs[i].hidden = !fields.some(supported);
      fields.forEach((key, j) => {
        panels[i].children[j].hidden = !supported(key);
      });
    });
  }
  find(".pack button").onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      await game.cast.retryPortrait();
      availableFields();
    } catch {
      b.textContent = "Try again";
    } finally {
      b.disabled = false;
    }
  };
  function validate() {
    const invalid = !cleanName(input.value);
    input.setAttribute("aria-invalid", invalid && !!input.value);
    hint.textContent =
      invalid && input.value
        ? "Use letters, numbers, spaces or . _ ' -"
        : "Visible to other players";
    play.disabled = invalid || !loading.hidden;
  }
  function update() {
    look = customLook(current);
    for (const el of all("select")) el.selectedIndex = current[el.id];
    for (const el of all("[data-trait]"))
      el.setAttribute(
        "aria-pressed",
        Number(el.dataset.index) === current[el.dataset.trait],
      );
    for (const [key, palette] of Object.entries(swatches)) {
      const value = current[key];
      const output = find("#" + key + "-name");
      if (output) output.textContent = palette[value][0];
      const colours = {
        fabric: outerwear[current.outfit].colour,
        pants: "#38425a",
        shoes: "#d5d1c2",
        lipColour: "#b1766a",
      };
      find('[data-trait="' + key + '"]').style.setProperty(
        "--original",
        colours[key] ?? "transparent",
      );
    }
    loading.hidden = game.cast.available(look);
    wait = 0;
    loading.textContent = "Loading character…";
    validate();
  }
  for (const el of all("[data-trait]")) {
    el.onclick = () => {
      const { trait, index } = el.dataset;
      current[trait] = Number(index);
      // Only apply starter styles on a new profile. Keep an explicitly
      // chosen cut or brow when switching between bodies.
      if (trait === "sex" && startingLook) {
        if (!edited.has("hair")) current.hair = current.sex ? 8 : initial.hair;
        if (!edited.has("brow")) current.brow = current.sex ? 9 : initial.brow;
      }
      if (trait === "sex" && level === 2) zoom(1);
      update();
    };
  }
  for (const select of all("select")) {
    const change = (step) => {
      edited.add(select.id);
      current[select.id] =
        (select.selectedIndex + select.length + step) % select.length;
      if (select.id === "build") zoom(0);
      if (["face", "shape", "complexion"].includes(select.id)) zoom(2);
      update();
    };
    select.onchange = () => change(0);
    select.previousElementSibling.onclick = () => change(-1);
    select.nextElementSibling.onclick = () => change(1);
  }
  const tool = (id) => find('[data-action="' + id + '"]');
  function zoom(target) {
    level = Math.max(0, Math.min(2, target));
    preview.zoom(level);
    tool("wider").disabled = level === 0;
    tool("closer").disabled = level === 2;
  }
  function show(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    find(".fields").scrollTop = 0;
    zoom(sections[index][1]);
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => show(i);
    tab.onkeydown = (e) => {
      const visible = tabs.filter((t) => !t.hidden);
      const current = visible.indexOf(tab);
      const target = {
        ArrowRight: visible[(current + 1) % visible.length],
        ArrowLeft: visible.at(current - 1),
        Home: visible[0],
        End: visible.at(-1),
      }[e.key];
      if (target === undefined) return;
      e.preventDefault();
      target.click();
      target.focus();
    };
  });
  tool("shuffle").onclick = () => {
    current = shuffle(current);
    edited.add("hair");
    edited.add("brow");
    update();
  };
  tool("reset").onclick = () => {
    current = { ...original };
    edited.clear();
    preview.reset();
    update();
  };
  tool("left").onclick = () => preview.turn(-Math.PI / 4);
  tool("right").onclick = () => preview.turn(Math.PI / 4);
  tool("wider").onclick = () => zoom(level - 1);
  tool("closer").onclick = () => zoom(level + 1);
  let lastX;
  stage.onpointerdown = (e) => {
    if (e.target !== stage || !e.isPrimary) return;
    stage.setPointerCapture(e.pointerId);
    lastX = e.clientX;
  };
  stage.onpointermove = (e) => {
    if (!stage.hasPointerCapture(e.pointerId)) return;
    preview.turn((e.clientX - lastX) * 0.014);
    lastX = e.clientX;
  };
  stage.onwheel = (e) => {
    e.preventDefault();
    zoom(level - Math.sign(e.deltaY));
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
  availableFields();
  show(0);
  update();
  if (matchMedia("(pointer: fine)").matches)
    input.focus({ preventScroll: true });
  return (dt) => {
    if (!loading.hidden) {
      if (game.cast.available(look)) {
        loading.hidden = true;
        validate();
      } else {
        wait += dt;
        if (wait > 8 && wait - dt <= 8)
          loading.textContent = "Still loading. Try a different outfit or sex.";
      }
    }
    preview.draw(dt, look);
  };
}
