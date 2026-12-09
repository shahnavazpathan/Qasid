import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useStoredState } from "../../shared/hooks/useStoredState.js";
import { normName } from "../../shared/lib/names.js";
import { issuePrice } from "../../shared/lib/ipo.js";
import { useMarket } from "../market/market.controller.jsx";
import { usePans } from "../pans/pans.controller.jsx";
import { outcome } from "./tracker.logic.js";

// The application tracker: every IPO application (IPO, PAN, lots), its allotment and its profit or loss.
// Kept on this device only. It fills itself in: each allotment check adds the PANs that applied, with what
// they got, and listing prices come from the IPO board.
//
// entry: { id, ipo, key, pan, lots, appliedShares, allottedShares, status: "applied" | "allotted" | "not-allotted",
//          price, lotSize, type, listingDate, listingPrice, sellPrice, at, source: "check" | "manual" }
const MAX_ENTRIES = 500;
const TrackerContext = createContext(null);
export const useTracker = () => useContext(TrackerContext);

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const slot = (key, pan) => `${key}|${pan || ""}`;

export function TrackerProvider({ children }) {
  const [entries, setEntries] = useStoredState("tracker", []);
  // Auto-added applications the user deleted: never added again
  const [dismissed, setDismissed] = useStoredState("trackerDismissed", []);
  const { history, memberFor } = usePans();
  const market = useMarket();

  const ipoFor = useCallback(key => {
    if (!key) return null;
    return market.all.find(i => normName(i.name) === key)
      || market.all.find(i => { const n = normName(i.name); return n && (n.startsWith(key) || key.startsWith(n)); })
      || null;
  }, [market.all]);

  // 1. Applications found by allotment checks (Saved PANs history): add new ones, update their result
  useEffect(() => {
    const skip = new Set(dismissed);
    setEntries(prev => {
      const bySlot = new Map(prev.map(e => [slot(e.key, e.pan), e]));
      let changed = false;
      const next = [...prev];
      for (const [pan, past] of Object.entries(history || {})) {
        for (const h of past) {
          if (h.status !== "allotted" && h.status !== "not-allotted") continue;
          const key = normName(h.ipo);
          if (!key || skip.has(slot(key, pan))) continue;
          const found = bySlot.get(slot(key, pan));
          const result = { status: h.status, allottedShares: h.shares || 0, appliedShares: h.applied || null };
          if (!found) {
            const e = { id: newId(), ipo: h.ipo, key, pan, lots: null, ...result, price: null, lotSize: null, type: null, listingDate: null, listingPrice: null, sellPrice: null, at: h.at || Date.now(), source: "check" };
            next.push(e);
            bySlot.set(slot(key, pan), e);
            changed = true;
          } else if (found.status !== h.status || (found.source === "check" && found.allottedShares !== result.allottedShares)) {
            // A newer check result; never overwrite what the user typed for applied shares
            const updated = { ...found, ...result, appliedShares: found.appliedShares || result.appliedShares };
            next[next.indexOf(found)] = updated;
            bySlot.set(slot(key, pan), updated);
            changed = true;
          }
        }
      }
      return changed ? next.slice(-MAX_ENTRIES) : prev;
    });
  }, [history, dismissed, setEntries]);

  // 2. Fill in price, lot size and listing price from the IPO board (frozen in the entry, so they survive the
  //    IPO dropping off the board)
  useEffect(() => {
    if (!market.board) return;
    setEntries(prev => {
      let changed = false;
      const next = prev.map(e => {
        const ipo = ipoFor(e.key);
        if (!ipo) return e;
        const patch = {};
        if (!e.price && issuePrice(ipo)) patch.price = issuePrice(ipo);
        if (!e.lotSize && ipo.lotSize) patch.lotSize = ipo.lotSize;
        if (!e.type && ipo.type) patch.type = ipo.type;
        if (ipo.listingDate && e.listingDate !== ipo.listingDate) patch.listingDate = ipo.listingDate;
        if (ipo.status === "listed" && ipo.listingPrice && e.listingPrice !== ipo.listingPrice) patch.listingPrice = ipo.listingPrice;
        if (!e.lots && e.appliedShares && (patch.lotSize || e.lotSize)) patch.lots = Math.max(1, Math.round(e.appliedShares / (patch.lotSize || e.lotSize)));
        if (!Object.keys(patch).length) return e;
        changed = true;
        return { ...e, ...patch };
      });
      return changed ? next : prev;
    });
    // entries.length: also fill in an application just added
  }, [market.board, ipoFor, setEntries, entries.length]);

  const save = useCallback(entry => {
    setEntries(prev => {
      const key = entry.key || normName(entry.ipo);
      const full = { source: "manual", at: Date.now(), status: "applied", ...entry, key, id: entry.id || newId() };
      const i = prev.findIndex(e => e.id === full.id);
      return i >= 0 ? prev.map(e => (e.id === full.id ? full : e)) : [...prev, full].slice(-MAX_ENTRIES);
    });
  }, [setEntries]);

  const remove = useCallback(id => {
    const gone = entries.find(e => e.id === id);
    if (!gone) return () => {};
    setEntries(prev => prev.filter(e => e.id !== id));
    if (gone.source === "check") setDismissed(prev => [...new Set([...prev, slot(gone.key, gone.pan)])].slice(-1000));
    return () => {
      setEntries(prev => [...prev, gone]);
      setDismissed(prev => prev.filter(s => s !== slot(gone.key, gone.pan)));
    };
  }, [entries, setEntries, setDismissed]);

  // Entries with their IPO, member and outcome, newest first
  const rows = useMemo(() => entries.map(entry => {
    const ipo = ipoFor(entry.key);
    return { entry, ipo, member: entry.member || memberFor(entry.pan) || "", out: outcome(entry, ipo) };
  }).sort((a, b) => String(b.entry.listingDate || "").localeCompare(String(a.entry.listingDate || "")) || (b.entry.at || 0) - (a.entry.at || 0)), [entries, ipoFor, memberFor]);

  const value = useMemo(() => ({ entries, rows, save, remove, ipoFor }), [entries, rows, save, remove, ipoFor]);
  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}
