// Text of the scheduled push notifications: the morning brief (9:30 AM), the market-close brief (3:30 PM),
// the listing-day results and the user's own price alerts. Pure functions of the IPO board, so they are easy to test.
const { normName } = require("./market");

const STATUSES = ["open", "upcoming", "closed", "listed"];
const MAX_NAMES = 3;

const short = name => String(name || "")
  .replace(/^\[[^\]]+\]\s*/, "")
  .replace(/\s+(Limited|Ltd\.?)$/i, "")
  .trim();
const pct = n => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;
const gmpPct = ipo => (ipo.gmp !== null && ipo.gmp !== undefined && ipo.priceMax ? (ipo.gmp / ipo.priceMax) * 100 : null);
const subX = ipo => (ipo.subscription?.total ? `${Number(ipo.subscription.total).toFixed(1)}×` : null);
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const dayLabel = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

// "A, B and 2 more"
function names(list, describe = ipo => short(ipo.name)) {
  const shown = list.slice(0, MAX_NAMES).map(describe);
  const more = list.length - shown.length;
  return more > 0 ? `${shown.join(", ")} +${more} more` : shown.join(", ");
}

const all = board => STATUSES.flatMap(s => board[s] || []);
const watchSet = prefs => new Set((prefs?.watch || []).map(String));
const isWatched = (set, ipo) => set.has(normName(ipo.name));

// The watched IPOs that have something happening on `day`, as one line ("★ X opens today · Y lists today")
function watchedLine(board, day, prefs, when = "today") {
  const set = watchSet(prefs);
  if (!set.size) return null;
  const bits = [];
  for (const ipo of all(board)) {
    if (!isWatched(set, ipo)) continue;
    const name = short(ipo.name);
    if (ipo.openDate === day) bits.push(`${name} opens ${when}`);
    else if (ipo.status === "open" && ipo.closeDate === day) bits.push(`${name}: last day ${when}`);
    else if (ipo.allotmentDate === day) bits.push(`${name}: allotment ${when}`);
    else if (ipo.listingDate === day) bits.push(`${name} lists ${when}`);
  }
  return bits.length ? `★ ${bits.slice(0, 3).join(" · ")}` : null;
}

// 9:30 AM: what happens today. null when nothing does.
function morningBrief(board, today, prefs) {
  const list = all(board);
  const open = (board.open || []);
  const lastDay = open.filter(i => i.closeDate === today);
  const allotment = list.filter(i => i.allotmentDate === today);
  const listing = list.filter(i => i.listingDate === today);
  const lines = [watchedLine(board, today, prefs)];
  if (open.length) {
    lines.push(`🟢 ${open.length} open: ${names(open, i => `${short(i.name)}${i.closeDate === today ? " (last day)" : ""}`)}`);
  }
  if (allotment.length) lines.push(`🔔 Allotment today: ${names(allotment)}`);
  if (listing.length) {
    lines.push(`🚀 Lists at 10 AM: ${names(listing, i => { const g = gmpPct(i); return g === null ? short(i.name) : `${short(i.name)} (GMP ${pct(g)})`; })}`);
  }
  const body = lines.filter(Boolean);
  if (!open.length && !allotment.length && !listing.length) return null;
  return {
    type: "brief",
    title: `☀️ IPO brief · ${dayLabel(today)}${lastDay.length ? " · " + lastDay.length + (lastDay.length === 1 ? " closes today" : " close today") : ""}`,
    body: body.join("\n"),
    url: "/#/home",
    tag: `brief-morning-${today}`
  };
}

// 3:30 PM, at market close: subscription and GMP of open IPOs, and what comes tomorrow. null when quiet.
function closingBrief(board, today, prefs) {
  const list = all(board);
  const open = [...(board.open || [])].sort((a, b) => (b.subscription?.total || 0) - (a.subscription?.total || 0));
  const lastDay = open.filter(i => i.closeDate === today);
  const others = open.filter(i => i.closeDate !== today);
  const tomorrow = addDays(today, 1);
  const opening = list.filter(i => i.openDate === tomorrow);
  const allotment = list.filter(i => i.allotmentDate === tomorrow);
  const describe = i => {
    const g = gmpPct(i);
    return [short(i.name), subX(i), g === null ? null : `GMP ${pct(g)}`].filter(Boolean).join(" ");
  };
  const lines = [watchedLine(board, tomorrow, prefs, "tomorrow")];
  if (lastDay.length) lines.push(`⏰ Last day, bids till 5 PM: ${names(lastDay, describe)}`);
  if (others.length) lines.push(`🟢 Open: ${names(others, describe)}`);
  if (opening.length) lines.push(`📆 Opens tomorrow: ${names(opening)}`);
  if (allotment.length) lines.push(`🔔 Allotment tomorrow: ${names(allotment)}`);
  if (!open.length && !opening.length && !allotment.length) return null;
  return {
    type: "brief",
    title: "📊 Market close · IPO update",
    body: lines.filter(Boolean).join("\n"),
    url: lastDay.length || others.length ? "/#/ipos" : "/#/home",
    tag: `brief-closing-${today}`
  };
}

// IPOs that listed today and already have a listing price, minus those announced before
function listedToday(board, today, alreadySent = []) {
  const sent = new Set(alreadySent);
  return (board.listed || []).filter(i => i.listingDate === today && typeof i.listingGain === "number" && !sent.has(normName(i.name)));
}

// Listing results, e.g. "Monomark +18.5% (GMP said +19.6%)"
function listingBrief(ipos, today) {
  if (!ipos.length) return null;
  const describe = i => {
    const g = gmpPct(i);
    return `${short(i.name)} ${pct(i.listingGain)}${g === null ? "" : ` (GMP said ${pct(g)})`}`;
  };
  const best = [...ipos].sort((a, b) => b.listingGain - a.listingGain);
  return {
    type: "listing",
    title: ipos.length === 1
      ? `🚀 ${short(ipos[0].name)} listed ${pct(ipos[0].listingGain)}`
      : `🚀 ${ipos.length} IPOs listed today`,
    body: `${best.map(describe).join("\n")}\nTap to see your profit in the tracker.`,
    url: "/#/tracker",
    tag: `listing-${today}-${ipos.map(i => normName(i.name)).join("-").slice(0, 60)}`
  };
}

/* ---------------- Price alerts ---------------- */
const METRICS = {
  gmp: { label: "GMP", value: i => (i.gmp === null || i.gmp === undefined ? null : Number(i.gmp)), text: v => `₹${v.toLocaleString("en-IN", { maximumFractionDigits: 2 })}` },
  gmpPct: { label: "GMP", value: gmpPct, text: v => `${v.toFixed(1)}%` },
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
    body: `It went above your ${m.text(alert.above)} alert.${ipo.status === "open" ? " Bidding is open now." : ""} Tap for details.`,
    url: "/#/ipos",
    tag: `alert-${alert.id}`
  };
}

module.exports = { morningBrief, closingBrief, listedToday, listingBrief, dueAlerts, alertMessage, METRICS, short };
