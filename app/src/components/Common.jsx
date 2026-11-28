import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu as MenuIcon, X, PawPrint, Clock, MapPin, Phone, Mail, CalendarCheck } from "lucide-react";
import { Button, Field, Modal } from "./ui";
import { useStore, useToast, newRef } from "../store/store";
import { ageLabel, shelter } from "../data/shelter";
import { fmtDate, nextVisitDays, validate, validators, visitSlots } from "../lib/utils";

export function Logo({ light }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Cozy House — home">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-carrot text-white"><PawPrint size={22} /></span>
      <span className={`whitespace-nowrap font-display text-xl font-semibold sm:text-2xl ${light ? "text-oat" : "text-bark"}`}>Cozy House</span>
    </Link>
  );
}

export function FavButton({ pet, className = "" }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const on = state.favourites.includes(pet.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${pet.name} from favourites` : `Add ${pet.name} to favourites`}
      onClick={(e) => {
        e.preventDefault();
        dispatch({ type: "fav/toggle", id: pet.id });
        toast(on ? "Removed from favourites" : `${pet.name} added to favourites ♥`);
      }}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-card transition hover:scale-110 ${className}`}
    >
      <Heart size={18} className={on ? "fill-carrot text-carrot" : "text-bark"} />
    </button>
  );
}

export function PetCard({ pet, extra }) {
  const unavailable = pet.status !== "available";
  return (
    <article className="group relative">
      <Link to={`/pets/${pet.id}`} className="relative block overflow-hidden rounded-[1.75rem] bg-hay">
        <img src={pet.images[0]} alt={pet.name} loading="lazy" className={`aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105 ${unavailable ? "opacity-70 grayscale-[40%]" : ""}`} />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {pet.urgent && pet.status === "available" && <span className="rounded-full bg-carrot px-3 py-1 text-xs font-extrabold text-white">Waiting the longest</span>}
          {pet.arrivedDaysAgo <= 21 && <span className="rounded-full bg-honey px-3 py-1 text-xs font-extrabold">New arrival</span>}
          {pet.bonded && <span className="rounded-full bg-sky px-3 py-1 text-xs font-extrabold">Bonded pair</span>}
        </div>
        {unavailable && (
          <span className="absolute inset-x-3 bottom-3 rounded-2xl bg-bark/85 py-2 text-center text-sm font-extrabold text-oat backdrop-blur">{pet.status === "reserved" ? "Reserved" : "Adopted 🎉"}</span>
        )}
      </Link>
      <FavButton pet={pet} className="absolute right-3 top-3" />
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <Link to={`/pets/${pet.id}`} className="font-display text-2xl font-semibold hover:text-carrot">{pet.name}</Link>
          <p className="text-sm text-pebble">{pet.sex === "pair" ? "Pair" : pet.sex === "female" ? "Female" : "Male"} · {ageLabel(pet.ageMonths)} · {pet.breed.split("(")[0].trim()}</p>
        </div>
        <span className="mt-1 text-xl" aria-hidden>{pet.species === "dog" ? "🐶" : "🐱"}</span>
      </div>
      {extra}
    </article>
  );
}

