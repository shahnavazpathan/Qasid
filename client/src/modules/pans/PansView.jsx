import { useState } from "react";
import { Button, Empty, Icon, useToast } from "../../shared/ui/index.js";
import { num } from "../../shared/lib/format.js";
import { useStoredState } from "../../shared/hooks/useStoredState.js";
import { AlertsSetup } from "../alerts/AlertsSetup.jsx";
import { usePans } from "./pans.controller.jsx";
import { useAuth } from "../../shared/auth/auth.jsx";
import { maskPan, PanAdder, PanAvatar } from "./PanList.jsx";

const OUTCOME = {
  "allotted": "bg-gain-soft text-gain",
  "not-allotted": "bg-loss-soft text-loss",
  "not-applied": "bg-raised text-ink-3"
};

// "Belongs to": the family member a PAN is for, used to group allotment results and the tracker's profit
function MemberField({ pan, value, groups, onSave }) {
  const [draft, setDraft] = useState(value || "");
  const commit = () => { if ((draft || "").trim() !== (value || "")) onSave(pan, draft); };
  return (
    <div className="pl-[54px] mb-3">
      <label className="text-[12.5px] font-semibold text-ink-3" htmlFor={`member-${pan}`}>Belongs to (family member)</label>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <input
          id={`member-${pan}`} list="pan-members" value={draft} onChange={e => setDraft(e.target.value)} onBlur={commit}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); commit(); e.currentTarget.blur(); } }}
          placeholder="Self, Mom, Dad…" maxLength={30}
          className="h-9 w-40 px-3 rounded-xl bg-raised text-[13.5px] font-semibold outline-none focus:ring-2 focus:ring-brand"
        />
        {groups.filter(g => g !== value).slice(0, 5).map(g => (
          <button key={g} onClick={() => { setDraft(g); onSave(pan, g); }} className="h-8 px-2.5 rounded-lg bg-raised text-[12.5px] font-semibold text-ink-2 hover:text-ink">{g}</button>
        ))}
      </div>
    </div>
  );
}

