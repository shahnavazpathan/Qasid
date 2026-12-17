import { Button, Icon } from "../../shared/ui/index.js";
import { usePans } from "../pans/pans.controller.jsx";
import { useAlerts } from "./alerts.controller.jsx";
import { useT } from "../../shared/i18n/i18n.jsx";

const METRIC_TEXT = { gmp: v => `Premium ≥ ₹${v}`, gmpPct: v => `Premium ≥ ${v}%`, sub: v => `≥ ${v}× subscribed` };

function Setting({ title, note, on, onChange }) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <p className="font-semibold text-[14px]">{title}</p>
        <p className="text-[12.5px] text-ink-3">{note}</p>
      </div>
      <Toggle on={on} onChange={onChange} label={title} />
    </div>
  );
}

function ShareIcon() {
  // iOS Safari "Share" glyph
  return (
    <svg viewBox="0 0 24 24" className="inline size-5 -mt-0.5 text-upcoming" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Share">
      <path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative w-12 h-7 shrink-0 rounded-full transition-colors ${on ? "bg-open" : "bg-line"}`}>
      <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
    </button>
  );
}

function IosSteps() {
  return (
    <ol className="mt-3 space-y-2.5">
      {[
        <>Tap <ShareIcon /> <b>Share</b> in Safari's toolbar</>,
        <>Scroll and tap <b>Add to Home Screen</b>, then <b>Add</b></>,
        <>Open <b>Qasid</b> from your home screen and tap <b>Turn on alerts</b></>
      ].map((step, i) => (
        <li key={i} className="flex gap-3 text-[14px]">
          <span className="size-6 shrink-0 grid place-items-center rounded-full bg-brand text-on-brand text-[12px] font-bold">{i + 1}</span>
          <span className="pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  );
}

// Full alerts card (Saved PANs page) or a compact banner (Home)
export function AlertsSetup({ compact = false }) {
  const a = useAlerts();
  const t = useT();
  const { pans, selected } = usePans();

  if (compact && a.push === "on") return null;
  if (a.push === "checking") return compact ? null : <section className="card p-5 h-40 animate-pulse" />;

  const header = (
    <div className="flex items-start gap-3">
      <span className={`size-11 shrink-0 grid place-items-center rounded-2xl ${a.push === "on" ? "bg-open text-on-brand" : "bg-brand text-on-brand"}`}>
        <Icon name="bell" className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="font-extrabold text-[16px] leading-snug">{a.push === "on" ? t("Allotment alerts are on") : t("Get notified the moment allotment is out")}</p>
        <p className="text-[13px] text-ink-3 mt-0.5">
          {a.push === "on"
            ? `This device gets a notification for every new allotment${a.autoCheck && selected.length ? `, with results for your ${selected.length} PAN${selected.length > 1 ? "s" : ""}` : ""}.`
            : t("Allotments, a 9:30 AM and 3:30 PM IPO brief, listing results and your price alerts. Works even when Qasid is closed.")}
        </p>
      </div>
    </div>
  );

  let body;
  if (a.push === "needs-install") {
    body = (
      <div className="mt-3 rounded-2xl bg-raised/70 p-4">
        <p className="text-[13.5px] font-semibold">On iPhone, alerts work once Qasid is on your Home Screen:</p>
        <IosSteps />
      </div>
    );
  } else if (a.push === "unsupported") {
    body = <p className="mt-3 text-[13.5px] text-ink-2">This browser can't receive notifications. On Android use Chrome; on iPhone use Safari and add Qasid to your Home Screen.</p>;
  } else if (a.push === "denied") {
    body = <p className="mt-3 text-[13.5px] text-ink-2">Notifications are blocked for Qasid. Allow them in your browser's site settings (or phone Settings → Notifications), then come back here.</p>;
  } else if (a.push === "off") {
    body = (
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" size="md" onClick={a.turnOn} disabled={a.busy} className="flex-1 sm:flex-none whitespace-nowrap">
          <Icon name="bell" className="size-5" />{a.busy ? t("Turning on…") : t("Turn on alerts")}
        </Button>
        {a.canInstall && !a.installed && (
          <Button variant="outline" size="md" onClick={a.install} className="flex-1 sm:flex-none whitespace-nowrap">
            <Icon name="download" className="size-5" />Install app
          </Button>
        )}
      </div>
    );
  } else {
    body = compact ? null : (
      <div className="mt-4 space-y-4">
        <Setting
          title={t("Check my PANs automatically")}
          note={pans.length ? t("The notification shows how many of your PANs got shares") : t("Add PANs below to get results right in the notification")}
          on={a.autoCheck} onChange={a.setAutoCheck}
        />
        <Setting
          title={t("Daily IPO briefs")}
          note={t("9:30 AM: what opens, closes, allots and lists today. 3:30 PM: subscription and unlisted prices at market close. Weekdays only.")}
          on={a.briefs} onChange={a.setBriefs}
        />
        <Setting
          title={t("Listing-day results")}
          note={t("How each IPO listed, and how that compares with its unlisted price")}
          on={a.listingAlerts} onChange={a.setListingAlerts}
        />
        <div>
          <p className="font-semibold text-[14px]">{t("Price alerts")}</p>
          {a.priceAlerts.length === 0 ? (
            <p className="text-[12.5px] text-ink-3">{t("Open any IPO and tap Alert to get notified when its unlisted premium or subscription goes above a level.")}</p>
          ) : (
            <ul className="mt-1.5 space-y-1.5">
              {a.priceAlerts.map(al => (
                <li key={al.id} className="flex items-center gap-2 rounded-xl bg-raised/70 pl-3 pr-1 py-1.5 text-[13px]">
                  <Icon name="bell" className="size-4 text-brand shrink-0" />
                  <span className="min-w-0 flex-1 truncate"><b>{al.name}</b> · {METRIC_TEXT[al.metric]?.(al.above)}</span>
                  <button onClick={() => a.removePriceAlert(al.id)} aria-label={`Remove alert for ${al.name}`} className="size-8 grid place-items-center rounded-lg text-ink-3 hover:text-loss">
                    <Icon name="close" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" size="sm" onClick={a.test}><Icon name="bolt" className="size-4" />{t("Send test alert")}</Button>
          <Button variant="ghost" size="sm" onClick={a.turnOff} disabled={a.busy}>{t("Turn off on this device")}</Button>
          {a.canInstall && !a.installed && <Button variant="outline" size="sm" onClick={a.install}><Icon name="download" className="size-4" />Install app</Button>}
        </div>
      </div>
    );
  }

  return (
    <section id="alerts" className={`card ${compact ? "p-4" : "p-5"} scroll-mt-24 ${a.push === "on" ? "" : "ring-1 ring-brand/25"}`}>
      {header}
      {body}
    </section>
  );
}
