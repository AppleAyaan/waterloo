import { validLook } from "./appearance.js";
import { buyHome, suiteOf } from "./housing.js";
import { cleanName, roomKey } from "./session.js";

export const startingMoney = 25;
export const firstCarry = 200;
export const maxMoney = 1e6;

const studySites = new Set([
  "AHS",
  "B2",
  "CMH",
  "CPH",
  "DC",
  "DWE",
  "E6",
  "FNCC",
  "ICON",
  "LAZ",
  "LIB",
  "MC",
  "PI",
  "PSE",
  "SCH",
  "SH",
  "SLC",
  "STC",
  "TC",
  "WDH",
]);

export function settle(saved, input, now) {
  const name = cleanName(input?.name) || saved?.name || "";
  const look = validLook(input?.look) ? input.look : (saved?.look ?? null);
  const base = saved ? saved.money : startingMoney;
  let money = Number(input?.money);
  if (!Number.isFinite(money) || money < 0) money = base;
  const cap = saved
    ? base + 10 + (Math.max(0, now - saved.at) / 1000) * 0.5
    : firstCarry;
  money = Math.round(Math.min(money, cap, maxMoney) * 100) / 100;
  return { name, look, money, at: now };
}

export function updateAccount(saved, input, now) {
  if (!input?.action) {
    const next = settle(
      saved,
      { ...input, money: saved?.money ?? input?.money },
      now,
    );
    return { profile: { ...saved, ...next } };
  }
  const profile = saved ?? settle(null, {}, now);
  if (input.action === "buyHome") {
    const result = buyHome(profile, input);
    if (result.profile?.money > maxMoney)
      return { error: "Spend some of your balance before moving" };
    return result;
  }
  if (input.action === "study" && studySites.has(input.site)) {
    const last = profile.studied?.[input.site];
    if (last !== undefined && now - last < 60000)
      return { error: "Take a break and come back in a minute" };
    return {
      profile: {
        ...profile,
        studied: { ...profile.studied, [input.site]: now },
        money: Math.min(maxMoney, Math.round(profile.money * 100 + 500) / 100),
      },
    };
  }
  if (
    input.action === "spend" &&
    Number.isSafeInteger(input.cents) &&
    input.cents > 0
  ) {
    const left = Math.round(profile.money * 100) - input.cents;
    if (left < 0) return { error: "Not enough money" };
    return { profile: { ...profile, money: left / 100 } };
  }
  return { error: "Unknown transaction" };
}

export async function loadAccount() {
  try {
    const r = await fetch("/account", { cache: "no-store" });
    return r.ok ? await r.json() : { signedIn: false };
  } catch {
    return { signedIn: false };
  }
}

function guestProfile() {
  try {
    const guest = JSON.parse(localStorage.getItem("guestHome"));
    if (
      suiteOf(guest?.home) &&
      roomKey.test(guest.home.room) &&
      Number.isFinite(guest.money) &&
      guest.money >= 0 &&
      guest.money <= maxMoney
    )
      return guest;
  } catch {}
}

export function wallet(account, display) {
  let profile = account.signedIn ? account.profile : guestProfile();
  if (!profile) {
    const money = account.signedIn
      ? sessionStorage.getItem("guestMoney")
      : null;
    profile = settle(null, { money: money ?? startingMoney }, Date.now());
  }
  if (account.signedIn) sessionStorage.removeItem("guestMoney");
  display(profile.money);
  let queue = Promise.resolve();
  async function submit(input) {
    if (!account.signedIn) {
      const current = guestProfile() ?? profile;
      const result = updateAccount(current, input, Date.now());
      if (result.error) {
        profile = current;
        display(profile.money);
        return result.error;
      }
      if (result.profile.home) {
        try {
          localStorage.setItem("guestHome", JSON.stringify(result.profile));
        } catch {
          return "Could not save your home on this device";
        }
      }
      profile = result.profile;
    } else {
      try {
        const r = await fetch("/account", {
          method: "POST",
          body: JSON.stringify(input),
          keepalive: true,
          headers: { "content-type": "application/json" },
        });
        const saved = await r.json();
        if (!r.ok) {
          if (saved.profile) {
            profile = saved.profile;
            display(profile.money);
          }
          return saved.error || "Could not update your account";
        }
        profile = saved;
      } catch {
        return "Could not reach your account. Try again.";
      }
    }
    display(profile.money);
  }
  function send(input) {
    queue = queue.then(() => submit(input));
    return queue;
  }
  return {
    get money() {
      return profile.money;
    },
    get home() {
      return profile.home;
    },
    save: (name, look) => send({ name, look, money: profile.money }),
    study: (site) => send({ action: "study", site }),
    spend: (cost) => send({ action: "spend", cents: Math.round(cost * 100) }),
    buy: (tower, suite, previous) =>
      send({ action: "buyHome", tower, suite, previous }),
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
