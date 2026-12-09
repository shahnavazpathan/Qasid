// Web Push (installed PWA)
const storeLib = require("../lib/store");
const push = require("../lib/push");

// Browsers' push services. Only these are accepted, so nobody can make the server POST to arbitrary hosts.
// localhost is allowed off Render for scripts/test-push.js.
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^(.+\.)?push\.apple\.com$/, /^.+\.notify\.windows\.com$/, /^(.+\.)?push\.services\.mozilla\.com$/];
function pushHostAllowed(endpoint) {
  let host;
  try { host = new URL(endpoint).hostname; } catch { return false; }
  if (!process.env.RENDER && host === "localhost") return true;
  return PUSH_HOSTS.some(re => re.test(host));
}

function validSubscription(sub) {
  return sub && typeof sub.endpoint === "string" && /^https:\/\//.test(sub.endpoint) && sub.endpoint.length < 1000 && pushHostAllowed(sub.endpoint) &&
    sub.keys && typeof sub.keys.p256dh === "string" && typeof sub.keys.auth === "string" &&
    sub.keys.p256dh.length < 200 && sub.keys.auth.length < 100;
}

function publicKey(req, res) {
  const key = push.getPublicKey();
  if (!key) return res.status(503).json({ success: false, error: "Push not ready." });
  res.json({ success: true, publicKey: key });
}

async function subscribe(req, res) {
  const sub = req.body?.subscription;
  if (!validSubscription(sub)) return res.status(400).json({ success: false, error: "Invalid subscription." });
  const platform = String(req.body?.platform || "").slice(0, 20);
  try {
    await storeLib.store().upsertWebSub({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, { platform });
    res.json({ success: true });
  } catch (err) {
    console.error("[PUSH] subscribe:", err.message);
    res.status(500).json({ success: false, error: "Could not save subscription." });
  }
}

async function unsubscribe(req, res) {
  const endpoint = String(req.body?.endpoint || "");
  if (!endpoint) return res.status(400).json({ success: false, error: "Missing endpoint." });
  await storeLib.store().removeWebSub(endpoint).catch(() => {});
  res.json({ success: true });
}

// Lets a user confirm alerts work on their device; only sends to the caller's own subscription
async function test(req, res) {
  const sub = req.body?.subscription;
  if (!validSubscription(sub)) return res.status(400).json({ success: false, error: "Invalid subscription." });
  const result = await push.sendWebPush([sub], {
    type: "test", title: "Qasid alerts are on ✅", body: "You'll get a notification here the moment a new IPO allotment is out.", url: "/#/home", tag: "qasid-test"
  });
  res.json({ success: result.sent === 1, error: result.sent ? undefined : "Couldn't reach this device." });
}

// What this device wants on top of allotment alerts: the 9:30 AM / 3:30 PM briefs, listing results, the IPOs it
// watches (named first in briefs) and its price alerts. Keyed by the subscription's endpoint, which only that
// browser knows; never linked to PANs or an account.
const MAX_WATCH = 100, MAX_ALERTS = 20;
const METRICS = ["gmp", "gmpPct", "sub"];
const cleanText = (v, max) => String(v ?? "").slice(0, max);

function cleanPrefs(raw = {}) {
  const watch = (Array.isArray(raw.watch) ? raw.watch : []).map(k => cleanText(k, 80)).filter(Boolean).slice(0, MAX_WATCH);
  const alerts = (Array.isArray(raw.alerts) ? raw.alerts : []).map(a => ({
    id: cleanText(a?.id, 40).replace(/[^\w-]/g, ""),
    key: cleanText(a?.key, 80),
    name: cleanText(a?.name, 120),
    metric: METRICS.includes(a?.metric) ? a.metric : null,
    above: Number(a?.above)
  })).filter(a => a.id && a.key && a.metric && Number.isFinite(a.above)).slice(0, MAX_ALERTS);
  return { briefs: raw.briefs !== false, listing: raw.listing !== false, watch, alerts };
}

async function savePrefs(req, res) {
  const endpoint = String(req.body?.endpoint || "");
  if (!endpoint) return res.status(400).json({ success: false, error: "Missing endpoint." });
  const prefs = cleanPrefs(req.body?.prefs);
  try {
    const sub = await storeLib.store().getWebSub(endpoint);
    if (!sub) return res.status(404).json({ success: false, error: "Alerts are not on for this device." });
    // Forget fired alerts that were removed, so setting the same alert again can fire again
    const ids = new Set(prefs.alerts.map(a => a.id));
    await storeLib.store().updateWebSub(endpoint, { prefs, firedAlerts: (sub.firedAlerts || []).filter(id => ids.has(id)) });
    res.json({ success: true, prefs });
  } catch (err) {
    console.error("[PUSH] prefs:", err.message);
    res.status(500).json({ success: false, error: "Could not save your alert settings." });
  }
}

module.exports = { publicKey, subscribe, unsubscribe, test, savePrefs, cleanPrefs };
