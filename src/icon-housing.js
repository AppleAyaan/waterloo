import { suites, suiteOf } from "./housing.js";
import { iconTowers } from "./places.js";
import { takeSeat } from "./campus-seat.js";

const towerByName = (tower) => iconTowers.find((t) => t.tower === tower);
const dollars = (amount) => "$" + amount.toFixed(2);

export function residence({
  p,
  funds,
  signedIn,
  panel,
  open,
  close,
  button,
  enter,
  travel,
  study,
  notify,
  offer,
}) {
  let build;
  function note(text) {
    const el = document.createElement("p");
    el.textContent = text;
    panel.append(el);
    return el;
  }
  async function visit(tower, key, home, fromLift = false) {
    const suite = suites.find((s) => s.id === key);
    const name = suite
      ? "ICON " + suite.name + (home ? "" : " model suite")
      : key === "lobby"
        ? tower.name + " lobby"
        : "ICON amenities";
    if (!build) {
      open(tower.name);
      const pending = note("Opening " + name + "…");
      try {
        build = (await import("./icon-residence.js")).iconRoom;
      } catch {
        if (pending.isConnected && panel.open) {
          close();
          notify("Could not load ICON. Try again.");
        }
        return false;
      }
      if (!panel.open || !pending.isConnected) return false;
    }
    close();
    enter({
      ...tower,
      id: key === "lobby" ? tower.id : tower.id + "-" + key,
      interior: name,
      cacheKey: key === "lobby" ? tower.id : "ICON-" + key,
      makeRoom: () => build(key, tower.tower),
      key,
      fromLift,
      home,
    });
    return true;
  }
  function visitHome(home) {
    return visit(towerByName(home.tower), home.suite, home);
  }
  function offerHome(tower) {
    const home = funds.home;
    if (home?.tower === tower.tower)
      button("Go home to " + suiteOf(home).name, () => visitHome(home), true);
  }
  function details(tower, suite, touring) {
    const previous = funds.home;
    const current = suiteOf(previous);
    const cost = suite.price - (current?.price ?? 0);
    const owned = previous?.tower === tower.tower && current === suite;
    open(suite.name);
    note(
      tower.name +
        ". Room for " +
        suite.occupants +
        " with " +
        suite.baths +
        (suite.baths === 1 ? " bathroom." : " bathrooms."),
    );
    if (!touring)
      button("Tour model suite", () => visit(tower, suite.id), !owned);
    if (owned) {
      offerHome(tower);
    } else {
      note(
        "Price " +
          dollars(suite.price) +
          ". You have " +
          dollars(funds.money) +
          ".",
      );
      if (current)
        note(
          "Moving replaces your " +
            current.name +
            " suite in " +
            towerByName(previous.tower).name +
            ". You receive " +
            dollars(current.price) +
            " in credit.",
        );
      if (cost > funds.money) {
        note(
          "You need " +
            dollars(cost - funds.money) +
            " more. Study to earn $5.",
        );
      } else {
        if (!signedIn) note("You are a guest, so this suite is saved on this device only. Sign in to keep it on your account.");
        const label = !current
          ? "Buy suite"
          : cost < 0
            ? "Move and receive"
            : "Move here";
        button(
          label + (cost === 0 ? "" : " " + dollars(Math.abs(cost))),
          async () => {
            open(tower.name);
            const pending = note("Saving your purchase…");
            const error = await funds.buy(
              tower.tower,
              suite.id,
              previous?.room ?? null,
            );
            if (panel.open && pending.isConnected) {
              if (error) {
                pending.textContent = error;
                button("Review suites", () => desk(tower));
                return;
              }
              await visitHome(funds.home);
            }
            notify(
              error || "You own the " + suite.name + " suite in " + tower.name,
            );
          },
          touring,
        );
      }
    }
    button("All suites", () => desk(tower));
    button("Cancel", close);
  }
  function desk(tower) {
    open(tower.name);
    offerHome(tower);
    note("Tour a furnished suite or buy a home.");
    for (const suite of suites)
      button(suite.name + " <b>" + dollars(suite.price) + "</b>", () =>
        details(tower, suite, false),
      );
  }
  function lift(place) {
    const tower = towerByName(place.tower);
    open(tower.name);
    if (!place.home || place.home.room !== funds.home?.room) offerHome(tower);
    if (place.key !== "lobby")
      button("Lobby <b>G</b>", () => visit(tower, "lobby", null, true));
    if (place.key !== "amenities")
      button("Amenities <b>2</b>", () => visit(tower, "amenities"));
    const suite = suites.find((s) => s.id === place.key);
    if (suite && !place.home)
      button("View " + suite.name + " price", () =>
        details(tower, suite, true),
      );
    button("Model suites <b>15</b>", () => desk(tower));
  }
  function nearby(place, active) {
    if (p.air || p.down || p.action || p.vault) return;
    if (!place) {
      if (p.x < 607 || p.x > 619) return;
      for (const tower of iconTowers) {
        if (
          Math.abs(p.y - tower.y) < 1.65 &&
          Math.hypot(p.x - tower.x, p.z - tower.z) < 2.45
        ) {
          offer("Enter " + tower.name, () => visit(tower, "lobby"));
          return true;
        }
      }
      return;
    }
    const lobby = place.key === "lobby";
    if (
      Math.hypot(p.x - active.entrance[0], p.z - active.entrance[1]) <
      (lobby ? 1.45 : 1.35)
    ) {
      if (lobby) offer("Go outside", () => travel(place, true));
      else offer("Use elevator", () => lift(place));
      return true;
    }
    let nearest,
      best = Infinity;
    for (const point of active.actions) {
      const d = Math.hypot(p.x - point.x, p.z - point.z);
      if (d < point.reach && d < best) {
        nearest = point;
        best = d;
      }
    }
    if (nearest) {
      const point = nearest;
      offer(point.name, () => {
        if (point.kind === "lift") lift(place);
        else if (point.kind === "desk") desk(towerByName(place.tower));
        else if (point.kind === "stairs")
          visit(towerByName(place.tower), "amenities");
        else if (point.kind === "study") study("ICON");
      });
    } else if (p.speed <= 2.8) {
      best = 0.87;
      for (const chair of active.seats) {
        const d = Math.hypot(p.x - chair.approach[0], p.z - chair.approach[1]);
        if (d < best) {
          best = d;
          nearest = chair;
        }
      }
      if (nearest) offer("Sit down", () => takeSeat(p, nearest));
    }
  }
  return { visitHome, nearby };
}
