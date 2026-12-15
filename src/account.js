import { validLook } from "./appearance.js";
import {
  cents,
  firstCarry,
  maxMoney,
  priceOf,
  startingMoney,
  studyGap,
  studyPay,
  studyRest,
  studySites,
} from "./economy.js";
import { cleanName } from "./session.js";

// A new account keeps what the guest had, up to a limit. After that the
// browser can only change the name and the look.
export function settle(saved, input, now) {
  const name = cleanName(input?.name) || saved?.name || "";
  const look = validLook(input?.look) ? input.look : (saved?.look ?? null);
  if (saved) return { ...saved, name, look, at: now };
  const carried = Number(input?.money ?? startingMoney);
  const money =
    carried >= 0 ? cents(Math.min(carried, firstCarry)) / 100 : startingMoney;
  return { name, look, money, at: now };
}

function study(profile, { site }, now) {
  if (!studySites.has(site)) return { error: "You cannot study here" };
  const here = profile.studied?.[site] ?? -Infinity;
  const last = Math.max(-Infinity, ...Object.values(profile.studied ?? {}));
  if (now - here < studyRest || now - last < studyGap)
    return { error: "Take a break and come back in a minute" };
  return {
    profile: {
      ...profile,
      studied: { ...profile.studied, [site]: now },
      money: Math.min(maxMoney, cents(profile.money + studyPay) / 100),
    },
    item: site,
  };
}

function order(profile, { store, item }) {
  const cost = priceOf(store, item);
  if (cost === undefined) return { error: "That item is not for sale" };
  const left = cents(profile.money) - cents(cost);
  if (left < 0) return { error: "Not enough money" };
  return {
    profile: { ...profile, money: left / 100 },
    item: store + "/" + item,
  };
}

const actions = new Map([
  ["study", study],
  ["order", order],
]);

// The only way money moves. The server runs it for accounts and the browser
// runs it for guests. An entry describes the change for the payment record.
export function updateAccount(saved, input, now) {
  if (!input?.action) return { profile: settle(saved, input, now) };
  const act = actions.get(input.action);
  if (!act) return { error: "Unknown transaction" };
  const before = saved ?? settle(null, {}, now);
  const { profile, item, error } = act(before, input, now);
  if (error) return { error };
  if (profile === before) return { profile };
  return {
    profile,
    entry: {
      kind: input.action,
      item,
      cents: cents(profile.money) - cents(before.money),
    },
  };
}

export const notAnswering = "Your account is not answering. Try again soon.";

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// Null means the account did not answer. Only the server can say that the
// player is signed out.
async function readAccount(waits) {
  for (const wait of waits) {
    try {
      const r = await fetch("/account", {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (r.ok) return await r.json();
    } catch {}
    if (wait) await pause(wait);
  }
  return null;
}

export const loadAccount = () => readAccount([400, 1200, 0]);

export async function awaitAccount() {
  for (;;) {
    await pause(10000);
    const account = await readAccount([0]);
    if (account) return account;
  }
}

// Retries reuse the request id, so a lost reply never pays or charges twice.
async function post(input) {
  const body = JSON.stringify(input);
  for (const wait of [600, 1800, 0]) {
    try {
      const r = await fetch("/account", {
        method: "POST",
        body,
        keepalive: true,
        headers: { "content-type": "application/json" },
      });
      if (r.status < 500) return { status: r.status, saved: await r.json() };
    } catch {}
    if (wait) await pause(wait);
  }
}

// Until the account answers there is no balance, and nothing can be earned
// or spent.
export function wallet(display, expired) {
  let account = null,
    profile = null,
    opening = false,
    queue = Promise.resolve(),
    unanswered;
  const show = () => display({ money: profile?.money ?? null });
  function connect(answer) {
    account = answer;
    opening = account.signedIn && !account.profile;
    const carried = opening ? sessionStorage.getItem("guestMoney") : null;
    profile =
      account.profile ??
      settle(null, { money: carried ?? startingMoney }, Date.now());
    if (account.signedIn && !opening) sessionStorage.removeItem("guestMoney");
    show();
  }
  function keepOnDevice(input) {
    const { profile: next, error } = updateAccount(profile, input, Date.now());
    if (error) return error;
    profile = next;
  }
  async function keepOnAccount(input) {
    if (opening && input.action) {
      const error = await keepOnAccount({ money: profile.money });
      if (error) return error;
    }
    const key = JSON.stringify(input);
    const id =
      unanswered?.key === key ? unanswered.id : crypto.randomUUID();
    const reply = await post(input.action ? { ...input, id } : input);
    unanswered = reply ? null : { key, id };
    if (!reply) return notAnswering;
    const { status, saved } = reply;
    if (status === 401) {
      expired();
      return "You are signed out. Sign in to save your progress.";
    }
    if (status !== 200) {
      if (saved.profile) profile = saved.profile;
      return saved.error || "Could not update your account";
    }
    profile = saved;
    if (opening) sessionStorage.removeItem("guestMoney");
    opening = false;
  }
  async function submit(input) {
    const error = await (account.signedIn ? keepOnAccount : keepOnDevice)(
      input,
    );
    show();
    return error;
  }
  function send(input) {
    if (!account) return Promise.resolve(notAnswering);
    queue = queue.then(() => submit(input));
    return queue;
  }
  show();
  return {
    connect,
    get money() {
      return profile?.money ?? null;
    },
    get trouble() {
      return account ? undefined : notAnswering;
    },
    save: (name, look) => send({ name, look, money: profile?.money }),
    study: (site) => send({ action: "study", site }),
    order: (store, item) => send({ action: "order", store, item }),
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
