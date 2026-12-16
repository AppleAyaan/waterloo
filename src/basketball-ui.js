import { censor } from "./moderation.js";
import { courtById } from "./basketball-courts.js";
import "./basketball.css";

const teams = ["Gold", "Teal"];
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function button(text, fn, cls) {
  const node = el("button", cls, text);
  node.type = "button";
  node.onclick = fn;
  return node;
}
function icon(label, fn, accept = false) {
  const node = button("", fn, accept ? "bb-yes" : "bb-no");
  node.setAttribute("aria-label", label);
  node.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    (accept ? "M3 10l5 5 9-10" : "M4 4l12 12M16 4L4 16") +
    '"/></svg>';
  return node;
}

export function invitation({ name, court, token }, reply) {
  const card = el("aside", "bb-invite");
  card.setAttribute("role", "status");
  const by = el("div");
  by.append(
    el("strong", null, censor(name) + " invited you to play basketball"),
    el("span", null, courtById.get(court).name),
  );
  const yes = icon("Accept basketball invite", () => reply(true, token), true);
  const no = icon("Decline basketball invite", () => reply(false, token));
  yes.setAttribute("aria-keyshortcuts", "Y");
  no.setAttribute("aria-keyshortcuts", "N");
  card.append(by, yes, no);
  document.getElementById("hud").append(card);
  return card;
}

export function rosterPanel({ panel, open, close, send, me }, lobby, summary) {
  const { roster, size, host, online } = lobby;
  const self = roster.find((p) => p.id === me);
  const owner = host === me;
  const court = courtById.get(lobby.court);
  const showing = panel.open && panel.classList.contains("bb-lobby");
  const scroll = panel.querySelector(".bb-players")?.scrollTop ?? 0;
  const focus = showing && document.activeElement?.dataset.focus;
  if (!showing) open();
  panel.className = "bb-lobby";
  panel.setAttribute("aria-label", "Basketball at " + court.name);
  panel.querySelector(".bb-sheet")?.remove();
  const sheet = el("section", "bb-sheet");
  const header = el("header", "bb-heading");
  header.append(el("h2", null, "Basketball"), el("span", null, court.name));
  sheet.append(header);
  if (summary) sheet.append(el("div", "bb-result", summary));
  const body = el("div", "bb-columns");
  const left = el("section", "bb-roster");
  const sizes = el("div", "bb-size");
  for (let n = 1; n <= 5; n++) {
    const choose = button(n + "v" + n, () => send("size", n));
    choose.dataset.focus = "size" + n;
    choose.disabled = !owner || n * 2 < roster.length;
    choose.setAttribute("aria-pressed", n === size);
    sizes.append(choose);
  }
  const sides = el("div", "bb-sides");
  for (let team = 0; team < 2; team++) {
    const side = el("section", "bb-team bb-team-" + team);
    const players = roster.filter((p) => p.team === team);
    side.append(el("h3", null, teams[team]));
    for (let i = 0; i < size; i++) {
      const p = players[i];
      if (p) {
        const row = el("div", "bb-slot");
        const who = el("div");
        who.append(
          el("strong", null, censor(p.name)),
          el(
            "small",
            p.ready ? "bb-ready" : "",
            p.ready
              ? "Ready"
              : p.id === me
                ? "You"
                : p.id === host
                  ? "Host"
                  : "Waiting",
          ),
        );
        row.append(who);
        if (owner && p.id !== me)
          row.append(
            icon("Remove " + censor(p.name), () => send("remove", p.id)),
          );
        side.append(row);
      } else {
        const join = button(
          self.team === team ? "Open" : "Join " + teams[team],
          () => send("team", team),
          "bb-slot bb-open",
        );
        join.disabled = self.team === team;
        side.append(join);
      }
    }
    sides.append(side);
  }
  const rule = el(
    "p",
    "bb-rule",
    "First to 11. Baskets count for 2 or 3 points." +
      (court.single ? " Clear the arc after a turnover." : ""),
  );
  left.append(sizes, sides, rule);
  const right = el("section", "bb-side");
  right.append(el("h3", null, "Players online"));
  const list = el("div", "bb-players");
  for (const [id, name, status] of online) {
    const row = el("div", "bb-person");
    const invite = button(status || "Invite to play basketball", () =>
      send("invite", id),
    );
    invite.dataset.focus = "invite" + id;
    invite.disabled = !!status || roster.length === size * 2;
    row.append(el("span", null, censor(name)), invite);
    list.append(row);
  }
  if (!online.length)
    list.append(el("p", null, "No other players in this room."));
  right.append(list);
  body.append(left, right);
  const footer = el("div", "bb-foot");
  const leave = button("Leave", close);
  const controls = el("div", "bb-buttons");
  if (roster.length === 1 && owner)
    controls.append(button("Practice solo", () => send("practice")));
  const ready = button(
    self.ready ? "Unready" : "Ready up",
    () => send("ready", !self.ready),
    "gold",
  );
  ready.dataset.focus = "ready";
  controls.append(ready);
  const count = roster.filter((p) => p.ready).length;
  footer.append(
    leave,
    el("span", null, count + " of " + 2 * size + " ready"),
    controls,
  );
  sheet.append(body, footer);
  panel.append(sheet);
  list.scrollTop = scroll;
  if (focus)
    sheet
      .querySelector('[data-focus="' + focus + '"]')
      ?.focus({ preventScroll: true });
}

