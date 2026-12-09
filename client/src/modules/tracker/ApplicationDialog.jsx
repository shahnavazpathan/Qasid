import { useEffect, useMemo, useState } from "react";
import { Button, Dialog, Icon } from "../../shared/ui/index.js";
import { displayName, normName } from "../../shared/lib/names.js";
import { issuePrice } from "../../shared/lib/ipo.js";
import { useT } from "../../shared/i18n/i18n.jsx";
import { useMarket } from "../market/market.controller.jsx";
import { usePans } from "../pans/pans.controller.jsx";
import { useTracker } from "./tracker.controller.jsx";

const numOrNull = v => (v === "" || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));
const Field = ({ label, children, note }) => (
  <label className="block">
    <span className="text-[13px] font-semibold text-ink-2">{label}</span>
    <div className="mt-1">{children}</div>
    {note && <span className="block mt-1 text-[11.5px] text-ink-3">{note}</span>}
  </label>
);
const inputCls = "w-full h-11 px-3.5 rounded-xl bg-raised text-[15px] font-semibold outline-none focus:ring-2 focus:ring-brand";

// Add an application by hand, or edit one (lots, allotted shares, selling price)
export function ApplicationDialog({ open, onClose, onSaved, entry, presetIpo }) {
  const t = useT();
  const market = useMarket();
  const { pans, labelFor } = usePans();
  const tracker = useTracker();
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!open) return;
    if (entry) {
      setForm({ ipo: entry.ipo, pan: entry.pan || "", lots: entry.lots ?? "", allottedShares: entry.allottedShares ?? "", status: entry.status, price: entry.price ?? "", sellPrice: entry.sellPrice ?? "" });
    } else {
      const ipo = presetIpo;
      setForm({ ipo: ipo ? displayName(ipo.name) : "", pan: pans[0]?.pan || "", lots: ipo?.type === "SME" ? 2 : 1, allottedShares: "", status: "applied", price: ipo ? issuePrice(ipo) ?? "" : "", sellPrice: "" });
    }
  }, [open, entry, presetIpo, pans]);

  const choices = useMemo(() => market.all.filter(i => i.status !== "upcoming").map(i => displayName(i.name)), [market.all]);
  const picked = useMemo(() => market.all.find(i => normName(i.name) === normName(form.ipo || "")), [market.all, form.ipo]);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  // Picking an IPO from the list fills in its price
  useEffect(() => {
    if (picked && !entry && !form.price) setForm(f => ({ ...f, price: issuePrice(picked) ?? "" }));
  }, [picked, entry, form.price]);

  const submit = e => {
    e.preventDefault();
    if (!String(form.ipo || "").trim()) return;
    const lotSize = picked?.lotSize || entry?.lotSize || null;
    const lots = numOrNull(form.lots);
    const allotted = numOrNull(form.allottedShares);
    // Shares allotted settle the result; otherwise the chosen result stands
    const status = allotted > 0 ? "allotted" : form.status === "allotted" && allotted === 0 ? "not-allotted" : form.status;
    tracker.save({
      ...(entry || {}),
      ipo: String(form.ipo).trim(),
      key: normName(form.ipo),
      pan: form.pan || "",
      lots,
      lotSize,
      appliedShares: lots && lotSize ? lots * lotSize : entry?.appliedShares ?? null,
      allottedShares: allotted,
      status,
      price: numOrNull(form.price),
      sellPrice: numOrNull(form.sellPrice),
      type: picked?.type || entry?.type || null
    });
    onSaved?.();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} label={entry ? t("Edit application") : t("Add application")}>
      <div className="flex items-center gap-3 mb-4">
        <span className="size-11 grid place-items-center rounded-2xl bg-brand text-on-brand"><Icon name="chart" className="size-5" /></span>
        <p className="font-extrabold text-[17px]">{entry ? t("Edit application") : t("Add application")}</p>
      </div>
      <form onSubmit={submit} className="space-y-3.5">
        <Field label={t("IPO")}>
          <input list="tracker-ipos" value={form.ipo || ""} onChange={set("ipo")} className={inputCls} placeholder={t("Company name")} required disabled={!!entry && entry.source === "check"} />
          <datalist id="tracker-ipos">{choices.map(c => <option key={c} value={c} />)}</datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("PAN")}>
            <select value={form.pan || ""} onChange={set("pan")} className={inputCls} disabled={!!entry && entry.source === "check"}>
              <option value="">{t("No PAN")}</option>
              {pans.map(p => <option key={p.pan} value={p.pan}>{labelFor(p.pan) || p.pan}</option>)}
            </select>
          </Field>
          <Field label={t("Lots applied")}>
            <input inputMode="numeric" value={form.lots ?? ""} onChange={set("lots")} className={inputCls} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Result")}>
            <select value={form.status || "applied"} onChange={set("status")} className={inputCls}>
              <option value="applied">{t("Awaiting allotment")}</option>
              <option value="allotted">{t("Allotted")}</option>
              <option value="not-allotted">{t("Not allotted")}</option>
            </select>
          </Field>
          <Field label={t("Shares allotted")}>
            <input inputMode="numeric" value={form.allottedShares ?? ""} onChange={set("allottedShares")} className={inputCls} placeholder="0" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Issue price ₹")}>
            <input inputMode="decimal" value={form.price ?? ""} onChange={set("price")} className={inputCls} />
          </Field>
          <Field label={t("Sold at ₹")} note={t("Leave empty to use the listing price")}>
            <input inputMode="decimal" value={form.sellPrice ?? ""} onChange={set("sellPrice")} className={inputCls} placeholder={entry?.listingPrice ? String(entry.listingPrice) : ""} />
          </Field>
        </div>
        <div className="flex gap-2 pt-1">
          <Button type="submit" variant="primary" className="flex-1">{t("Save")}</Button>
          <Button variant="outline" onClick={onClose}>{t("Cancel")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
