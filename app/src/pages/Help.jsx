import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Home, Footprints, Camera, Truck, Gift, CheckCircle2, Package } from "lucide-react";
import { Button, Choice, Field, Modal, QtyStepper } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { supplies } from "../data/shelter";
import { money, validate, validators } from "../lib/utils";

const roles = [
  { id: "foster", icon: Home, title: "Foster", text: "Give a puppy, a nervous dog or a recovering cat a home for 2–8 weeks. We cover food and vet bills." },
  { id: "walker", icon: Footprints, title: "Dog walker", text: "Two hours a week walking dogs in Gërmia park. The single best thing for their wellbeing." },
  { id: "photo", icon: Camera, title: "Photographer", text: "Great photos double adoption interest. Shoot new arrivals once a month." },
  { id: "driver", icon: Truck, title: "Driver", text: "Help with vet trips, rescues and collecting donations. A licence and a free afternoon." },
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Pledge({ item, onClose }) {
  const { dispatch, state } = useStore();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState("dropoff");
  const [email, setEmail] = useState(state.profile.email || "");
  const [error, setError] = useState("");
  if (!item) return <Modal open={false} onClose={onClose} />;
  return (
    <Modal open onClose={onClose} label={`Pledge ${item.item}`}>
      <form
        noValidate
        className="p-6 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          const m = validators.email(email);
          if (m) return setError(m);
          dispatch({ type: "pledge", pledge: { id: newRef("P-"), itemId: item.id, item: item.item, qty, method, email: email.trim().toLowerCase(), at: Date.now() } });
          toast("Thank you! We'll email you the drop-off details.");
          onClose();
        }}
      >
        <h2 className="font-display text-3xl font-semibold">{item.item}</h2>
        <div className="mt-5 flex items-center justify-between rounded-2xl bg-hay p-4"><span className="font-bold">How many?</span><QtyStepper value={qty} onChange={setQty} max={20} /></div>
        <p className="mb-2 mt-5 font-bold">How will you send it?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Choice name="method" checked={method === "dropoff"} onChange={() => setMethod("dropoff")}>Drop off at the shelter</Choice>
          <Choice name="method" checked={method === "courier"} onChange={() => setMethod("courier")}>Order online to our address</Choice>
        </div>
        <Field className="mt-5" label="Email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-6 w-full"><Gift size={16} /> Pledge {qty}</Button>
      </form>
    </Modal>
  );
}