export function PansView() {
  const { pans, remove, history, setGroup, groups } = usePans();
  const { signedIn, consentNeeded } = useAuth();
  const toast = useToast();
  const [masked, setMasked] = useStoredState("maskPans", false);
  const [openPan, setOpenPan] = useState(null);

  const wins = Object.values(history).flat().filter(h => h.status === "allotted");
  const shares = wins.reduce((s, h) => s + h.shares, 0);

  const exportList = () => {
    const text = pans.map(p => [p.pan, p.nickname].filter(Boolean).join(" ")).join("\n");
    navigator.clipboard?.writeText(text).then(() => toast("PAN list copied - paste it on another device to import", null, "success"));
  };

  return (
    <div>
      <div className="mb-6 border-b border-line pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="size-2 rounded-full bg-brand animate-live" />
          <span className="text-[12px] font-mono uppercase tracking-widest text-ink-3">Vault</span>
        </div>
        <h1 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight uppercase">SAVED PANS</h1>
        <p className="text-ink-2 mt-1 max-w-xl text-[14px]">
          {signedIn && !consentNeeded
            ? "Your family's PANs, saved to your account and shown on every device."
            : "Your family's PANs, saved only in this browser. Sign in to keep them on every device."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="space-y-4 min-w-0">
          <div className="grid grid-cols-3 gap-3">
            <div className="card p-4"><p className="text-[26px] font-extrabold text-brand">{pans.length}</p><p className="text-[12.5px] font-semibold text-ink-3">PANs saved</p></div>
            <div className="card p-4"><p className="text-[26px] font-extrabold text-gain">{wins.length}</p><p className="text-[12.5px] font-semibold text-ink-3">Allotments won</p></div>
            <div className="card p-4"><p className="text-[26px] font-extrabold text-listed">{num(shares)}</p><p className="text-[12.5px] font-semibold text-ink-3">Shares received</p></div>
          </div>

          <section className="card p-5">
            <h2 className="font-bold text-[16px] mb-3">Add PANs</h2>
            <PanAdder />
            <p className="mt-2 text-[12.5px] text-ink-3">Paste many at once, separated by commas or new lines. Add a nickname after a space.</p>
          </section>

          {pans.length === 0 ? (
            <Empty icon="users" title="No PANs yet">Add PANs above, then check any IPO's allotment for all of them in one tap.</Empty>
          ) : (
            <section className="card p-2 sm:p-3">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="font-bold text-[15px]">Your PANs</span>
                <div className="flex gap-1">
                  <Button size="sm" onClick={() => setMasked(!masked)}>{masked ? "Show" : "Mask"}</Button>
                  <Button size="sm" onClick={exportList}><Icon name="copy" className="size-4" />Export</Button>
                </div>
              </div>
              <datalist id="pan-members">{groups.map(g => <option key={g} value={g} />)}</datalist>
              <ul>
                {pans.map(p => {
                  const past = history[p.pan] || [];
                  const won = past.filter(h => h.status === "allotted").length;
                  const expanded = openPan === p.pan;
                  return (
                    <li key={p.pan} className="rounded-2xl hover:bg-raised/50">
                      <div className="flex items-center gap-3 px-3 py-3">
                        <PanAvatar pan={p.pan} label={p.nickname || p.name} size={42} />
                        <button onClick={() => setOpenPan(expanded ? null : p.pan)} className="min-w-0 flex-1 text-left">
                          <p className="font-bold text-[15px] truncate">
                            {p.nickname || p.name || "Unnamed"}
                            {p.group && <span className="ml-2 align-middle inline-flex h-5 px-2 items-center rounded-full bg-brand-soft text-brand text-[11px] font-bold">{p.group}</span>}
                          </p>
                          <p className="text-[13px] text-ink-3 truncate">
                            <span className="font-mono tracking-wide">{masked ? maskPan(p.pan) : p.pan}</span>
                            {p.nickname && p.name ? ` · ${p.name}` : ""}
                          </p>
                        </button>
                        {past.length > 0 && (
                          <span className="hidden sm:inline-flex h-7 px-2.5 items-center rounded-full bg-gain-soft text-gain text-[12px] font-bold">{won}/{past.length} won</span>
                        )}
                        <button onClick={() => setOpenPan(expanded ? null : p.pan)} aria-label="Show history" className="size-9 grid place-items-center rounded-xl text-ink-3 hover:bg-raised">
                          <Icon name="chevronDown" className={`size-4.5 transition-transform ${expanded ? "rotate-180" : ""}`} />
                        </button>
                        <button
                          onClick={() => { const undo = remove(p.pan); toast(`Removed ${p.pan}`, { label: "Undo", run: undo }); }}
                          aria-label={`Remove ${p.pan}`}
                          className="size-9 grid place-items-center rounded-xl text-ink-3 hover:text-loss hover:bg-loss-soft"
                        >
                          <Icon name="trash" className="size-4.5" />
                        </button>
                      </div>
                      {expanded && (
                        <div className="px-4 pb-4 animate-fade">
                          <MemberField pan={p.pan} value={p.group} groups={groups} onSave={setGroup} />
                          {past.length === 0 ? <p className="text-[13px] text-ink-3 pl-[54px]">No checks yet.</p> : (
                            <ul className="pl-[54px] space-y-1.5">
                              {past.map(h => (
                                <li key={h.ipo} className="flex items-center justify-between gap-3 text-[13.5px]">
                                  <span className="truncate">{h.ipo}</span>
                                  <span className={`shrink-0 h-6 px-2 rounded-full text-[11.5px] font-bold grid place-items-center ${OUTCOME[h.status]}`}>
                                    {h.status === "allotted" ? `${h.shares} shares` : h.status === "not-allotted" ? "Not allotted" : "Not applied"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
        <AlertsSetup />
      </div>
    </div>
  );
}