export function gameMenu({ panel, open, close, send }, practice) {
  open("Basketball");
  panel.classList.add("bb-menu");
  const list = el("dl", "bb-actions");
  for (const [label, key] of [
    ["Move", "W A S D"],
    ["Sprint", "Shift"],
    ["Shoot, release at gold", "Space"],
    ["Bank shot", "G"],
    ["Drive for a layup", "Space near rim"],
    ["Dunk", "Sprint + Space"],
    ["Pass toward a teammate", "F"],
    ["Pass to a number", "1–5"],
    ["Bounce pass", "B"],
    ["Overhead pass", "O"],
    ["Cross, through legs, behind back", "C X V"],
    ["Spin", "Q"],
    ["Steal", "E"],
    ["Block or rebound", "Space"],
  ])
    list.append(el("dt", null, label), el("dd", null, key));
  panel.append(
    list,
    button("Resume", close, "gold"),
    button(practice ? "End practice" : "Leave game", () => send("leave")),
  );
}

export function scoreboard(me, action, release, menu) {
  const hud = document.getElementById("hud");
  hud.classList.add("bb-active");
  const board = el("section", "bb-game");
  board.innerHTML = `
  <div class="bb-score">
    <div class="bb-team-0">Gold <b>0</b></div><strong>24</strong><div class="bb-team-1"><b>0</b> Teal</div>
  </div>
  <div class="bb-caption"></div>
  <div class="bb-banner" role="status" hidden></div>
  <div class="bb-meter" hidden><i></i><b></b></div>
  <div class="bb-keys"></div><div class="bb-touch"></div>`;
  hud.append(board);
  const [score, caption, banner, meter, keys, touch] = board.children;
  const [gold, clock, teal] = score.children;
  const numbers = Array.from({ length: 5 }, () => {
    const mark = el("div", "bb-number");
    mark.hidden = true;
    board.append(mark);
    return mark;
  });
  let previous = "";
  function actions(mode) {
    if (mode === previous) return;
    previous = mode;
    keys.replaceChildren();
    touch.replaceChildren();
    const offense = mode === "attack" || mode === "practice";
    const items = offense
      ? [
          ["Space", "Shoot", "shoot"],
          ["G", "Bank", "bank"],
          ...(mode === "practice" ? [] : [["F", "Pass", "chest"]]),
          ["C", "Cross", "quick"],
          ["Q", "Spin", "102_11"],
        ]
      : [
          ["Space", mode === "board" ? "Rebound" : "Block", "jump"],
          ["E", "Steal", "reach"],
        ];
    for (const [code, name, key] of items) {
      const label = el("span");
      label.append(el("kbd", null, code), document.createTextNode(name));
      keys.append(label);
      const tap = button(name, null);
      tap.onpointerdown = (e) => {
        e.preventDefault();
        tap.setPointerCapture(e.pointerId);
        action(key);
      };
      if (key === "shoot" || key === "bank") tap.onlostpointercapture = release;
      touch.append(tap);
    }
    const options = button("Controls", menu);
    options.prepend(el("kbd", null, "Esc"));
    keys.append(options);
  }
  function update(frame, player) {
    const practice = frame.clock === null;
    const own = me === frame.owner;
    const board = frame.owner === null && frame.pass === undefined;
    actions(
      own ? (practice ? "practice" : "attack") : board ? "board" : "defend",
    );
    score.classList.toggle("bb-solo", practice);
    gold.classList.toggle("bb-on", frame.side === 0);
    teal.classList.toggle("bb-on", frame.side === 1);
    gold.lastElementChild.textContent = frame.score[0];
    teal.firstElementChild.textContent = frame.score[1];
    clock.textContent = practice ? "Practice" : frame.clock;
    clock.classList.toggle("bb-short", !practice && frame.clock <= 5);
    caption.textContent = practice
      ? courtById.get(frame.court).name
      : teams[player.team] + " #" + player.number + "  /  First to 11";
    let word = frame.note;
    if (frame.phase === "end") word = teams[frame.side] + " wins";
    else if (frame.phase === "check" && !word)
      word =
        frame.time < 3 && frame.clock !== null
          ? "Starting in " + Math.ceil(frame.wait)
          : "Check ball";
    else if (!word && frame.clear) word = "Clear the arc";
    if (banner.textContent !== word) banner.textContent = word;
    banner.hidden = !word;
  }
  function timing(frame, now, pressed) {
    meter.hidden = frame.owner !== me || !frame.meter;
    if (meter.hidden) return;
    const [cue, half, locked] = frame.meter;
    const t = locked === null ? (now - pressed) * 0.001 : cue + locked;
    const width = (half * 84) / cue;
    meter.firstElementChild.style.width = 2 * width + "%";
    meter.lastElementChild.style.left =
      Math.min(100, Math.max(0, (t * 84) / cue)) + "%";
  }
  return {
    update,
    timing,
    numbers,
    remove() {
      board.remove();
      hud.classList.remove("bb-active");
    },
  };
}
