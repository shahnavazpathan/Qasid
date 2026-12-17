// Text of the scheduled push notifications: the morning brief (9:30 AM), the market-close brief (3:30 PM),
// the listing-day results and the user's own price alerts. Pure functions of the IPO board, so they are easy to test.
const { normName } = require("./market");

const STATUSES = ["open", "upcoming", "closed", "listed"];
const MAX_NAMES = 2;

// Short company name for a notification: no "Limited", no "(India)", at most 3 words
const short = name => String(name || "")
  .replace(/^\[[^\]]+\]\s*/, "")
  .replace(/\s*\([^)]*\)/g, "")
  .replace(/\s+(Limited|Ltd\.?)$/i, "")
  .trim()
  .split(/\s+/).slice(0, 3).join(" ");
const pct = n => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;
const gmpPct = ipo => (ipo.gmp !== null && ipo.gmp !== undefined && ipo.priceMax ? (ipo.gmp / ipo.priceMax) * 100 : null);
const subX = ipo => (ipo.subscription?.total ? `${Number(ipo.subscription.total).toFixed(1)}×` : null);
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// "A, B +2"
function names(list, describe = ipo => short(ipo.name)) {
  const shown = list.slice(0, MAX_NAMES).map(describe);
  const more = list.length - shown.length;
  return more > 0 ? `${shown.join(", ")} +${more}` : shown.join(", ");
}

const all = board => STATUSES.flatMap(s => board[s] || []);
const watchSet = prefs => new Set((prefs?.watch || []).map(String));
const isWatched = (set, ipo) => set.has(normName(ipo.name));
// Watched IPOs first, then the highest GMP: the ones a person most likely cares about
const ranked = (list, prefs) => {
  const set = watchSet(prefs);
  return [...list].sort((a, b) => (isWatched(set, b) - isWatched(set, a)) || ((gmpPct(b) ?? -1e9) - (gmpPct(a) ?? -1e9)));
};
const star = (list, prefs) => (list.some(i => isWatched(watchSet(prefs), i)) ? "★ " : "");

// Notifications are read at a glance: a title that says what matters, and a body of one short line.

// 9:30 AM: today's main event. null when nothing happens.
function morningBrief(board, today, prefs) {
  const list = all(board);
  const lastDay = ranked((board.open || []).filter(i => i.closeDate === today), prefs);
  const listing = ranked(list.filter(i => i.listingDate === today), prefs);
  const allotment = ranked(list.filter(i => i.allotmentDate === today), prefs);
  const opening = ranked(list.filter(i => i.openDate === today), prefs);

  // The most urgent thing first: closing today (last chance to bid), then listing, allotment, opening
  const parts = [
    lastDay.length && { title: `⏰ ${plural(lastDay.length, "IPO closes", "IPOs close")} today`, list: lastDay },
    listing.length && { title: `🚀 ${plural(listing.length, "IPO lists", "IPOs list")} at 10 AM`, list: listing },
    allotment.length && { title: `🔔 ${plural(allotment.length, "allotment", "allotments")} today`, list: allotment },
    opening.length && { title: `🟢 ${plural(opening.length, "IPO opens", "IPOs open")} today`, list: opening }
  ].filter(Boolean);
  if (!parts.length) return null;
  const [main, next] = parts;
  return {
    type: "brief",
    title: `${star(main.list, prefs)}${main.title}`,
    body: next ? `${names(main.list)} · ${next.title.replace(/^\S+\s/, "")}` : names(main.list),
    url: "/#/home",
    tag: `brief-morning-${today}`
  };
}

