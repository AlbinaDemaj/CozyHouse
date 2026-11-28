import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Heart, CheckCircle2, Loader2, Repeat } from "lucide-react";
import { Button, Choice, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { MONTHLY_GOAL, funds, impact } from "../data/shelter";
import { cardMask, money, validate, validators } from "../lib/utils";

const presets = [10, 25, 60, 150];

export default function Donate() {
  const { state, dispatch, pets } = useStore();
  const toast = useToast();
  const [params] = useSearchParams();
  const sponsorPet = pets.find((p) => p.id === params.get("sponsor"));
  const [monthly, setMonthly] = useState(Boolean(sponsorPet));
  const [amount, setAmount] = useState(sponsorPet ? 10 : 25);
  const [custom, setCustom] = useState("");
  const [fund, setFund] = useState(sponsorPet ? `sponsor:${sponsorPet.id}` : "general");
  const [tribute, setTribute] = useState("");
  const [form, setForm] = useState({ name: state.profile.name || "", email: state.profile.email || "", card: "", expiry: "", cvc: "", anonymous: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const value = custom ? Number(custom) : amount;
  const month = new Date().toISOString().slice(0, 7);
  const raised = 3840 + state.donations.filter((d) => !d.cancelled && new Date(d.at).toISOString().slice(0, 7) === month).reduce((s, d) => s + d.amount, 0);
  const sponsorable = pets.filter((p) => p.status === "available");
  const fundLabel = fund.startsWith("sponsor:") ? `Sponsoring ${pets.find((p) => p.id === fund.slice(8))?.name}` : funds.find((f) => f.id === fund)?.label;
  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : cardMask(k, e.target.value);
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };

  const give = async (e) => {
    e.preventDefault();
    const errs = validate({ ...form, value }, {
      value: (v) => (v >= 2 ? "" : "The minimum is €2."),
      name: validators.name, email: validators.email, card: validators.card, expiry: validators.expiry, cvc: validators.cvc,
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1200));
    const donation = { id: newRef("D-"), amount: value, monthly, fund, label: fundLabel, tribute: tribute.trim(), name: form.anonymous ? "Anonymous" : form.name.trim(), email: form.email.trim().toLowerCase(), last4: form.card.replace(/\s/g, "").slice(-4), at: Date.now() };
    dispatch({ type: "donate", donation });
    dispatch({ type: "profile", profile: { name: form.name, email: form.email } });
    setBusy(false);
    setDone(donation);
    toast("Thank you so much! 🧡");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done) {
    return (
      <div className="container-x py-16">
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto max-w-xl rounded-[2rem] bg-white p-10 text-center shadow-card">
          <CheckCircle2 size={56} className="mx-auto text-sage" />
          <h1 className="mt-4 font-display text-5xl font-semibold">Thank you, {done.name.split(" ")[0]}!</h1>
          <p className="mt-3 text-lg">Your {done.monthly ? "monthly gift" : "gift"} of <b>{money(done.amount)}</b> goes to: {done.label}.</p>
          {done.tribute && <p className="mt-2 text-pebble">In honour of {done.tribute}.</p>}
          <p className="mt-4 rounded-2xl bg-hay p-4 text-sm">A receipt has been sent to {done.email}. Reference {done.id}.{done.monthly && " You can stop a monthly gift any time in My Cozy House."}</p>
          <div className="mt-8 flex justify-center gap-3"><Button to="/pets">Meet the animals</Button><Button to="/my" variant="outline">My giving</Button></div>
        </motion.div>
      </div>
    );
  }

  return (
    <form onSubmit={give} noValidate className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h1 className="font-display text-6xl font-semibold leading-[0.95]">Help us keep the lights on, the bowls full</h1>
        <p className="mt-4 max-w-lg text-lg text-pebble">We care for around 60 animals at a time. Everything (food, vet bills, heating, the rescue van) is paid for by people like you.</p>
        <div className="mt-8 rounded-[1.75rem] bg-bark p-6 text-oat">
          <div className="flex justify-between text-sm font-bold"><span>{money(raised)} raised this month</span><span className="text-honey">{Math.round((raised / MONTHLY_GOAL) * 100)}% of {money(MONTHLY_GOAL)}</span></div>
          <div className="mt-2 h-4 overflow-hidden rounded-full bg-oat/15"><div className="h-full rounded-full bg-honey" style={{ width: `${Math.min(100, (raised / MONTHLY_GOAL) * 100)}%` }} /></div>
        </div>
        <ul className="mt-8 space-y-3">
          {impact.map(([n, t]) => <li key={n} className="flex items-center gap-4"><span className="flex h-12 w-16 items-center justify-center rounded-2xl bg-honey/50 font-display text-xl font-semibold">{money(n)}</span><span>{t}</span></li>)}
        </ul>
        {sponsorPet && <img src={sponsorPet.images[0]} alt={sponsorPet.name} className="mt-8 aspect-[16/10] w-full rounded-[2rem] object-cover" />}
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
        <div className="grid grid-cols-2 rounded-full bg-hay p-1">
          {[[false, "One-off"], [true, "Monthly"]].map(([v, l]) => (
            <button key={l} type="button" aria-pressed={monthly === v} onClick={() => setMonthly(v)} className={`flex items-center justify-center gap-2 rounded-full py-3 font-bold transition ${monthly === v ? "bg-white shadow-card" : "text-pebble"}`}>{v && <Repeat size={16} />} {l}</button>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {presets.map((p) => <button key={p} type="button" aria-pressed={!custom && amount === p} onClick={() => { setAmount(p); setCustom(""); }} className={`rounded-2xl border-2 py-4 font-display text-2xl font-semibold transition ${!custom && amount === p ? "border-carrot bg-carrot/10 text-carrot" : "border-straw hover:border-bark"}`}>{money(p)}</button>)}
        </div>
        <Field className="mt-3" label="Or another amount (€)" type="number" min="2" inputMode="decimal" value={custom} onChange={(e) => { setCustom(e.target.value); setErrors((x) => ({ ...x, value: "" })); }} error={errors.value} />
        <p className="mt-2 text-sm text-pebble">{impact.filter(([n]) => n <= value).pop()?.[1] ? `${money(value)} ${impact.filter(([n]) => n <= value).pop()[1]}${monthly ? ", every month" : ""}.` : "Every euro helps."}</p>

        <p className="mb-2 mt-6 font-bold">Where should it go?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {funds.map((f) => <Choice key={f.id} name="fund" checked={fund === f.id} onChange={() => setFund(f.id)}>{f.label}</Choice>)}
        </div>
        <Field as="select" className="mt-2" label="Or sponsor an animal" value={fund.startsWith("sponsor:") ? fund : ""} onChange={(e) => e.target.value && setFund(e.target.value)}>
          <option value="">Choose a friend to sponsor…</option>
          {sponsorable.map((p) => <option key={p.id} value={`sponsor:${p.id}`}>{p.name} ({p.species})</option>)}
        </Field>
        <Field className="mt-4" label="In honour or memory of (optional)" value={tribute} onChange={(e) => setTribute(e.target.value)} placeholder="e.g. our dog Lucky" />

        <div className="mt-6 grid gap-4 border-t border-straw pt-6 sm:grid-cols-2">
          <Field label="Name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
          <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} hint="For your receipt" />
          <Field label="Card number" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={form.card} onChange={set("card")} error={errors.card} className="sm:col-span-2" />
          <Field label="Expiry" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={form.expiry} onChange={set("expiry")} error={errors.expiry} />
          <Field label="CVC" inputMode="numeric" autoComplete="off" placeholder="123" value={form.cvc} onChange={set("cvc")} error={errors.cvc} />
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={form.anonymous} onChange={set("anonymous")} className="h-4 w-4 accent-[#EE7F3B]" /> Keep my gift anonymous</label>
        <p className="mt-4 flex items-center gap-2 rounded-2xl bg-honey/30 px-4 py-3 text-sm"><Lock size={15} /> Demo: no money is taken and card details never leave your browser. Try 4242 4242 4242 4242.</p>
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>{busy ? <Loader2 className="animate-spin" size={18} /> : <Heart size={18} />} Give {money(value || 0)}{monthly ? " monthly" : ""}</Button>
      </div>
    </form>
  );
}
