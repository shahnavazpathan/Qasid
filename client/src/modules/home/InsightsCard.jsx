import { useEffect, useState } from "react";
import { Icon } from "../../shared/ui/index.js";
import { api } from "../../shared/api/client.js";
import { useT } from "../../shared/i18n/i18n.jsx";

const pct = n => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;

// "How accurate is the unlisted price?" from every IPO Qasid saw list, plus this year's listing record
export function InsightsCard() {
  const t = useT();
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    api.get("/api/market/insights").then(d => live && setData(d)).catch(() => {});
    return () => { live = false; };
  }, []);
  const a = data?.accuracy;
  if (!a) return null;
  const y = data.yearStats;
  return (
    <section className="mt-6 card p-5">
      <div className="flex items-start gap-3">
        <span className="size-11 shrink-0 grid place-items-center rounded-2xl bg-listed text-on-brand"><Icon name="chart" className="size-5" /></span>
        <div className="min-w-0">
          <h2 className="font-extrabold text-[17px] leading-snug">{t("How accurate is the unlisted price?")}</h2>
          <p className="text-[13px] text-ink-3">{t("Last unlisted price before listing vs the real listing gain, {n} IPOs", { n: a.count })}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-raised px-3 py-3 text-center">
          <p className="text-[22px] font-extrabold leading-none text-listed">{a.within5Pct}%</p>
          <p className="mt-1 text-[11.5px] font-semibold text-ink-3">{t("within ±5 points")}</p>
        </div>
        <div className="rounded-2xl bg-raised px-3 py-3 text-center">
          <p className="text-[22px] font-extrabold leading-none">±{a.averageMiss.toFixed(1)}</p>
          <p className="mt-1 text-[11.5px] font-semibold text-ink-3">{t("average miss (points)")}</p>
        </div>
        <div className="rounded-2xl bg-raised px-3 py-3 text-center">
          <p className="text-[22px] font-extrabold leading-none text-gain">{a.directionPct}%</p>
          <p className="mt-1 text-[11.5px] font-semibold text-ink-3">{t("right direction")}</p>
        </div>
      </div>
      {y && (
        <p className="mt-3 text-[13px] text-ink-2">
          {t("{year}: {n} listings, average listing gain {avg}, {pos}% listed above issue price.", { year: data.year, n: y.count, avg: pct(y.averageGain), pos: y.positivePct })}
          {data.best?.[0] && <> {t("Best")}: <b>{data.best[0].name}</b> {pct(data.best[0].listingGain)}.</>}
        </p>
      )}
      <a href="/ipo-listing-gains" className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-bold text-brand hover:underline">
        {t("All listing gains and unlisted price accuracy")}<Icon name="arrowRight" className="size-4" />
      </a>
    </section>
  );
}
