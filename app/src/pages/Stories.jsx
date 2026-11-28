import { Quote } from "lucide-react";
import { Button, Reveal } from "../components/ui";
import { useStore } from "../store/store";
import { stories } from "../data/shelter";

const timeline = [
  ["2017", "Two friends, one garage", "Blerta and Ilir start taking in street dogs in a garage in Veternik."],
  ["2019", "A real shelter", "A local business donates land; volunteers build 20 kennels in one summer."],
  ["2022", "Cats move in", "A dedicated cat house with heated rooms and a sunny window wall."],
  ["2025", "1,400 homes", "Our 1,400th adoption, and a vet clinic on site for neutering."],
];

export default function Stories() {
  const { pets } = useStore();
  const adoptedHere = pets.filter((p) => p.status === "adopted");
  return (
    <div className="container-x py-10">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-6xl font-semibold leading-[0.95]">Every animal deserves a cozy house</h1>
          <p className="mt-5 text-lg text-pebble">We are a volunteer-run shelter in Prishtinë. We rescue, treat, neuter and rehome dogs and cats, and we never put down a healthy animal. Since 2017 more than 1,400 of them have found families.</p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[["1,400+", "adopted"], ["60", "in our care"], ["40", "volunteers"]].map(([n, l]) => <div key={l} className="rounded-2xl bg-honey/40 p-4"><p className="font-display text-4xl font-semibold">{n}</p><p className="text-sm font-bold">{l}</p></div>)}
          </div>
        </div>
        <img src="./images/story-forest.webp" alt="A volunteer hugging a dog in the forest" className="aspect-[4/5] w-full rounded-[2rem] object-cover sm:aspect-[4/3]" />
      </div>

      <section className="mt-20">
        <h2 className="font-display text-5xl font-semibold">Our story</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-4">
          {timeline.map(([y, t, d], n) => (
            <Reveal key={y} delay={n * 0.06}><li className="h-full rounded-[1.5rem] bg-white p-6 shadow-card"><p className="font-display text-4xl font-semibold text-carrot">{y}</p><p className="mt-2 font-bold">{t}</p><p className="mt-1 text-pebble">{d}</p></li></Reveal>
          ))}
        </ol>
      </section>

      <section className="mt-20">
        <h2 className="font-display text-5xl font-semibold">Happy endings</h2>
        <div className="mt-8 space-y-8">
          {stories.map((s, n) => (
            <Reveal key={s.name}>
              <article className={`grid overflow-hidden rounded-[2rem] bg-white shadow-card md:grid-cols-2 ${n % 2 ? "md:[direction:rtl]" : ""}`}>
                <img src={s.image} alt={s.name} loading="lazy" className="h-full min-h-[280px] w-full object-cover" />
                <div className="flex flex-col justify-center p-8 sm:p-12 md:[direction:ltr]">
                  <Quote className="text-honey" size={36} />
                  <p className="mt-4 font-display text-2xl leading-snug">{s.text}</p>
                  <p className="mt-6 font-bold">{s.name} <span className="font-normal text-pebble">· {s.family} · {s.year}</span></p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        {adoptedHere.length > 0 && <p className="mt-8 rounded-2xl bg-sage/15 p-5 font-bold text-sage">Recently adopted: {adoptedHere.map((p) => p.name).join(", ")} 🎉</p>}
      </section>
      <div className="mt-16 text-center"><Button to="/pets" size="lg">Write the next happy ending</Button></div>
    </div>
  );
}