export function TraitBar({ label, value }) {
  return (
    <div>
      <div className="flex justify-between text-sm font-semibold"><span>{label}</span><span className="text-pebble">{value}/5</span></div>
      <div className="mt-1.5 flex gap-1" aria-label={`${label} ${value} of 5`}>
        {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-2.5 flex-1 rounded-full ${n <= value ? "bg-carrot" : "bg-straw"}`} />)}
      </div>
    </div>
  );
}

/* Book a meet-and-greet with one pet. */
export function VisitModal({ pet, open, onClose }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const days = useMemo(() => nextVisitDays(12), []);
  // Start on the first day that still has a free slot (today may already be over).
  const firstFree = days.find((d) => visitSlots(d, state.visits).some((s) => s.left > 0)) || days[0];
  const [date, setDate] = useState(firstFree);
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ name: state.profile.name || "", email: state.profile.email || "", phone: state.profile.phone || "" });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  useEffect(() => {
    if (open) {
      setDone(null);
      setTime("");
      setDate(firstFree);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const slots = visitSlots(date, state.visits);

  const book = (e) => {
    e.preventDefault();
    const errs = validate({ ...form, time }, { time: (v) => (v ? "" : "Pick a time."), name: validators.name, email: validators.email, phone: validators.phone });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const visit = { id: newRef("V-"), petId: pet.id, petName: pet.name, date, time, ...form, email: form.email.trim().toLowerCase(), status: "booked", createdAt: Date.now() };
    dispatch({ type: "visit/book", visit });
    dispatch({ type: "profile", profile: form });
    setDone(visit);
    toast(`Visit with ${pet.name} booked`);
  };

  return (
    <Modal open={open} onClose={onClose} label={`Visit ${pet?.name}`}>
      {pet && (
        <div className="p-6 sm:p-8">
          {done ? (
            <div className="text-center">
              <CalendarCheck size={48} className="mx-auto text-sage" />
              <h2 className="mt-4 font-display text-3xl font-semibold">See you soon!</h2>
              <p className="mt-2 text-pebble">{pet.name} is expecting you on {fmtDate(done.date, { weekday: "long", day: "numeric", month: "long" })} at {done.time}.</p>
              <p className="mt-4 font-display text-2xl tracking-widest">{done.id}</p>
              <p className="mt-4 rounded-2xl bg-hay p-4 text-sm">{shelter.address}. Please bring ID. Visits last about 40 minutes.</p>
              <Button className="mt-6" onClick={onClose}>Done</Button>
            </div>
          ) : (
            <form onSubmit={book} noValidate>
              <div className="flex items-center gap-4">
                <img src={pet.images[0]} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                <div><h2 className="font-display text-3xl font-semibold">Meet {pet.name}</h2><p className="text-pebble">A relaxed 40-minute visit at the shelter.</p></div>
              </div>
              <p className="mb-2 mt-6 text-sm font-extrabold">Day</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {days.map((d) => (
                  <button key={d} type="button" aria-pressed={date === d} onClick={() => { setDate(d); setTime(""); }} className={`rounded-2xl border py-2 text-center text-sm ${date === d ? "border-carrot bg-carrot text-white" : "border-straw bg-white hover:border-bark"}`}>
                    <span className="block text-[11px] font-extrabold uppercase">{fmtDate(d, { weekday: "short" })}</span>
                    <span className="font-display text-lg">{Number(d.slice(8))}</span>
                  </button>
                ))}
              </div>
              <p className="mb-2 mt-5 text-sm font-extrabold">Time</p>
              <div className="grid grid-cols-4 gap-2">
                {slots.map((sl) => (
                  <button key={sl.time} type="button" disabled={!sl.left} aria-pressed={time === sl.time} onClick={() => setTime(sl.time)} className={`rounded-xl border py-2.5 text-sm font-bold ${time === sl.time ? "border-bark bg-bark text-oat" : sl.left ? "border-straw bg-white hover:border-carrot" : "border-transparent bg-bark/5 text-bark/30 line-through"}`}>{sl.time}</button>
                ))}
              </div>
              {errors.time && <p className="mt-2 text-sm text-carrot">{errors.time}</p>}
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
                <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
                <Field label="Phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
              </div>
              <Button type="submit" size="lg" className="mt-6 w-full"><CalendarCheck size={18} /> Book visit</Button>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}

const links = [
  { to: "/pets", label: "Adopt" },
  { to: "/match", label: "Match quiz" },
  { to: "/help", label: "Get involved" },
  { to: "/stories", label: "Our story" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { state } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="sticky top-0 z-50 border-b border-straw/70 bg-oat/90 backdrop-blur-xl">
      <div className="container-x flex h-[76px] items-center gap-4">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-full px-4 py-2 font-bold transition ${isActive ? "bg-bark text-oat" : "hover:bg-bark/5"}`}>{l.label}</NavLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link to="/my" className="relative flex h-11 items-center gap-2 rounded-full px-3 font-bold hover:bg-bark/5" aria-label={`My Cozy House, ${state.favourites.length} favourites`}>
            <Heart size={20} className={state.favourites.length ? "fill-carrot text-carrot" : ""} />
            <span className="hidden sm:inline">My Cozy House</span>
            {state.favourites.length > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-carrot px-1 text-[11px] text-white">{state.favourites.length}</span>}
          </Link>
          <Button to="/donate" size="sm" className="ml-1">Donate</Button>
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <MenuIcon />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-straw lg:hidden">
            <div className="container-x flex flex-col py-3">
              {[...links, { to: "/my", label: "My Cozy House" }, { to: "/donate", label: "Donate" }].map((l) => <Link key={l.to} to={l.to} className="border-b border-straw/60 py-4 font-display text-2xl font-semibold">{l.label}</Link>)}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 bg-bark text-oat">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-oat/70">A small, volunteer-run shelter in Prishtinë. Since 2017 we've found homes for more than 1,400 dogs and cats.</p>
        </div>
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-honey">Visit</h3>
          <ul className="mt-4 space-y-2 text-sm text-oat/80">
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> {shelter.address}</li>
            {shelter.hours.map(([d, h]) => <li key={d} className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0" /> {d}: {h}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-honey">Contact</h3>
          <ul className="mt-4 space-y-2 text-sm text-oat/80">
            <li><a href={shelter.phoneHref} className="flex gap-2 hover:text-oat"><Phone size={16} /> {shelter.phone}</a></li>
            <li><a href={`mailto:${shelter.email}`} className="flex gap-2 hover:text-oat"><Mail size={16} /> {shelter.email}</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-honey">Help</h3>
          <ul className="mt-4 space-y-2 text-sm text-oat/80">
            {[["/pets", "Adopt a pet"], ["/donate", "Donate"], ["/help", "Volunteer & foster"], ["/help#wishlist", "Supplies wishlist"], ["/my", "My applications"], ["/admin", "Staff login"]].map(([to, l]) => <li key={to}><Link to={to} className="hover:text-oat">{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-oat/10 py-6 text-xs text-oat/50 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Cozy House. A portfolio project by Albina Demaj.</p>
        <p>Demo site: applications, visits and donations are simulated and stay in your browser.</p>
      </div>
    </footer>
  );
}

export { ageLabel };
