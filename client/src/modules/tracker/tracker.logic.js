// Profit and loss maths for the application tracker. Pure functions, no React.
import { estimate } from "../../shared/lib/ipo.js";

export const UNASSIGNED = "Unassigned";

// One application's outcome:
//   kind "realised": allotted and listed (or sold) -> profit = shares x (exit - issue)
//   kind "expected": allotted, not listed yet      -> profit from today's GMP, if any
//   kind "none":     not allotted / pending        -> no profit, money only blocked while pending
export function outcome(entry, ipo) {
  const shares = Number(entry.allottedShares) || 0;
  const price = Number(entry.price) || 0;
  const exit = entry.sellPrice ?? entry.listingPrice ?? (ipo?.status === "listed" ? ipo.listingPrice : null) ?? null;
  if (shares > 0 && price && exit !== null && exit !== undefined) {
    const profit = shares * (Number(exit) - price);
    return { kind: "realised", profit, pct: ((Number(exit) - price) / price) * 100, invested: shares * price };
  }
  if (shares > 0 && price) {
    const e = ipo ? estimate(ipo) : null;
    return { kind: "expected", profit: e ? shares * e.gmp : null, pct: e ? e.pct : null, invested: shares * price };
  }
  const blocked = entry.status === "applied" && entry.appliedShares && price ? entry.appliedShares * price : 0;
  return { kind: "none", profit: 0, pct: null, invested: 0, blocked };
}

export const statusLabel = entry => ({
  allotted: "Allotted",
  "not-allotted": "Not allotted",
  applied: "Awaiting allotment"
})[entry.status] || "Applied";

export function summarise(rows) {
  const decided = rows.filter(r => r.entry.status === "allotted" || r.entry.status === "not-allotted");
  const allotted = rows.filter(r => r.entry.status === "allotted");
  const sum = (list, f) => list.reduce((s, r) => s + (f(r) || 0), 0);
  return {
    applications: rows.length,
    allotted: allotted.length,
    winRate: decided.length ? Math.round((allotted.length / decided.length) * 100) : null,
    invested: sum(allotted, r => r.out.invested),
    profit: sum(rows.filter(r => r.out.kind === "realised"), r => r.out.profit),
    expected: sum(rows.filter(r => r.out.kind === "expected"), r => r.out.profit),
    blocked: sum(rows, r => r.out.blocked)
  };
}

// { member: summary } for the family breakdown
export function byMember(rows) {
  const groups = new Map();
  for (const r of rows) {
    const m = r.member || UNASSIGNED;
    if (!groups.has(m)) groups.set(m, []);
    groups.get(m).push(r);
  }
  return [...groups.entries()].map(([member, list]) => ({ member, ...summarise(list) }))
    .sort((a, b) => b.profit + b.expected - (a.profit + a.expected));
}

export const yearOf = entry => String(entry.listingDate || new Date(entry.at || Date.now()).toISOString()).slice(0, 4);
