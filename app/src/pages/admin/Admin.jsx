import { Fragment, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import {
  LayoutDashboard, PawPrint, ClipboardList, CalendarCheck, HandCoins, Users, Inbox, Database, LogOut, Lock, ExternalLink, Plus, Trash2, ImagePlus, ChevronDown,
} from "lucide-react";
import { Badge, Button, Empty, Field, Modal } from "../../components/ui";
import { Logo } from "../../components/Common";
import { useStore, useToast, newRef } from "../../store/store";
import { ageLabel } from "../../data/shelter";
import { APP_FLOW, APP_LABEL, addDays, fmtDate, fmtDateTime, isoDate, money, nextVisitDays } from "../../lib/utils";

const PIN = "4321";
const SESSION = "cozyhouse:admin";

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-bark p-5">
      <form onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { sessionStorage.setItem(SESSION, "1"); onIn(); } else setError("Wrong PIN."); }} className="w-full max-w-sm rounded-[2rem] bg-oat p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-4xl font-semibold">Shelter staff</h1>
        <p className="mt-1 text-pebble">Animals, applications and visits.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-2xl bg-honey/40 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-pebble hover:text-bark">← Back to the website</Link>
      </form>
    </div>
  );
}

const Stat = ({ label, value, sub, tone = "bg-white" }) => (
  <div className={`rounded-[1.5rem] p-6 shadow-card ${tone}`}>
    <p className="text-sm font-bold opacity-70">{label}</p>
    <p className="mt-2 font-display text-4xl font-semibold">{value}</p>
    {sub && <p className="mt-1 text-sm opacity-70">{sub}</p>}
  </div>
);

