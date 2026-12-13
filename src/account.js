import { validLook } from "./appearance.js";
import { cleanName } from "./session.js";

export const startingMoney = 25;
export const firstCarry = 200;
export const maxMoney = 1e6;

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

export async function loadAccount() {
  try {
    const r = await fetch("/account", { cache: "no-store" });
    return r.ok ? await r.json() : { signedIn: false };
  } catch {
    return { signedIn: false };
  }
}

export function accountSaver(onSaved) {
  let pending = null,
    timer = 0;
  async function flush() {
    clearTimeout(timer);
    timer = 0;
    if (!pending) return;
    const body = JSON.stringify(pending);
    pending = null;
    try {
      const r = await fetch("/account", {
        method: "POST",
        body,
        keepalive: true,
        headers: { "content-type": "application/json" },
      });
      if (r.ok) onSaved(await r.json());
    } catch {}
  }
  addEventListener("pagehide", () => {
    if (!pending) return;
    navigator.sendBeacon("/account", JSON.stringify(pending));
    pending = null;
  });
  return (data, now = false) => {
    pending = data;
    if (now) flush();
    else timer ||= setTimeout(flush, 2000);
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
