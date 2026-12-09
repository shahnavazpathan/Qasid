// Listing history and how well GMP predicted it, from every IPO Qasid has a page for (live board + saved snapshots).
// GMP is the grey market's guess of the listing gain; comparing it with the real listing gain shows how far to trust it.

const gmpPctOf = ipo => (ipo.gmp !== null && ipo.gmp !== undefined && ipo.priceMax ? (Number(ipo.gmp) / ipo.priceMax) * 100 : null);
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

// Listed IPOs with a known listing gain, newest first
function listings(entries) {
  const seen = new Set();
  return entries
    .filter(e => e.ipo.status === "listed" && typeof e.ipo.listingGain === "number" && Number.isFinite(e.ipo.listingGain) && e.ipo.listingDate)
    .filter(e => (seen.has(e.slug) ? false : seen.add(e.slug)))
    .map(({ ipo, slug }) => {
      const gmpPct = gmpPctOf(ipo);
      return {
        name: ipo.name,
        slug,
        type: ipo.type === "SME" ? "SME" : "Mainboard",
        listingDate: ipo.listingDate,
        issuePrice: ipo.issuePrice || ipo.priceMax || null,
        listingPrice: ipo.listingPrice ?? null,
        listingGain: round(ipo.listingGain, 2),
        gmpPct: gmpPct === null ? null : round(gmpPct, 2),
        miss: gmpPct === null ? null : round(ipo.listingGain - gmpPct, 2),
        subscription: ipo.subscription?.total ?? null
      };
    })
    .sort((a, b) => b.listingDate.localeCompare(a.listingDate));
}

// How close GMP came: average miss, share within ±5 points, and how often it got the direction right
function accuracy(rows) {
  const withGmp = rows.filter(r => r.miss !== null);
  if (!withGmp.length) return null;
  const abs = withGmp.map(r => Math.abs(r.miss));
  const within5 = abs.filter(a => a <= 5).length;
  // Direction: both gain, both loss, or GMP ~0 and listing ~flat
  const direction = withGmp.filter(r => (r.gmpPct > 1 && r.listingGain > 0) || (r.gmpPct < -1 && r.listingGain < 0) || (Math.abs(r.gmpPct) <= 1 && Math.abs(r.listingGain) <= 5)).length;
  const sorted = [...abs].sort((a, b) => a - b);
  return {
    count: withGmp.length,
    averageMiss: round(abs.reduce((s, a) => s + a, 0) / abs.length),
    medianMiss: round(sorted[Math.floor(sorted.length / 2)]),
    within5Pct: Math.round((within5 / withGmp.length) * 100),
    directionPct: Math.round((direction / withGmp.length) * 100),
    // Positive: listings beat GMP on average; negative: GMP was too optimistic
    bias: round(withGmp.reduce((s, r) => s + r.miss, 0) / withGmp.length)
  };
}

function summary(entries, { recent = 40 } = {}) {
  const rows = listings(entries);
  const year = new Date(Date.now() + 5.5 * 3600e3).getUTCFullYear();
  const thisYear = rows.filter(r => r.listingDate.startsWith(String(year)));
  const byGain = [...thisYear].sort((a, b) => b.listingGain - a.listingGain);
  return {
    accuracy: accuracy(rows),
    accuracyByType: { Mainboard: accuracy(rows.filter(r => r.type === "Mainboard")), SME: accuracy(rows.filter(r => r.type === "SME")) },
    year,
    yearStats: thisYear.length ? {
      count: thisYear.length,
      averageGain: round(thisYear.reduce((s, r) => s + r.listingGain, 0) / thisYear.length),
      positivePct: Math.round((thisYear.filter(r => r.listingGain > 0).length / thisYear.length) * 100)
    } : null,
    best: byGain.slice(0, 5),
    worst: byGain.slice(-5).reverse(),
    recent: rows.slice(0, recent)
  };
}

module.exports = { listings, accuracy, summary, gmpPctOf };
