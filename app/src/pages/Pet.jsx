import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, X, Syringe, Scissors, Cpu, Stethoscope, CalendarCheck, ClipboardList, Share2, ChevronLeft, HeartHandshake, Home, Clock } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { FavButton, PetCard, TraitBar, VisitModal } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { ageLabel, matchScore } from "../data/shelter";
import { money } from "../lib/utils";

export default function Pet() {
  const { id } = useParams();
  const { state, pets } = useStore();
  const toast = useToast();
  const pet = pets.find((p) => p.id === id);
  const [img, setImg] = useState(0);
  const [visit, setVisit] = useState(false);

  if (!pet) return <div className="container-x py-16"><Empty title="We couldn't find that friend" text="They may already have a home." action={<Button to="/pets">Meet everyone</Button>} /></div>;

  const myApp = state.applications.find((a) => a.petId === pet.id && !["declined", "withdrawn"].includes(a.status));
  const draft = state.drafts[pet.id];
  const match = state.quiz ? matchScore(pet, state.quiz) : null;
  const similar = pets.filter((p) => p.id !== pet.id && p.species === pet.species && p.status === "available").slice(0, 4);
  const yesNo = (v, label) => (
    <li className="flex items-center gap-2">{v ? <Check size={18} className="text-sage" /> : <X size={18} className="text-carrot" />} {label}</li>
  );
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Meet ${pet.name} at Cozy House`, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        toast("Link copied. Share it with a friend!");
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="container-x py-8">
      <Link to="/pets" className="inline-flex items-center gap-1 font-bold text-pebble hover:text-bark"><ChevronLeft size={18} /> All friends</Link>
      <div className="mt-4 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="relative overflow-hidden rounded-[2rem] bg-hay">
            <img src={pet.images[img]} alt={pet.name} className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]" />
            <FavButton pet={pet} className="absolute right-4 top-4 !h-12 !w-12" />
            {pet.status !== "available" && <span className="absolute inset-x-4 bottom-4 rounded-2xl bg-bark/85 py-3 text-center font-display text-xl text-oat">{pet.status === "reserved" ? "Reserved, adoption in progress" : "Adopted! 🎉"}</span>}
          </div>
          {pet.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {pet.images.map((src, n) => <button key={src} type="button" onClick={() => setImg(n)} aria-label={`Photo ${n + 1}`} className={`overflow-hidden rounded-2xl ring-2 ${img === n ? "ring-carrot" : "ring-transparent opacity-70"}`}><img src={src} alt="" className="h-20 w-20 object-cover" /></button>)}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            {pet.urgent && pet.status === "available" && <Badge tone="red">Waiting {pet.arrivedDaysAgo} days</Badge>}
            {pet.bonded && <Badge tone="gold">Bonded pair: adopt together</Badge>}
            {match && <Badge tone={match.score >= 70 ? "green" : "neutral"}>{match.score}% match for you</Badge>}
          </div>
          <h1 className="mt-3 font-display text-6xl font-semibold">{pet.name}</h1>
          <p className="mt-2 text-lg text-pebble">{pet.breed}</p>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Age", ageLabel(pet.ageMonths)], ["Sex", pet.sex === "pair" ? "Pair" : pet.sex[0].toUpperCase() + pet.sex.slice(1)], ["Size", pet.size[0].toUpperCase() + pet.size.slice(1)], ["Colour", pet.colour]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-hay p-3"><dt className="text-xs font-extrabold uppercase tracking-widest text-pebble">{k}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            {pet.status === "available" ? (
              myApp ? (
                <Button to="/my" size="lg"><ClipboardList size={18} /> Your application: {myApp.status}</Button>
              ) : (
                <Button to={`/apply/${pet.id}`} size="lg"><ClipboardList size={18} /> {draft ? "Continue application" : `Adopt ${pet.name}`}</Button>
              )
            ) : null}
            {pet.status !== "adopted" && <Button variant="outline" size="lg" onClick={() => setVisit(true)}><CalendarCheck size={18} /> Book a visit</Button>}
            <Button variant="ghost" onClick={share}><Share2 size={18} /> Share</Button>
          </div>
          <p className="mt-3 text-sm text-pebble">Adoption fee {money(pet.fee)} · includes vaccines, microchip, neutering and a starter kit.</p>

          <section className="mt-8">
            <h2 className="font-display text-3xl font-semibold">{pet.name}'s story</h2>
            <p className="mt-3 text-lg leading-relaxed">{pet.story}</p>
          </section>

          {match && (
            <section className="mt-6 rounded-[1.5rem] bg-white p-5 shadow-card">
              <p className="font-bold">Based on your quiz answers</p>
              <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">{match.why.map((w) => <li key={w.text} className="flex items-center gap-2">{w.ok ? <Check size={16} className="text-sage" /> : <X size={16} className="text-carrot" />} {w.text}</li>)}</ul>
            </section>
          )}

          <section className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <h3 className="font-display text-2xl font-semibold">Personality</h3>
              <TraitBar label="Energy" value={pet.traits.energy} />
              <TraitBar label="Affection" value={pet.traits.affection} />
              <TraitBar label="Playfulness" value={pet.traits.playfulness} />
              <TraitBar label="Independence" value={pet.traits.independence} />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold">Good to know</h3>
              <ul className="mt-3 space-y-2">
                {yesNo(pet.goodWith.kids, "Good with children")}
                {yesNo(pet.goodWith.dogs, "Good with dogs")}
                {yesNo(pet.goodWith.cats, "Good with cats")}
                {yesNo(pet.garden !== "required", pet.garden === "required" ? "Needs a garden" : "Fine without a garden")}
                {yesNo(pet.firstTimeOk, pet.firstTimeOk ? "Great for first-time owners" : "Needs an experienced owner")}
                <li className="flex items-center gap-2"><Clock size={18} className="text-pebble" /> Happy alone for up to {pet.aloneHours} hours</li>
              </ul>
            </div>
          </section>

          <section className="mt-8 rounded-[1.5rem] bg-hay p-6">
            <h3 className="font-display text-2xl font-semibold">Health</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              <li className="flex items-center gap-2"><Syringe size={18} className={pet.health.vaccinated ? "text-sage" : "text-pebble"} /> {pet.health.vaccinated ? "Vaccinated" : "Vaccines due"}</li>
              <li className="flex items-center gap-2"><Scissors size={18} className={pet.health.neutered ? "text-sage" : "text-pebble"} /> {pet.health.neutered ? "Neutered / spayed" : "Neutering included later"}</li>
              <li className="flex items-center gap-2"><Cpu size={18} className="text-sage" /> {pet.health.microchipped ? "Microchipped" : "Chip on adoption"}</li>
              <li className="flex items-center gap-2"><Stethoscope size={18} className="text-sage" /> Vet checked</li>
            </ul>
            {pet.health.notes && <p className="mt-3 text-pebble">{pet.health.notes}</p>}
          </section>

          <section className="mt-6 flex flex-wrap items-center gap-4 rounded-[1.5rem] border-2 border-dashed border-straw p-5">
            <HeartHandshake className="text-carrot" size={32} />
            <div className="flex-1"><p className="font-bold">Can't adopt {pet.name}?</p><p className="text-sm text-pebble">Sponsor their food and care for €10 a month until they find a home.</p></div>
            <Button to={`/donate?sponsor=${pet.id}`} variant="outline" size="sm">Sponsor</Button>
          </section>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="flex items-center gap-2 font-display text-4xl font-semibold"><Home className="text-carrot" /> Also looking for a home</h2>
          <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">{similar.map((p) => <PetCard key={p.id} pet={p} />)}</div>
        </section>
      )}
      <VisitModal pet={pet} open={visit} onClose={() => setVisit(false)} />
    </div>
  );
}
