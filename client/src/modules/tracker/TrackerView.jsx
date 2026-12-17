import { useMemo, useState } from "react";
import { Button, CompanyLogo, Empty, Icon, useToast } from "../../shared/ui/index.js";
import { date, num } from "../../shared/lib/format.js";
import { downloadCsv } from "../../shared/lib/names.js";
import { shareCard } from "../../shared/lib/shareCard.js";
import { useT } from "../../shared/i18n/i18n.jsx";
import { maskPan } from "../pans/PanList.jsx";
import { useTracker } from "./tracker.controller.jsx";
import { ApplicationDialog } from "./ApplicationDialog.jsx";
import { byMember, statusLabel, summarise, UNASSIGNED, yearOf } from "./tracker.logic.js";

const money = n => `${n < 0 ? "−" : ""}₹${num(Math.abs(Math.round(n)))}`;
const signedMoney = n => (n === null || n === undefined ? "—" : `${n > 0 ? "+" : n < 0 ? "−" : ""}₹${num(Math.abs(Math.round(n)))}`);
const tone = n => (n > 0 ? "text-gain" : n < 0 ? "text-loss" : "text-ink-2");

const STATUS_CHIP = {
  allotted: "bg-gain-soft text-gain",
  "not-allotted": "bg-loss-soft text-loss",
  applied: "bg-upcoming-soft text-upcoming"
};

function Tile({ label, value, sub, valueClass = "" }) {
  return (
    <div className="card p-4 min-w-0">
      <p className={`text-[22px] sm:text-[26px] font-extrabold leading-tight truncate ${valueClass}`}>{value}</p>
      <p className="text-[12.5px] font-semibold text-ink-3">{label}</p>
      {sub && <p className="text-[11.5px] text-ink-3 mt-0.5">{sub}</p>}
    </div>
  );
}