export default function Help() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const { hash } = useLocation();
  const [role, setRole] = useState("foster");
  const [avail, setAvail] = useState([]);
  const [form, setForm] = useState({ name: state.profile.name || "", email: state.profile.email || "", phone: state.profile.phone || "", message: "", homeType: "", experience: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [pledge, setPledge] = useState(null);

  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [hash]);

  const pledged = (id) => state.pledges.filter((p) => p.itemId === id).reduce((s, p) => s + p.qty, 0);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };
  const submit = (e) => {
    e.preventDefault();
    const errs = validate({ ...form, avail }, {
      name: validators.name, email: validators.email, phone: validators.phone,
      avail: (v) => (v.length ? "" : "Pick at least one day."),
      ...(role === "foster" && { homeType: validators.required }),
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: "volunteer", volunteer: { id: newRef("H-"), role, avail, ...form, email: form.email.trim().toLowerCase(), status: "new", at: Date.now() } });
    setSent(true);
    toast("Thank you for offering to help!");
  };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl font-semibold">Get involved</h1>
      <p className="mt-2 max-w-xl text-lg text-pebble">Cozy House runs on 40 volunteers and a handful of foster families. There's a role for every schedule.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {roles.map((r) => (
            <button key={r.id} type="button" onClick={() => { setRole(r.id); setSent(false); }} aria-pressed={role === r.id} className={`flex gap-4 rounded-[1.5rem] border-2 bg-white p-5 text-left shadow-card transition ${role === r.id ? "border-carrot" : "border-transparent hover:border-straw"}`}>
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${role === r.id ? "bg-carrot text-white" : "bg-hay"}`}><r.icon /></span>
              <span><span className="block font-display text-2xl font-semibold">{r.title}</span><span className="text-sm text-pebble">{r.text}</span></span>
            </button>
          ))}
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 size={52} className="mx-auto text-sage" />
              <h2 className="mt-4 font-display text-4xl font-semibold">Thank you, {form.name.split(" ")[0]}!</h2>
              <p className="mt-2 text-pebble">Our volunteer coordinator will call you within a week to arrange a short induction.</p>
              <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Sign up for another role</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2 className="font-display text-3xl font-semibold">Sign up as a {roles.find((r) => r.id === role).title.toLowerCase()}</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
                <Field label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} />
                <Field label="Phone" type="tel" value={form.phone} onChange={set("phone")} error={errors.phone} />
                {role === "foster" && (
                  <>
                    <Field as="select" label="Your home" value={form.homeType} onChange={set("homeType")} error={errors.homeType}>
                      <option value="">Choose…</option><option>Apartment</option><option>House with yard</option><option>House with large garden</option>
                    </Field>
                    <Field as="select" label="Could you foster…" value={form.experience} onChange={set("experience")}>
                      <option value="">Anyone</option><option>Puppies / kittens</option><option>Adult dogs</option><option>Cats only</option><option>Animals recovering from surgery</option>
                    </Field>
                  </>
                )}
              </div>
              <p className="mb-2 mt-6 font-bold">Which days are you usually free?</p>
              <div className="flex flex-wrap gap-2">
                {days.map((d) => <button key={d} type="button" aria-pressed={avail.includes(d)} onClick={() => { setAvail((a) => (a.includes(d) ? a.filter((x) => x !== d) : [...a, d])); setErrors((x) => ({ ...x, avail: "" })); }} className={`h-11 w-14 rounded-xl font-bold ${avail.includes(d) ? "bg-bark text-oat" : "bg-hay"}`}>{d}</button>)}
              </div>
              {errors.avail && <p className="mt-1.5 text-sm text-carrot">{errors.avail}</p>}
              <Field as="textarea" className="mt-6" label="Anything we should know? (optional)" value={form.message} onChange={set("message")} maxLength={600} />
              <Button type="submit" size="lg" className="mt-6">Send</Button>
            </form>
          )}
        </div>
      </div>

      <section id="wishlist" className="mt-20">
        <h2 className="flex items-center gap-3 font-display text-5xl font-semibold"><Package className="text-carrot" /> Supplies wishlist</h2>
        <p className="mt-2 text-pebble">What we need this month. Pledge an item and drop it off, or order it online to our address.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {supplies.map((s) => {
            const got = Math.min(s.needed, Math.round(s.needed * 0.35) + pledged(s.id));
            const pct = (got / s.needed) * 100;
            return (
              <div key={s.id} className="flex items-center gap-5 rounded-[1.5rem] bg-white p-5 shadow-card">
                <div className="flex-1">
                  <p className="font-bold">{s.item}</p>
                  <p className="text-sm text-pebble">{got} of {s.needed} {s.price ? `· about ${money(s.price)} each` : "· gently used is perfect"}</p>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-straw"><div className={`h-full rounded-full ${pct >= 100 ? "bg-sage" : "bg-honey"}`} style={{ width: `${pct}%` }} /></div>
                </div>
                <Button size="sm" variant={pct >= 100 ? "ghost" : "outline"} disabled={pct >= 100} onClick={() => setPledge(s)}>{pct >= 100 ? "Covered ✓" : "Pledge"}</Button>
              </div>
            );
          })}
        </div>
      </section>
      <Pledge key={pledge?.id || "none"} item={pledge} onClose={() => setPledge(null)} />
    </div>
  );
}
