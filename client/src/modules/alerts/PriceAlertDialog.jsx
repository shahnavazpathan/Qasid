import { useState } from "react";
import { Button, Dialog, Icon, useToast } from "../../shared/ui/index.js";
import { estimate } from "../../shared/lib/ipo.js";
import { useT } from "../../shared/i18n/i18n.jsx";
import { useAlerts } from "./alerts.controller.jsx";

const METRICS = [
  { value: "gmpPct", label: "Premium %", unit: "%", current: ipo => estimate(ipo)?.pct },
  { value: "gmp", label: "Premium ₹", unit: "₹", current: ipo => estimate(ipo)?.gmp },
  { value: "sub", label: "Subscription", unit: "×", current: ipo => ipo.subscription?.total }
];
const show = (m, v) => (v === null || v === undefined ? "—" : m.unit === "₹" ? `₹${Number(v).toFixed(0)}` : `${Number(v).toFixed(m.unit === "×" ? 2 : 1)}${m.unit}`);

// "Tell me when X's GMP or subscription goes above ..." for one IPO
export function PriceAlertDialog({ ipo, open, onClose }) {
  const a = useAlerts();
  const t = useT();
  const toast = useToast();
  const [metric, setMetric] = useState("gmpPct");
  const [value, setValue] = useState("");
  const m = METRICS.find(x => x.value === metric);
  const existing = a.alertsFor(ipo.name);

  const save = async e => {
    e.preventDefault();
    const n = Number(value);
    if (!value || !Number.isFinite(n)) return;
    if (a.push !== "on") {
      const status = await a.turnOn();
      if (status !== "on") return;
    }
    a.addPriceAlert(ipo.name, metric, n);
    toast(t("Alert set: you'll get a notification when it goes above {v}", { v: show(m, n) }), null, "success");
    setValue("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} label={t("Price alert")}>
      <div className="flex items-start gap-3">
        <span className="size-11 shrink-0 grid place-items-center rounded-2xl bg-brand text-on-brand"><Icon name="bell" className="size-5" /></span>
        <div className="min-w-0">
          <p className="font-extrabold text-[17px] leading-snug">{t("Price alert")}</p>
          <p className="text-[13px] text-ink-3 truncate">{ipo.name}</p>
        </div>
      </div>

      <form onSubmit={save} className="mt-5 space-y-4">
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("Alert on")}>
          {METRICS.map(x => (
            <button
              type="button" key={x.value} role="radio" aria-checked={metric === x.value} onClick={() => setMetric(x.value)}
              className={`rounded-xl px-2 py-2.5 text-center ${metric === x.value ? "bg-brand text-on-brand" : "bg-raised text-ink-2"}`}
            >
              <span className="block text-[13px] font-bold">{t(x.label)}</span>
              <span className="block text-[11.5px] opacity-80">{t("now")} {show(x, x.current(ipo))}</span>
            </button>
          ))}
        </div>
        <label className="block">
          <span className="text-[13px] font-semibold text-ink-2">{t("Notify me when it goes above")}</span>
          <div className="mt-1.5 flex items-center gap-2 h-12 px-4 rounded-2xl bg-raised focus-within:ring-2 focus-within:ring-brand">
            {m.unit === "₹" && <span className="font-bold text-ink-3">₹</span>}
            <input
              autoFocus inputMode="decimal" value={value} onChange={e => setValue(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder={m.unit === "×" ? "10" : m.unit === "%" ? "20" : "50"}
              className="flex-1 min-w-0 bg-transparent outline-none text-[16px] font-bold"
              aria-label={t("Notify me when it goes above")}
            />
            {m.unit !== "₹" && <span className="font-bold text-ink-3">{m.unit}</span>}
          </div>
        </label>
        {a.push !== "on" && <p className="text-[12.5px] text-ink-3">{t("Saving turns on notifications for this device.")}</p>}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" className="flex-1" disabled={!value}>{t("Set alert")}</Button>
          <Button variant="outline" onClick={onClose}>{t("Cancel")}</Button>
        </div>
      </form>

      {existing.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-[13px] font-semibold text-ink-2 mb-2">{t("Alerts for this IPO")}</p>
          <ul className="space-y-1.5">
            {existing.map(al => {
              const mm = METRICS.find(x => x.value === al.metric);
              return (
                <li key={al.id} className="flex items-center justify-between rounded-xl bg-raised/70 pl-3 pr-1 py-1 text-[13.5px]">
                  <span>{t(mm?.label || "")} ≥ {mm ? show(mm, al.above) : al.above}</span>
                  <button onClick={() => a.removePriceAlert(al.id)} aria-label={t("Remove")} className="size-8 grid place-items-center rounded-lg text-ink-3 hover:text-loss">
                    <Icon name="close" className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Dialog>
  );
}
