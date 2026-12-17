// Unlisted (pre-listing) price of upcoming and open IPOs, read from the public home page of IPO trackers that
// still publish it after SEBI's GMP advisory (Dec 2026). Each source gives an expected trading price per IPO.
// With more than one source the board uses their average and flags IPOs where they disagree.
// Nothing here is official exchange data.
// IPO Premium (ipopremium.in) also publishes it but blocks server requests, so it is not used.
const { axios, browserHeaders, decodeHtml } = require("./http");

const SOURCES = {
  ipoWatch: { label: "IPOWatch", url: "https://ipowatch.in/" }
};

const price = v => {
  const n = parseFloat(String(v ?? "").replace(/,/g, ""));
  return isFinite(n) && n > 0 ? n : null;
};

// The home page embeds its IPO list as JSON (escaped inside the page's script payload)
function parseIpoWatch(html) {
  const text = String(html).replace(/\\"/g, '"');
  const rows = [];
  const re = /\{"id":\d+,"slug":"[^"]*","name":"([^"]+)"[^{}]*?"issuePrice":(null|[\d.]+),"estPrice":(null|[\d.]+)/g;
  const seen = new Set();
  let m;
  while ((m = re.exec(text)) !== null) {
    const name = decodeHtml(m[1]).trim();
    const value = price(m[3]);
    if (!name || !value || seen.has(name)) continue;
    seen.add(name);
    rows.push({ name, price: value });
  }
  return rows;
}

async function fetchSource(key, parse) {
  const res = await axios.get(SOURCES[key].url, { headers: browserHeaders({ accept: "text/html" }), timeout: 20000 });
  const rows = parse(String(res.data));
  if (rows.length === 0) throw new Error(`${SOURCES[key].label}: no unlisted prices found (page layout changed?)`);
  return rows;
}

// Combine the sources for one IPO. `base` is the upper end of the price band (or the issue price).
// Returns null when no source has a usable figure.
function combine(quotes, base) {
  // Drop figures that are clearly not a price for this issue (a typo, or a different IPO with a similar name)
  const usable = quotes.filter(q => !base || (q.price >= base * 0.3 && q.price <= base * 5));
  if (usable.length === 0) return null;
  const avg = usable.reduce((s, q) => s + q.price, 0) / usable.length;
  const unlistedPrice = Math.round(avg * 100) / 100;
  const spread = usable.length > 1 && base ? (Math.max(...usable.map(q => q.price)) - Math.min(...usable.map(q => q.price))) / base * 100 : 0;
  return {
    unlistedPrice,
    unlistedSources: usable.map(q => ({ source: q.source, price: q.price })),
    // Sources more than 10% of the issue price apart: show it, but say they disagree
    unlistedDisputed: spread > 10,
    premium: base ? Math.round((unlistedPrice - base) * 100) / 100 : null,
    premiumPercent: base ? Math.round(((unlistedPrice - base) / base) * 10000) / 100 : null
  };
}

module.exports = { SOURCES, fetchSource, parseIpoWatch, combine };