function Overview() {
  const { state, pets } = useStore();
  const today = isoDate(new Date());
  const month = today.slice(0, 7);
  const count = (s) => pets.filter((p) => p.status === s).length;
  const open = state.applications.filter((a) => !["adopted", "declined", "withdrawn"].includes(a.status));
  const visitsToday = state.visits.filter((v) => v.date === today && v.status === "booked");
  const raised = state.donations.filter((d) => !d.cancelled && new Date(d.at).toISOString().slice(0, 7) === month).reduce((s, d) => s + d.amount, 0);
  const monthly = state.donations.filter((d) => d.monthly && !d.cancelled).reduce((s, d) => s + d.amount, 0);
  const waiting = pets.filter((p) => p.status === "available").sort((a, b) => b.arrivedDaysAgo - a.arrivedDaysAgo).slice(0, 5);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Available" value={count("available")} sub={`${count("reserved")} reserved · ${count("adopted")} adopted`} />
        <Stat label="Open applications" value={open.length} sub={`${state.applications.filter((a) => a.status === "submitted").length} new`} tone="bg-honey/50" />
        <Stat label="Visits today" value={visitsToday.length} sub={`${state.visits.filter((v) => v.status === "booked" && v.date >= today).length} upcoming`} />
        <Stat label="Donations this month" value={money(raised)} sub={`${money(monthly)} in monthly gifts`} tone="bg-sage text-white" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
          <h3 className="font-bold">Application pipeline</h3>
          <div className="mt-5 space-y-3">
            {[...APP_FLOW, "declined"].map((s) => {
              const n = state.applications.filter((a) => a.status === s).length;
              const max = Math.max(1, state.applications.length);
              return (
                <div key={s} className="flex items-center gap-3">
                  <span className="w-28 text-sm font-semibold">{APP_LABEL[s][0]}</span>
                  <div className="h-6 flex-1 overflow-hidden rounded-full bg-hay"><div className="h-full rounded-full bg-carrot" style={{ width: `${(n / max) * 100}%` }} /></div>
                  <span className="w-6 text-right font-bold">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
          <h3 className="font-bold">Waiting the longest</h3>
          <ul className="mt-4 divide-y divide-straw">
            {waiting.map((p) => <li key={p.id} className="flex items-center gap-3 py-2.5"><img src={p.images[0]} alt="" className="h-10 w-10 rounded-xl object-cover" /><span className="flex-1 font-semibold">{p.name}</span><span className="text-sm text-pebble">{p.arrivedDaysAgo} days</span></li>)}
          </ul>
        </div>
      </div>
      {visitsToday.length > 0 && (
        <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
          <h3 className="font-bold">Today's visits</h3>
          <ul className="mt-3 space-y-1">{visitsToday.sort((a, b) => a.time.localeCompare(b.time)).map((v) => <li key={v.id}><b>{v.time}</b> {v.name} meets {v.petName}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

/* Resize a staff photo upload to a compact JPEG data URL. */
function readImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => reject(new Error("That file couldn't be read as an image."));
    img.src = URL.createObjectURL(file);
  });
}

const blankPet = { name: "", species: "dog", breed: "", sex: "female", ageMonths: 12, size: "medium", colour: "", fee: 50, story: "", image: "", kids: true, dogs: true, cats: false, garden: "preferred", energy: 3, affection: 4 };

function AddPet({ open, onClose }) {
  const { dispatch } = useStore();
  const toast = useToast();
  const [f, setF] = useState(blankPet);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const save = (e) => {
    e.preventDefault();
    const errs = {};
    if (f.name.trim().length < 2) errs.name = "Name is required.";
    if (!f.image) errs.image = "Add a photo.";
    if (f.story.trim().length < 20) errs.story = "Write a short story (20+ characters).";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const pet = {
      id: `${f.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${newRef().toLowerCase()}`, name: f.name.trim(), species: f.species, breed: f.breed.trim() || "Mixed breed", sex: f.sex, ageMonths: Number(f.ageMonths) || 12, size: f.size, colour: f.colour.trim() || "—",
      images: [f.image], status: "available", arrivedDaysAgo: 0, fee: Number(f.fee) || 0,
      traits: { energy: Number(f.energy), affection: Number(f.affection), independence: 3, playfulness: Number(f.energy) },
      goodWith: { kids: f.kids, dogs: f.dogs, cats: f.cats }, garden: f.garden, firstTimeOk: true, aloneHours: 4,
      health: { vaccinated: true, neutered: false, microchipped: true, notes: "New arrival: health check booked." }, story: f.story.trim(), addedByStaff: true,
    };
    dispatch({ type: "pet/add", pet });
    toast(`${pet.name} is now listed for adoption`);
    setF(blankPet);
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} label="Add an animal" wide>
      <form onSubmit={save} noValidate className="grid gap-5 p-6 sm:grid-cols-[220px_1fr] sm:p-8">
        <div>
          <label className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border-2 border-dashed ${errors.image ? "border-carrot" : "border-straw"} bg-hay text-pebble`}>
            {f.image ? <img src={f.image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <><ImagePlus size={32} /><span className="mt-2 text-sm font-bold">Add photo</span></>}
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const image = await readImage(file); setF((x) => ({ ...x, image })); setErrors((x) => ({ ...x, image: "" })); } catch (err) { toast(err.message, "error"); } }} />
          </label>
          {errors.image && <p className="mt-1.5 text-sm text-carrot">{errors.image}</p>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <h2 className="font-display text-3xl font-semibold sm:col-span-2">New arrival</h2>
          <Field label="Name" value={f.name} onChange={set("name")} error={errors.name} />
          <Field as="select" label="Species" value={f.species} onChange={set("species")}><option value="dog">Dog</option><option value="cat">Cat</option></Field>
          <Field label="Breed" value={f.breed} onChange={set("breed")} placeholder="Mixed breed" />
          <Field as="select" label="Sex" value={f.sex} onChange={set("sex")}><option value="female">Female</option><option value="male">Male</option></Field>
          <Field label="Age (months)" type="number" min="1" value={f.ageMonths} onChange={set("ageMonths")} />
          <Field as="select" label="Size" value={f.size} onChange={set("size")}><option>small</option><option>medium</option><option>large</option></Field>
          <Field label="Colour" value={f.colour} onChange={set("colour")} />
          <Field label="Adoption fee (€)" type="number" min="0" value={f.fee} onChange={set("fee")} />
          <Field as="select" label="Garden" value={f.garden} onChange={set("garden")}><option value="no">Not needed</option><option value="preferred">Preferred</option><option value="required">Required</option></Field>
          <Field label="Energy (1–5)" type="number" min="1" max="5" value={f.energy} onChange={set("energy")} />
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            {[["kids", "Good with kids"], ["dogs", "Good with dogs"], ["cats", "Good with cats"]].map(([k, l]) => <label key={k} className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={f[k]} onChange={set(k)} className="h-4 w-4 accent-[#EE7F3B]" /> {l}</label>)}
          </div>
          <Field as="textarea" label="Their story" className="sm:col-span-2" value={f.story} onChange={set("story")} error={errors.story} />
          <div className="sm:col-span-2"><Button type="submit"><Plus size={16} /> List for adoption</Button></div>
        </div>
      </form>
    </Modal>
  );
}

function Animals() {
  const { dispatch, pets } = useStore();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState("all");
  const list = pets.filter((p) => filter === "all" || p.status === filter);
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{["all", "available", "reserved", "adopted"].map((s) => <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${filter === s ? "bg-bark text-oat" : "bg-white shadow-card"}`}>{s}</button>)}</div>
        <Button onClick={() => setAdding(true)}><Plus size={16} /> Add animal</Button>
      </div>
      <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-straw text-left text-xs uppercase tracking-wider text-pebble"><tr><th className="p-4">Animal</th><th>Age</th><th>In care</th><th>Fee</th><th>Urgent</th><th className="p-4">Status</th></tr></thead>
          <tbody className="divide-y divide-straw">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="p-4"><div className="flex items-center gap-3"><img src={p.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" /><div><Link to={`/pets/${p.id}`} target="_blank" className="font-bold hover:text-carrot">{p.name}</Link><p className="text-xs text-pebble">{p.species} · {p.breed}{p.addedByStaff && " · added by staff"}</p></div></div></td>
                <td>{ageLabel(p.ageMonths)}</td>
                <td>{p.arrivedDaysAgo} days</td>
                <td><input type="number" min="0" defaultValue={p.fee} aria-label={`Fee for ${p.name}`} onBlur={(e) => { const v = Number(e.target.value); if (v !== p.fee) { dispatch({ type: "pet/edit", id: p.id, patch: { fee: v } }); toast(`${p.name}: fee ${money(v)}`); } }} className="h-9 w-20 rounded-lg border border-straw px-2" /></td>
                <td><input type="checkbox" checked={Boolean(p.urgent)} onChange={(e) => dispatch({ type: "pet/edit", id: p.id, patch: { urgent: e.target.checked } })} aria-label={`Urgent ${p.name}`} className="h-5 w-5 accent-[#EE7F3B]" /></td>
                <td className="p-4">
                  <select value={p.status} onChange={(e) => { dispatch({ type: "pet/edit", id: p.id, patch: { status: e.target.value } }); toast(`${p.name} is now ${e.target.value}`); }} aria-label={`Status of ${p.name}`} className="h-9 rounded-full border border-straw bg-white px-3 font-bold">
                    <option value="available">Available</option><option value="reserved">Reserved</option><option value="adopted">Adopted</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AddPet open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

function Applications() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [status, setStatus] = useState("open");
  const [openId, setOpenId] = useState(null);
  const list = state.applications.filter((a) => (status === "open" ? !["adopted", "declined", "withdrawn"].includes(a.status) : status === "all" || a.status === status));
  const move = (a, s) => {
    dispatch({ type: "app/status", id: a.id, status: s });
    toast(`${a.id}: ${APP_LABEL[s][0]}${s === "approved" ? `. ${a.petName} is now reserved` : s === "adopted" ? `. ${a.petName} is adopted 🎉` : ""}`);
  };
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {[["open", "Open"], ["all", "All"], ...Object.entries(APP_LABEL).map(([k, [l]]) => [k, l])].map(([k, l]) => <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)} className={`rounded-full px-4 py-2 text-sm font-bold ${status === k ? "bg-bark text-oat" : "bg-white shadow-card"}`}>{l}</button>)}
      </div>
      {list.length === 0 ? <Empty icon={ClipboardList} title="No applications here" text="New applications from the website arrive instantly." /> : (
        <div className="space-y-3">
          {list.map((a) => {
            const [label, tone] = APP_LABEL[a.status];
            const next = APP_FLOW[APP_FLOW.indexOf(a.status) + 1];
            const ans = a.answers;
            return (
              <article key={a.id} className="rounded-[1.5rem] bg-white shadow-card">
                <button type="button" onClick={() => setOpenId(openId === a.id ? null : a.id)} className="flex w-full flex-wrap items-center gap-4 p-5 text-left" aria-expanded={openId === a.id}>
                  <img src={a.petImage} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <div className="flex-1"><p className="font-bold">{ans.name} → {a.petName}</p><p className="text-xs text-pebble">{a.id} · {fmtDateTime(a.createdAt)} · {ans.homeType}, {ans.garden} outdoor space, {ans.children} children, other pets: {ans.otherPets}</p></div>
                  <Badge tone={tone}>{label}</Badge>
                  <ChevronDown size={18} className={`transition ${openId === a.id ? "rotate-180" : ""}`} />
                </button>
                {openId === a.id && (
                  <div className="border-t border-straw p-5">
                    <dl className="grid gap-3 text-sm sm:grid-cols-3">
                      {[["Contact", `${ans.email} · ${ans.phone}`], ["Age / city", `${ans.age}, ${ans.city}`], ["Home", `${ans.homeType}, ${ans.ownership}${ans.ownership === "rent" ? (ans.landlordOk ? " (landlord OK)" : " (no permission!)") : ""}`], ["Garden", `${ans.garden}${ans.fenced ? `, fenced: ${ans.fenced}` : ""}`], ["Household", `${ans.adults} adults, ${ans.children} children ${ans.childAges ? `(${ans.childAges})` : ""}`], ["Alone", ans.aloneHours], ["Carer", ans.walker || "—"], ["Experience", ans.experience], ["Vet", ans.vet || "—"]].map(([k, v]) => <div key={k}><dt className="font-extrabold">{k}</dt><dd className="text-pebble">{v}</dd></div>)}
                    </dl>
                    <p className="mt-4 rounded-2xl bg-hay p-4 text-sm"><b>Why:</b> {ans.why}</p>
                    <Field as="textarea" className="mt-4" label="Staff notes" value={a.staffNotes || ""} onChange={(e) => dispatch({ type: "app/note", id: a.id, text: e.target.value })} placeholder="Call notes, home check result…" />
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {next && <Button size="sm" onClick={() => move(a, next)}>Move to: {APP_LABEL[next][0]}</Button>}
                      {!["adopted", "declined", "withdrawn"].includes(a.status) && <Button size="sm" variant="outline" onClick={() => window.confirm("Decline this application?") && move(a, "declined")}>Decline</Button>}
                      <span className="ml-auto text-xs text-pebble">{a.history.map((h) => `${APP_LABEL[h.status][0]} ${fmtDate(h.at, { day: "numeric", month: "short" })}`).join(" → ")}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Visits() {
  const { state, dispatch } = useStore();
  const days = nextVisitDays(10);
  const [day, setDay] = useState("upcoming");
  const today = isoDate(new Date());
  const list = state.visits.filter((v) => (day === "upcoming" ? v.date >= today && v.status === "booked" : day === "all" ? true : v.date === day)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {[["upcoming", "Upcoming"], ["all", "All"], ...days.map((d) => [d, fmtDate(d)])].map(([k, l]) => <button key={k} type="button" aria-pressed={day === k} onClick={() => setDay(k)} className={`rounded-full px-4 py-2 text-sm font-bold ${day === k ? "bg-bark text-oat" : "bg-white shadow-card"}`}>{l}</button>)}
      </div>
      {list.length === 0 ? <Empty icon={CalendarCheck} title="No visits" /> : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((v) => (
            <li key={v.id} className={`flex items-center gap-4 rounded-[1.5rem] bg-white p-5 shadow-card ${v.status === "cancelled" ? "opacity-50" : ""}`}>
              <div className="w-20 text-center"><p className="font-display text-2xl">{v.time}</p><p className="text-xs text-pebble">{fmtDate(v.date)}</p></div>
              <div className="flex-1"><p className="font-bold">{v.name} → {v.petName}</p><p className="text-xs text-pebble">{v.phone} · {v.email}</p></div>
              {v.status === "booked" ? (
                <div className="flex gap-1">
                  <button type="button" onClick={() => dispatch({ type: "visit/status", id: v.id, status: "done" })} className="rounded-full bg-sage px-3 py-1.5 text-xs font-bold text-white">Done</button>
                  <button type="button" onClick={() => dispatch({ type: "visit/status", id: v.id, status: "cancelled" })} className="rounded-full px-3 py-1.5 text-xs font-bold text-carrot hover:bg-carrot/10">Cancel</button>
                </div>
              ) : <Badge tone={v.status === "done" ? "green" : "neutral"}>{v.status}</Badge>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Giving() {
  const { state } = useStore();
  const total = state.donations.filter((d) => !d.cancelled).reduce((s, d) => s + d.amount, 0);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total donated" value={money(total)} />
        <Stat label="Active monthly donors" value={state.donations.filter((d) => d.monthly && !d.cancelled).length} />
        <Stat label="Supplies pledged" value={state.pledges.reduce((s, p) => s + p.qty, 0)} sub="items" />
      </div>
      <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-straw text-left text-xs uppercase tracking-wider text-pebble"><tr><th className="p-4">Donor</th><th>Amount</th><th>Fund</th><th className="p-4">Date</th></tr></thead>
          <tbody className="divide-y divide-straw">
            {state.donations.map((d) => <tr key={d.id} className={d.cancelled ? "opacity-50" : ""}><td className="p-4 font-semibold">{d.name}<p className="text-xs font-normal text-pebble">{d.email}</p></td><td className="font-bold">{money(d.amount)}{d.monthly && <span className="ml-1 text-xs font-normal text-pebble">/month{d.cancelled && " (stopped)"}</span>}</td><td>{d.label}{d.tribute && <p className="text-xs text-pebble">In honour of {d.tribute}</p>}</td><td className="p-4 text-pebble">{fmtDateTime(d.at)}</td></tr>)}
            {state.pledges.map((p) => <tr key={p.id}><td className="p-4 font-semibold">{p.email}</td><td className="font-bold">{p.qty} items</td><td>{p.item} · {p.method}</td><td className="p-4 text-pebble">{fmtDateTime(p.at)}</td></tr>)}
          </tbody>
        </table>
        {!state.donations.length && !state.pledges.length && <p className="p-5 text-sm text-pebble">No donations yet.</p>}
      </div>
    </div>
  );
}

function People() {
  const { state, dispatch } = useStore();
  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="rounded-[1.5rem] bg-white shadow-card">
        <h3 className="border-b border-straw p-5 font-bold">Volunteer & foster sign-ups</h3>
        {state.volunteers.length === 0 ? <p className="p-5 text-sm text-pebble">No sign-ups yet.</p> : (
          <ul className="divide-y divide-straw">
            {state.volunteers.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 p-5">
                <div className="flex-1"><p className="font-bold">{v.name} <span className="font-normal capitalize text-pebble">· {v.role}</span></p><p className="text-xs text-pebble">{v.phone} · {v.email} · {v.avail.join(", ")}{v.homeType && ` · ${v.homeType}`}</p>{v.message && <p className="mt-1 text-sm">{v.message}</p>}</div>
                <select value={v.status} onChange={(e) => dispatch({ type: "volunteer/status", id: v.id, status: e.target.value })} aria-label={`Status of ${v.name}`} className="h-9 rounded-full border border-straw bg-white px-3 text-sm font-bold"><option value="new">New</option><option value="contacted">Contacted</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="self-start rounded-[1.5rem] bg-white shadow-card">
        <h3 className="border-b border-straw p-5 font-bold">Messages</h3>
        {state.messages.length === 0 ? <p className="p-5 text-sm text-pebble">No messages.</p> : (
          <ul className="divide-y divide-straw">
            {state.messages.map((m) => <li key={m.id} className="p-5" onMouseEnter={() => !m.read && dispatch({ type: "message/read", id: m.id })}><p className={m.read ? "" : "font-bold"}>{m.name} · {m.topic}</p><p className="text-xs text-pebble">{fmtDateTime(m.at)}</p><p className="mt-1 text-sm">{m.message}</p><a href={`mailto:${m.email}`} className="mt-1 inline-block text-sm font-bold text-carrot">Reply</a></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}

function Settings() {
  const { dispatch, pets } = useStore();
  const toast = useToast();
  const seed = () => {
    const people = [["Arta Morina", "arta@example.com"], ["Driton Berisha", "driton@example.com"], ["Elira Gashi", "elira@example.com"], ["Besnik Hoxha", "besnik@example.com"], ["Vjosa Kelmendi", "vjosa@example.com"]];
    const stages = ["submitted", "review", "homecheck", "submitted", "declined"];
    const avail = pets.filter((p) => p.status === "available");
    stages.forEach((st, i) => {
      const pet = avail[(i * 2) % avail.length];
      const [name, email] = people[i];
      const at = Date.now() - (5 - i) * 86400000;
      const history = APP_FLOW.slice(0, Math.max(1, APP_FLOW.indexOf(st) + 1)).map((s, k) => ({ status: s, at: at + k * 43200000 }));
      if (st === "declined") history.push({ status: "declined", at: at + 86400000 });
      dispatch({ type: "app/import", app: {
        id: newRef("A-"), petId: pet.id, petName: pet.name, petImage: pet.images[0], createdAt: at, status: st, history, email, staffNotes: i === 1 ? "Lovely call, very experienced with dogs." : "",
        answers: { name, email, phone: "+383 44 000 " + (200 + i), city: "Prishtinë", age: 28 + i * 3, homeType: i % 2 ? "house" : "apartment", ownership: i % 3 ? "own" : "rent", landlordOk: true, garden: i % 2 ? "large" : "none", fenced: "yes", adults: 2, children: i % 2, childAges: i % 2 ? "6" : "", otherPets: "none", aloneHours: "3-5", walker: "My partner works from home", experience: "some", why: `We've followed ${pet.name}'s story for weeks and our routine would suit them really well.`, vet: "", agreeCare: true, agreeReturn: true, agreeHomeCheck: true },
      } });
    });
    const days = nextVisitDays(3);
    ["12:00", "12:45", "14:15"].forEach((t, i) => dispatch({ type: "visit/book", visit: { id: newRef("V-"), petId: avail[i].id, petName: avail[i].name, date: days[i % days.length], time: t, name: people[i][0], email: people[i][1], phone: "+383 44 111 22" + i, status: "booked", createdAt: Date.now() } }));
    [[25, false, "Where it's needed most"], [10, true, `Sponsoring ${avail[0].name}`], [60, false, "Vet care & surgeries"], [15, true, "Food for a month"]].forEach(([amount, monthly, label], i) =>
      dispatch({ type: "donate", donation: { id: newRef("D-"), amount, monthly, fund: "general", label, tribute: "", name: people[i][0], email: people[i][1], last4: "4242", at: Date.now() - i * 3600000 * 20 } })
    );
    dispatch({ type: "volunteer", volunteer: { id: newRef("H-"), role: "walker", avail: ["Sat", "Sun"], name: "Kaltrina Shala", email: "kaltrina@example.com", phone: "+383 44 555 101", message: "I run every weekend in Gërmia, happy to take dogs along!", homeType: "", experience: "", status: "new", at: Date.now() } });
    toast("Sample data loaded");
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-[1.5rem] bg-white p-6 shadow-card"><Database className="text-carrot" /><h3 className="mt-3 font-display text-2xl font-semibold">Load sample data</h3><p className="mt-1 text-sm text-pebble">Adds 5 applications at different stages, 3 visits, 4 donations and a volunteer.</p><Button className="mt-5" onClick={seed}>Load sample data</Button></div>
      <div className="rounded-[1.5rem] bg-white p-6 shadow-card"><Trash2 className="text-carrot" /><h3 className="mt-3 font-display text-2xl font-semibold">Reset everything</h3><p className="mt-1 text-sm text-pebble">Clears all data in this browser and restores the original animals.</p><Button variant="outline" className="mt-5" onClick={() => { if (window.confirm("Reset all demo data?")) { dispatch({ type: "reset" }); toast("Reset done"); } }}>Reset</Button></div>
    </div>
  );
}

const nav = [
  { to: "", label: "Overview", icon: LayoutDashboard, el: <Overview /> },
  { to: "animals", label: "Animals", icon: PawPrint, el: <Animals /> },
  { to: "applications", label: "Applications", icon: ClipboardList, el: <Applications /> },
  { to: "visits", label: "Visits", icon: CalendarCheck, el: <Visits /> },
  { to: "giving", label: "Donations", icon: HandCoins, el: <Giving /> },
  { to: "people", label: "Volunteers & inbox", icon: Users, el: <People /> },
  { to: "settings", label: "Settings", icon: Database, el: <Settings /> },
];

export default function Admin() {
  const { state } = useStore();
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const badges = useMemo(() => ({
    applications: state.applications.filter((a) => a.status === "submitted").length,
    visits: state.visits.filter((v) => v.status === "booked" && v.date === isoDate(new Date())).length,
    people: state.volunteers.filter((v) => v.status === "new").length + state.messages.filter((m) => !m.read).length,
  }), [state.applications, state.visits, state.volunteers, state.messages]);
  if (!signedIn) return <Login onIn={() => setSignedIn(true)} />;
  return (
    <div className="min-h-screen bg-oat lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-bark text-oat lg:sticky lg:top-0 lg:h-screen">
        <div className="p-5"><Logo light /><p className="mt-1 hidden text-xs text-oat/50 lg:block">Staff dashboard</p></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {nav.map((n) => (
            <NavLink key={n.to} to={`/admin/${n.to}`} end={n.to === ""} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${isActive ? "bg-carrot text-white" : "text-oat/70 hover:bg-oat/10 hover:text-oat"}`}>
              <n.icon size={18} /> {n.label}
              {badges[n.to] > 0 && <span className="ml-auto rounded-full bg-honey px-2 text-xs text-bark">{badges[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="hidden space-y-1 px-3 lg:absolute lg:bottom-4 lg:block lg:w-[260px]">
          <Link to="/" target="_blank" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-oat/70 hover:bg-oat/10"><ExternalLink size={16} /> View website</Link>
          <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setSignedIn(false); }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-oat/70 hover:bg-oat/10"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 p-5 sm:p-8">
        <Routes>
          {nav.map((n) => <Route key={n.to} {...(n.to ? { path: n.to } : { index: true })} element={<><header className="mb-8"><p className="text-sm text-pebble">{fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" })}</p><h1 className="font-display text-5xl font-semibold">{n.label}</h1></header>{n.el}</>} />)}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
