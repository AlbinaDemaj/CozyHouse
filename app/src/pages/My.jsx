import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ClipboardList, CalendarCheck, HandCoins, Check } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { PetCard } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { APP_FLOW, APP_LABEL, APP_TEXT, fmtDate, fmtDateTime, money } from "../lib/utils";

function Timeline({ app }) {
  const idx = APP_FLOW.indexOf(app.status);
  const ended = ["declined", "withdrawn"].includes(app.status);
  return (
    <ol className="mt-5 grid grid-cols-5 gap-1">
      {APP_FLOW.map((s, n) => {
        const reached = !ended && n <= idx;
        const at = [...app.history].reverse().find((h) => h.status === s)?.at;
        return (
          <li key={s} className="text-center">
            <div className={`h-2 rounded-full ${reached ? "bg-sage" : "bg-straw"}`} />
            <p className={`mt-2 text-[11px] font-extrabold sm:text-xs ${reached ? "" : "text-pebble"}`}>{APP_LABEL[s][0]}</p>
            <p className="text-[10px] text-pebble">{at ? fmtDate(at, { day: "numeric", month: "short" }) : ""}</p>
          </li>
        );
      })}
    </ol>
  );
}

export default function My() {
  const { state, dispatch, pets } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState("applications");
  const favs = state.favourites.map((id) => pets.find((p) => p.id === id)).filter(Boolean);
  const drafts = Object.keys(state.drafts).map((id) => pets.find((p) => p.id === id)).filter((p) => p && !state.applications.some((a) => a.petId === p.id));
  const total = state.donations.filter((d) => !d.cancelled).reduce((s, d) => s + d.amount, 0);
  const tabs = [
    { id: "applications", label: "Applications", icon: ClipboardList, n: state.applications.length },
    { id: "favourites", label: "Favourites", icon: Heart, n: favs.length },
    { id: "visits", label: "Visits", icon: CalendarCheck, n: state.visits.filter((v) => v.status === "booked").length },
    { id: "giving", label: "Giving", icon: HandCoins, n: state.donations.length + state.pledges.length },
  ];

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl font-semibold">My Cozy House</h1>
      <p className="mt-2 text-pebble">Your applications, favourites, visits and donations from this device.</p>
      <div className="mt-8 flex gap-2 overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-3 font-bold transition ${tab === t.id ? "bg-bark text-oat" : "bg-white shadow-card"}`}>
            <t.icon size={17} /> {t.label} {t.n > 0 && <span className="opacity-60">{t.n}</span>}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "applications" && (
          <div className="space-y-5">
            {drafts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 rounded-[1.5rem] border-2 border-dashed border-straw p-5">
                <img src={p.images[0]} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                <p className="flex-1"><b>Unfinished application</b> for {p.name}</p>
                <Button to={`/apply/${p.id}`} size="sm">Continue</Button>
              </div>
            ))}
            {state.applications.length === 0 && drafts.length === 0 ? (
              <Empty icon={ClipboardList} title="No applications yet" text="Found someone special? Apply from their profile." action={<Button to="/pets">Meet everyone</Button>} />
            ) : (
              state.applications.map((a) => {
                const [label, tone] = APP_LABEL[a.status];
                return (
                  <article key={a.id} className="rounded-[1.75rem] bg-white p-6 shadow-card">
                    <div className="flex flex-wrap items-center gap-4">
                      <img src={a.petImage} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                      <div className="flex-1">
                        <Link to={`/pets/${a.petId}`} className="font-display text-2xl font-semibold hover:text-carrot">{a.petName}</Link>
                        <p className="text-sm text-pebble">{a.id} · sent {fmtDateTime(a.createdAt)}</p>
                      </div>
                      <Badge tone={tone}>{label}</Badge>
                    </div>
                    <Timeline app={a} />
                    <p className="mt-4 rounded-2xl bg-hay p-4 text-sm">{APP_TEXT[a.status]}</p>
                    {!["adopted", "declined", "withdrawn"].includes(a.status) && (
                      <button type="button" onClick={() => { if (window.confirm(`Withdraw your application for ${a.petName}?`)) { dispatch({ type: "app/status", id: a.id, status: "withdrawn" }); toast("Application withdrawn"); } }} className="mt-3 text-sm font-bold text-pebble hover:text-carrot">
                        Withdraw application
                      </button>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}

        {tab === "favourites" && (favs.length ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{favs.map((p) => <PetCard key={p.id} pet={p} />)}</div>
        ) : <Empty icon={Heart} title="No favourites yet" text="Tap the heart on any profile to keep them here." action={<Button to="/pets">Meet everyone</Button>} />)}

        {tab === "visits" && (state.visits.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {state.visits.map((v) => (
              <li key={v.id} className="flex items-center gap-4 rounded-[1.5rem] bg-white p-5 shadow-card">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-carrot text-white">
                  <span className="font-display text-2xl leading-none">{Number(v.date.slice(8))}</span>
                  <span className="text-[10px] font-extrabold uppercase">{fmtDate(v.date, { month: "short" })}</span>
                </div>
                <div className="flex-1"><p className="font-bold">Meet {v.petName} at {v.time}</p><p className="text-sm text-pebble">{fmtDate(v.date, { weekday: "long" })} · {v.id}</p></div>
                {v.status === "booked" ? (
                  <button type="button" onClick={() => { if (window.confirm("Cancel this visit?")) { dispatch({ type: "visit/status", id: v.id, status: "cancelled" }); toast("Visit cancelled"); } }} className="text-sm font-bold text-carrot">Cancel</button>
                ) : <Badge tone={v.status === "done" ? "green" : "neutral"}>{v.status}</Badge>}
              </li>
            ))}
          </ul>
        ) : <Empty icon={CalendarCheck} title="No visits booked" text="Book a meet & greet from any profile." />)}

        {tab === "giving" && (
          state.donations.length || state.pledges.length ? (
            <div className="space-y-6">
              <p className="rounded-[1.5rem] bg-honey/40 p-5 font-bold">Thank you! You've given {money(total)} to Cozy House. 🧡</p>
              <ul className="grid gap-3">
                {state.donations.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-white p-5 shadow-card">
                    <span><b>{money(d.amount)}</b> {d.monthly ? "every month" : "one-off"} · {d.label}<span className="block text-sm text-pebble">{fmtDateTime(d.at)} · {d.id}</span></span>
                    {d.monthly && !d.cancelled ? (
                      <button type="button" onClick={() => { if (window.confirm("Stop this monthly gift?")) { dispatch({ type: "donation/cancel", id: d.id }); toast("Monthly gift stopped"); } }} className="text-sm font-bold text-pebble hover:text-carrot">Stop monthly gift</button>
                    ) : d.cancelled ? <Badge>Stopped</Badge> : <Badge tone="green"><Check size={12} /> Received</Badge>}
                  </li>
                ))}
                {state.pledges.map((p) => (
                  <li key={p.id} className="rounded-[1.5rem] bg-white p-5 shadow-card"><b>Supplies pledge:</b> {p.qty} × {p.item} <span className="text-sm text-pebble">· drop off {p.method === "dropoff" ? "at the shelter" : "via courier"}</span></li>
                ))}
              </ul>
            </div>
          ) : <Empty icon={HandCoins} title="Nothing here yet" text="Every euro goes to food, vet care and warm beds." action={<Button to="/donate">Donate</Button>} />
        )}
      </div>
    </div>
  );
}
