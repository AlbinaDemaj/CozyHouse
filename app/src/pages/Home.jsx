import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Search, Heart, ClipboardList, Home as HomeIcon, Handshake, Sparkles, Quote, Gift, Users } from "lucide-react";
import { Button, Reveal } from "../components/ui";
import { PetCard } from "../components/Common";
import { useStore } from "../store/store";
import { MONTHLY_GOAL, stories } from "../data/shelter";
import { money } from "../lib/utils";

function Hero() {
  const navigate = useNavigate();
  const { pets } = useStore();
  const waiting = pets.filter((p) => p.status === "available").length;
  const [species, setSpecies] = useState("");
  const [age, setAge] = useState("");
  return (
    <section className="container-x grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_1fr] lg:py-14">
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-honey/50 px-4 py-1.5 text-sm font-extrabold"><Sparkles size={15} /> {waiting} {waiting === 1 ? "friend" : "friends"} waiting today</p>
        <h1 className="mt-5 font-display text-6xl font-semibold leading-[0.95] sm:text-7xl">Not only people <span className="text-carrot">need a home</span></h1>
        <p className="mt-5 max-w-lg text-lg text-pebble">Cozy House is a small shelter in Prishtinë. Meet the dogs and cats in our care, find the one that fits your life, and give them a second chance.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const p = new URLSearchParams();
            if (species) p.set("species", species);
            if (age) p.set("age", age);
            navigate(`/pets?${p}`);
          }}
          className="mt-8 grid max-w-xl gap-2 rounded-[1.75rem] bg-white p-2 shadow-card sm:grid-cols-[1fr_1fr_auto]"
        >
          <select value={species} onChange={(e) => setSpecies(e.target.value)} aria-label="Dog or cat" className="h-12 rounded-2xl bg-hay px-4 font-bold outline-none">
            <option value="">Dogs & cats</option><option value="dog">Dogs</option><option value="cat">Cats</option>
          </select>
          <select value={age} onChange={(e) => setAge(e.target.value)} aria-label="Age" className="h-12 rounded-2xl bg-hay px-4 font-bold outline-none">
            <option value="">Any age</option><option value="baby">Puppy / kitten</option><option value="young">Young</option><option value="adult">Adult</option><option value="senior">Senior</option>
          </select>
          <Button type="submit"><Search size={18} /> Find a friend</Button>
        </form>
        <p className="mt-4 text-sm text-pebble">Not sure? <Link to="/match" className="font-bold text-carrot underline">Take the 1-minute match quiz</Link></p>
      </div>
      <div className="relative grid grid-cols-2 gap-4">
        <motion.img initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8 }} src="./images/pet-snow.webp" alt="Snow, a white dog wearing heart sunglasses" className="col-span-2 aspect-[16/10] w-full rounded-[2rem] object-cover shadow-lift" />
        <motion.img initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.1 }} src="./images/pet-mango.webp" alt="Mango, a ginger cat" className="aspect-square w-full rounded-[2rem] object-cover" />
        <motion.img initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }} src="./images/pet-woody.webp" alt="Woody, a small white dog" className="aspect-square w-full rounded-[2rem] object-cover" />
        <span className="absolute -left-3 top-1/2 hidden rotate-[-8deg] rounded-2xl bg-white px-4 py-3 font-display text-lg font-semibold shadow-lift sm:block">🐾 1,400+ adopted</span>
      </div>
    </section>
  );
}

function Featured() {
  const { pets } = useStore();
  const list = pets.filter((p) => p.status === "available").sort((a, b) => Number(Boolean(b.urgent)) - Number(Boolean(a.urgent)) || b.arrivedDaysAgo - a.arrivedDaysAgo).slice(0, 4);
  return (
    <section className="container-x py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-5xl font-semibold">Friends looking for a home</h2>
          <p className="mt-2 text-pebble">These four have been waiting the longest.</p>
        </div>
        <Button to="/pets" variant="outline">Meet everyone <ArrowRight size={16} /></Button>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
        {list.map((p, n) => <Reveal key={p.id} delay={n * 0.06}><PetCard pet={p} /></Reveal>)}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Heart, title: "Find your match", text: "Browse profiles or take the quiz. Save favourites as you go." },
    { icon: ClipboardList, title: "Apply online", text: "Ten minutes, saved as you type. We reply within two days." },
    { icon: Handshake, title: "Meet & greet", text: "Book a visit to spend time together at the shelter." },
    { icon: HomeIcon, title: "Welcome home", text: "A quick home check, the paperwork, and off you go." },
  ];
  return (
    <section className="bg-hay py-16">
      <div className="container-x">
        <h2 className="text-center font-display text-5xl font-semibold">How adoption works</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {steps.map((s, n) => (
            <Reveal key={s.title} delay={n * 0.06}>
              <div className="relative h-full rounded-[1.75rem] bg-white p-7 shadow-card">
                <span className="absolute -top-4 right-6 flex h-9 w-9 items-center justify-center rounded-full bg-bark font-display text-oat">{n + 1}</span>
                <s.icon className="text-carrot" size={30} />
                <h3 className="mt-4 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-pebble">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stories() {
  return (
    <section className="container-x py-16">
      <h2 className="font-display text-5xl font-semibold">Happy endings</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {stories.map((s, n) => (
          <Reveal key={s.name} delay={n * 0.06}>
            <figure className="h-full overflow-hidden rounded-[1.75rem] bg-white shadow-card">
              <img src={s.image} alt={`${s.name} with ${s.family}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <figcaption className="p-6">
                <Quote className="text-honey" />
                <p className="mt-2">{s.text}</p>
                <p className="mt-4 font-bold">{s.name} <span className="font-normal text-pebble">· adopted by {s.family}, {s.year}</span></p>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Support() {
  const { state } = useStore();
  const month = new Date().toISOString().slice(0, 7);
  const raised = 3840 + state.donations.filter((d) => !d.cancelled && new Date(d.at).toISOString().slice(0, 7) === month).reduce((s, d) => s + d.amount, 0);
  const pct = Math.min(100, (raised / MONTHLY_GOAL) * 100);
  return (
    <section className="container-x py-10">
      <div className="grid overflow-hidden rounded-[2rem] bg-bark text-oat lg:grid-cols-[1.2fr_1fr]">
        <div className="p-8 sm:p-12">
          <h2 className="font-display text-5xl font-semibold">Can't adopt? You can still help</h2>
          <p className="mt-3 max-w-md text-oat/70">We receive no government funding. Food, vet bills and heating come from people like you.</p>
          <div className="mt-8">
            <div className="flex justify-between text-sm font-bold"><span>{money(raised)} raised this month</span><span className="text-honey">goal {money(MONTHLY_GOAL)}</span></div>
            <div className="mt-2 h-4 overflow-hidden rounded-full bg-oat/15"><motion.div className="h-full rounded-full bg-honey" initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.2 }} /></div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/donate" size="lg">Donate</Button>
            <Button to="/help#wishlist" variant="ghostLight" size="lg"><Gift size={18} /> Send supplies</Button>
            <Button to="/help" variant="ghostLight" size="lg"><Users size={18} /> Volunteer or foster</Button>
          </div>
        </div>
        <img src="./images/supplies.webp" alt="Dog treats" loading="lazy" className="h-full min-h-[280px] w-full object-cover" />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Featured />
      <HowItWorks />
      <Stories />
      <Support />
    </>
  );
}