export function TrackerView() {
  const t = useT();
  const toast = useToast();
  const { rows, remove } = useTracker();
  const [year, setYear] = useState("all");
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);

  const years = useMemo(() => [...new Set(rows.map(r => yearOf(r.entry)))].sort().reverse(), [rows]);
  const shown = useMemo(() => (year === "all" ? rows : rows.filter(r => yearOf(r.entry) === year)), [rows, year]);
  const s = useMemo(() => summarise(shown), [shown]);
  const members = useMemo(() => byMember(shown), [shown]);

  const exportCsv = () => downloadCsv(`qasid-ipo-tracker${year === "all" ? "" : `-${year}`}.csv`, [
    ["IPO", "PAN", "Member", "Lots", "Applied shares", "Status", "Allotted shares", "Issue price", "Listing date", "Listing price", "Sold at", "Profit/loss (Rs)", "Gain %", "Profit type"],
    ...shown.map(({ entry: e, member, out }) => [
      e.ipo, e.pan, member, e.lots ?? "", e.appliedShares ?? "", statusLabel(e), e.allottedShares ?? "", e.price ?? "",
      e.listingDate ?? "", e.listingPrice ?? "", e.sellPrice ?? "",
      out.profit === null ? "" : Math.round(out.profit), out.pct === null || out.pct === undefined ? "" : out.pct.toFixed(2),
      out.kind === "realised" ? "listed/sold" : out.kind === "expected" ? "expected from unlisted price" : ""
    ])
  ]);

  const shareYear = async () => {
    const label = year === "all" ? t("My IPO record") : t("My IPOs in {y}", { y: year });
    const total = s.profit + (s.expected || 0);
    const res = await shareCard({
      eyebrow: label,
      title: `${s.allotted} ${t("allotments from")} ${s.applications} ${t("applications")}`,
      big: signedMoney(s.profit),
      bigTone: s.profit < 0 ? "loss" : "gain",
      lines: [
        s.winRate !== null ? `${t("Win rate")} ${s.winRate}%` : null,
        s.expected ? `${t("Plus")} ${signedMoney(s.expected)} ${t("expected from unlisted price")}` : null,
        total ? `${t("Tracked with Qasid IPO tracker")}` : null
      ].filter(Boolean)
    }, { filename: "qasid-ipo-profit.png", text: `${label}: ${signedMoney(s.profit)}` });
    if (res === "downloaded") toast(t("Image saved"), null, "success");
  };

  const onRemove = id => {
    const undo = remove(id);
    toast(t("Application removed"), { label: t("Undo"), run: undo });
  };

  return (
    <div>
      <div className="mb-6 border-b border-line pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="size-2 rounded-full bg-gain animate-live" />
          <span className="text-[12px] font-mono uppercase tracking-widest text-ink-3">{t("Portfolio")}</span>
        </div>
        <h1 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight uppercase">{t("IPO TRACKER")}</h1>
        <p className="text-ink-2 mt-1 max-w-xl text-[14px]">{t("Every application, its allotment and your profit or loss. Allotment checks add your applications here automatically. Kept on this device.")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {["all", ...years].map(y => (
            <button key={y} onClick={() => setYear(y)} className={`h-9 px-3.5 rounded-xl text-[13px] font-bold shrink-0 ${year === y ? "bg-brand text-on-brand" : "bg-raised text-ink-2"}`}>
              {y === "all" ? t("All time") : y}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-1.5">
          <Button size="sm" variant="primary" onClick={() => setAdding(true)}><Icon name="plus" className="size-4" />{t("Add")}</Button>
          {rows.length > 0 && <Button size="sm" variant="outline" onClick={exportCsv}><Icon name="download" className="size-4" />CSV</Button>}
          {s.allotted > 0 && <Button size="sm" variant="outline" onClick={shareYear}><Icon name="share" className="size-4" />{t("Share")}</Button>}
        </div>
      </div>

      {rows.length === 0 ? (
        <Empty icon="chart" title={t("No applications yet")}>
          {t("Check any IPO's allotment for your saved PANs and the ones that applied appear here with their result. You can also add an application by hand.")}
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Tile label={t("Profit / loss")} value={signedMoney(s.profit)} valueClass={tone(s.profit)} sub={s.expected ? `${signedMoney(s.expected)} ${t("expected from unlisted price")}` : t("At listing price, or your selling price")} />
            <Tile label={t("Allotted")} value={`${s.allotted}/${s.applications}`} sub={s.winRate !== null ? `${t("Win rate")} ${s.winRate}%` : null} valueClass="text-gain" />
            <Tile label={t("Invested in allotments")} value={money(s.invested)} />
            <Tile label={t("Blocked, awaiting allotment")} value={money(s.blocked)} />
          </div>

          {members.length > 1 && (
            <section className="card p-4 mt-4">
              <h2 className="font-bold text-[15px] mb-2">{t("By family member")}</h2>
              <ul className="divide-y divide-line">
                {members.map(m => (
                  <li key={m.member} className="flex items-center gap-3 py-2.5 text-[14px]">
                    <span className="min-w-0 flex-1 font-semibold truncate">{m.member === UNASSIGNED ? t("Unassigned") : m.member}</span>
                    <span className="text-ink-3 text-[13px]">{m.allotted}/{m.applications} {t("allotted")}</span>
                    <span className={`w-28 text-right font-bold ${tone(m.profit)}`}>{signedMoney(m.profit)}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[12px] text-ink-3 mt-2">{t("Set who each PAN belongs to on the My PANs page.")}</p>
            </section>
          )}

          <ul className="mt-4 space-y-2">
            {shown.map(({ entry: e, ipo, member, out }) => (
              <li key={e.id} className="card px-3 sm:px-4 py-3 flex items-center gap-3">
                <CompanyLogo name={e.ipo} src={ipo?.logo} size={40} />
                <button onClick={() => setEditing(e)} className="min-w-0 flex-1 text-left">
                  <p className="font-bold text-[14.5px] truncate">{e.ipo}</p>
                  <p className="text-[12.5px] text-ink-3 truncate">
                    {[member, e.pan ? maskPan(e.pan) : null, e.lots ? `${e.lots} ${e.lots > 1 ? t("lots") : t("lot")}` : null, e.listingDate ? `${t("listed")} ${date(e.listingDate)}` : null].filter(Boolean).join(" · ")}
                  </p>
                </button>
                <div className="text-right shrink-0">
                  <span className={`inline-flex h-6 items-center px-2 rounded-full text-[11.5px] font-bold ${STATUS_CHIP[e.status] || STATUS_CHIP.applied}`}>
                    {e.status === "allotted" && e.allottedShares ? `${num(e.allottedShares)} ${t("shares")}` : t(statusLabel(e))}
                  </span>
                  {out.kind !== "none" && out.profit !== null && (
                    <p className={`mt-0.5 text-[13px] font-bold ${out.kind === "expected" ? "text-ink-3" : tone(out.profit)}`}>
                      {signedMoney(out.profit)}{out.kind === "expected" ? ` ${t("est.")}` : ""}
                    </p>
                  )}
                </div>
                <button onClick={() => onRemove(e.id)} aria-label={t("Remove")} className="size-9 grid place-items-center rounded-xl text-ink-3 hover:text-loss hover:bg-loss-soft shrink-0">
                  <Icon name="trash" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-ink-3">{t("Profit uses the listing price unless you enter the price you sold at. Estimates use today's unlisted price, which is unofficial. Taxes and charges are not included.")}</p>
        </>
      )}

      <ApplicationDialog open={adding || !!editing} entry={editing} onClose={() => { setAdding(false); setEditing(null); }} />
    </div>
  );
}
