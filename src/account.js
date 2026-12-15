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

const tooPoor = "Not enough money. Study in a building to earn $5.";

function order(profile, { store, item }) {
  const cost = priceOf(store, item);
  if (cost === undefined) return { error: "That item is not for sale" };
  const left = cents(profile.money) - cents(cost);
  if (left < 0) return { error: tooPoor };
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

const signedOut = "You are signed out. Sign in to save your progress.";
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

// Asks until the account answers. Retries reuse the request id, so a lost
// reply never pays or charges twice.
async function post(input, late) {
  const body = JSON.stringify(input);
  for (let tries = 1; ; tries++) {
    try {
      const r = await fetch("/account", {
        method: "POST",
        body,
        keepalive: true,
        signal: AbortSignal.timeout(8000),
        headers: { "content-type": "application/json" },
      });
      if (r.status === 200) return { status: 200, saved: await r.json() };
      if (r.status < 500)
        return { status: r.status, saved: await r.json().catch(() => ({})) };
    } catch {}
    if (tries === 3) late();
    await pause(Math.min(15000, 200 * 3 ** tries));
  }
}

// Until the account answers there is no balance, and nothing can be earned
// or spent.
export function wallet(display, expired, notify) {
  let account = null,
    profile = null,
    opening = false,
    stuck = false,
    queue = Promise.resolve();
  const orders = new Set();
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
    const { status, saved } = await post(
      input.action ? { ...input, id: crypto.randomUUID() } : input,
      () => {
        stuck = true;
        notify(
          input.action === "order"
            ? "Your account is not answering. Your order will arrive when it does."
            : "Your account is not answering. The game keeps trying.",
        );
      },
    );
    stuck = false;
    if (status === 401) {
      expired();
      return signedOut;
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
    if (!account || (stuck && input.action))
      return Promise.resolve(notAnswering);
    queue = queue.then(() => submit(input));
    return queue;
  }
  async function refresh() {
    if (!account.signedIn || opening) return;
    const latest = await readAccount([400, 0]);
    if (!latest) return notAnswering;
    if (!latest.signedIn) {
      expired();
      return signedOut;
    }
    profile = latest.profile ?? profile;
    show();
  }
  // Another tab or device may have earned money since the last answer.
  async function lacks(cost) {
    if (!account || stuck) return notAnswering;
    if (profile.money >= cost) return;
    queue = queue.then(refresh);
    return (await queue) || (profile.money < cost ? tooPoor : undefined);
  }
  async function order(store, item) {
    const key = store + "/" + item;
    if (orders.has(key)) return "That order is still on its way";
    orders.add(key);
    const error = await send({ action: "order", store, item });
    orders.delete(key);
    return error;
  }
  show();
  return {
    connect,
    get money() {
      return profile?.money ?? null;
    },
    get trouble() {
      return account && !stuck ? undefined : notAnswering;
    },
    save: (name, look) => send({ name, look, money: profile?.money }),
    study: (site) => send({ action: "study", site }),
    order,
    lacks,
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