// 3:30 PM: how the IPOs closing today ended up, else what opens tomorrow. null when quiet.
function closingBrief(board, today, prefs) {
  const list = all(board);
  const lastDay = ranked((board.open || []).filter(i => i.closeDate === today), prefs);
  const opening = ranked(list.filter(i => i.openDate === addDays(today, 1)), prefs);
  if (lastDay.length) {
    const top = lastDay[0];
    const g = gmpPct(top);
    return {
      type: "brief",
      title: `${star([top], prefs)}📊 ${short(top.name)}: ${[subX(top), g === null ? null : `premium ${pct(g)}`].filter(Boolean).join(" · ") || "closes today"}`,
      body: lastDay.length > 1 ? `${plural(lastDay.length - 1, "more IPO closes", "more IPOs close")} today. Bid by 5 PM.` : "Last day. Bid by 5 PM.",
      url: "/#/ipos",
      tag: `brief-closing-${today}`
    };
  }
  if (opening.length) {
    return {
      type: "brief",
      title: `${star(opening, prefs)}📆 ${plural(opening.length, "IPO opens", "IPOs open")} tomorrow`,
      body: names(opening),
      url: "/#/ipos",
      tag: `brief-closing-${today}`
    };
  }
  return null;
}

// IPOs that listed today and already have a listing price, minus those announced before
function listedToday(board, today, alreadySent = []) {
  const sent = new Set(alreadySent);
  return (board.listed || []).filter(i => i.listingDate === today && typeof i.listingGain === "number" && !sent.has(normName(i.name)));
}

// Listing results: "🚀 Monomark listed +18.5%" / "Unlisted price said +19.6%"
function listingBrief(ipos, today) {
  if (!ipos.length) return null;
  const best = [...ipos].sort((a, b) => b.listingGain - a.listingGain);
  const one = best[0];
  const g = gmpPct(one);
  return {
    type: "listing",
    title: best.length === 1
      ? `🚀 ${short(one.name)} listed ${pct(one.listingGain)}`
      : `🚀 ${best.length} IPOs listed today`,
    body: best.length === 1
      ? (g !== null ? `Unlisted price said ${pct(g)}. Tap for your profit.` : "Tap for your profit.")
      : names(best, i => `${short(i.name)} ${pct(i.listingGain)}`),
    url: "/#/tracker",
    tag: `listing-${today}-${ipos.map(i => normName(i.name)).join("-").slice(0, 60)}`
  };
}

/* ---------------- Price alerts ---------------- */
const METRICS = {
  gmp: { label: "Unlisted premium", value: i => (i.gmp === null || i.gmp === undefined ? null : Number(i.gmp)), text: v => `₹${v.toLocaleString("en-IN", { maximumFractionDigits: 2 })}` },
  gmpPct: { label: "Unlisted premium", value: gmpPct, text: v => `${v.toFixed(1)}%` },
  sub: { label: "Subscription", value: i => (i.subscription?.total ? Number(i.subscription.total) : null), text: v => `${v.toFixed(2)}×` }
};

// Alerts that are now true and haven't fired yet -> [{ alert, ipo, value }]
function dueAlerts(board, alerts = [], fired = []) {
  const done = new Set(fired);
  const live = new Map();
  for (const ipo of [...(board.upcoming || []), ...(board.open || []), ...(board.closed || [])]) live.set(normName(ipo.name), ipo);
  const due = [];
  for (const alert of alerts) {
    if (done.has(alert.id)) continue;
    const ipo = live.get(alert.key);
    const metric = METRICS[alert.metric];
    if (!ipo || !metric) continue;
    const value = metric.value(ipo);
    if (value !== null && !Number.isNaN(value) && value >= alert.above) due.push({ alert, ipo, value });
  }
  return due;
}

function alertMessage({ alert, ipo, value }) {
  const m = METRICS[alert.metric];
  return {
    type: "price-alert",
    title: `🎯 ${short(ipo.name)}: ${m.label} ${m.text(value)}`,
    body: `Above your ${m.text(alert.above)} alert${ipo.status === "open" ? ", bidding is open" : ""}.`,
    url: "/#/ipos",
    tag: `alert-${alert.id}`
  };
}

module.exports = { morningBrief, closingBrief, listedToday, listingBrief, dueAlerts, alertMessage, METRICS, short };
