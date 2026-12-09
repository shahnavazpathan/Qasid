// Scheduled push notifications, on top of the instant "allotment out" alert:
//   - 9:30 AM IST   morning brief: open IPOs, last days, allotments and listings today      (weekdays)
//   - 3:30 PM IST   market-close brief: subscription and GMP of open IPOs, what's tomorrow   (weekdays)
//   - ~10 AM IST    listing results, once listing prices are in: gain vs what GMP said
//   - any time      the user's own price alerts (GMP or subscription above a value), each once
// So a user gets about two or three notifications a day, and can turn the briefs and listing results off.
// Each brief goes out once a day, remembered in the store, so a restart never sends it twice.
// Only the server that sends allotment alerts runs this (ALLOTMENT_ALERTS), so a standby copy never doubles up.
const market = require("../lib/market");
const storeLib = require("../lib/store");
const push = require("../lib/push");
const briefs = require("../lib/briefs");
const { ALLOTMENT_ALERTS } = require("../config");

const TICK_MS = 5 * 60 * 1000;
const STATE_KEY = "pushBriefs";
const WINDOWS = {
  morning: [9 * 60 + 30, 11 * 60],
  closing: [15 * 60 + 30, 17 * 60],
  listing: [10 * 60, 15 * 60]
};

const istNow = () => new Date(Date.now() + 5.5 * 3600e3);
const minutesOf = d => d.getUTCHours() * 60 + d.getUTCMinutes();
const inWindow = (mins, [from, to]) => mins >= from && mins < to;
const weekday = d => d.getUTCDay() >= 1 && d.getUTCDay() <= 5;

// Sends a personalised message per subscriber, batching those that get the same text
async function sendEach(subs, build) {
  const groups = new Map();
  for (const sub of subs) {
    const message = build(sub);
    if (!message) continue;
    const key = JSON.stringify(message);
    if (!groups.has(key)) groups.set(key, { message, subs: [] });
    groups.get(key).subs.push(sub);
  }
  let sent = 0;
  for (const { message, subs: list } of groups.values()) sent += (await push.sendWebPush(list, message)).sent;
  return sent;
}

async function runBriefs(board, now = istNow()) {
  const store = storeLib.store();
  const today = now.toISOString().slice(0, 10);
  const mins = minutesOf(now);
  const state = (await store.getConfig(STATE_KEY)) || {};
  let changed = false;
  let subs = null;
  const subscribers = async () => (subs ||= await store.listWebSubs());

  for (const kind of ["morning", "closing"]) {
    if (!weekday(now) || !inWindow(mins, WINDOWS[kind]) || state[kind] === today) continue;
    const build = kind === "morning" ? briefs.morningBrief : briefs.closingBrief;
    const list = (await subscribers()).filter(s => s.prefs?.briefs !== false);
    const sent = await sendEach(list, s => build(board, today, s.prefs));
    console.log(`[NOTIFY] ${kind} brief: ${sent} sent`);
    state[kind] = today;
    changed = true;
  }

  if (inWindow(mins, WINDOWS.listing)) {
    const done = state.listing?.date === today ? state.listing.sent : [];
    const fresh = briefs.listedToday(board, today, done);
    if (fresh.length) {
      const message = briefs.listingBrief(fresh, today);
      const list = (await subscribers()).filter(s => s.prefs?.listing !== false);
      const { sent } = await push.sendWebPush(list, message);
      console.log(`[NOTIFY] listing results (${fresh.length} IPOs): ${sent} sent`);
      state.listing = { date: today, sent: [...done, ...fresh.map(i => market.normName(i.name))] };
      changed = true;
    }
  }

  if (changed) await store.setConfig(STATE_KEY, state);
}

// Price alerts: checked every tick; each alert fires once, then it is remembered as fired
async function runPriceAlerts(board) {
  const store = storeLib.store();
  const subs = (await store.listWebSubs()).filter(s => s.prefs?.alerts?.length);
  for (const sub of subs) {
    const due = briefs.dueAlerts(board, sub.prefs.alerts, sub.firedAlerts);
    if (!due.length) continue;
    for (const d of due) await push.sendWebPush([sub], briefs.alertMessage(d));
    await store.updateWebSub(sub.endpoint, { firedAlerts: [...(sub.firedAlerts || []), ...due.map(d => d.alert.id)] });
    console.log(`[NOTIFY] ${due.length} price alert(s) sent`);
  }
}

async function tick() {
  const board = await market.getBoard();
  await runBriefs(board);
  await runPriceAlerts(board);
}

function startNotifications() {
  if (!ALLOTMENT_ALERTS) return;
  const run = () => tick().catch(err => console.error("[NOTIFY] failed:", err.message));
  run();
  setInterval(run, TICK_MS).unref();
  console.log("[NOTIFY] Scheduled briefs on (9:30 AM and 3:30 PM IST, weekdays), listing results and price alerts");
}

module.exports = { startNotifications, runBriefs, runPriceAlerts, sendEach, WINDOWS };
