import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, RotateCcw, Sparkles, ChevronLeft } from "lucide-react";
import { Button } from "../components/ui";
import { PetCard } from "../components/Common";
import { useStore } from "../store/store";
import { matchScore, quiz } from "../data/shelter";

export default function Match() {
  const { state, dispatch, pets } = useStore();
  const [answers, setAnswers] = useState(state.quiz || {});
  const [step, setStep] = useState(state.quiz ? quiz.length : 0);
  const done = step >= quiz.length;

  const answer = (id, value) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    if (step === quiz.length - 1) dispatch({ type: "quiz", answers: next });
    setStep((s) => s + 1);
  };

  const results = done
    ? pets.filter((p) => p.status === "available").map((p) => ({ pet: p, ...matchScore(p, answers) })).filter((r) => r.score > 0).sort((a, b) => b.score - a.score)
    : [];

  if (done) {
    return (
      <div className="container-x py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-honey/50 px-4 py-1.5 text-sm font-extrabold"><Sparkles size={15} /> Your matches</p>
            <h1 className="mt-3 font-display text-6xl font-semibold">Friends who'd fit your life</h1>
            <p className="mt-2 text-pebble">Ranked by how well they suit your home, routine and household. Your score also appears on each profile.</p>
          </div>
          <Button variant="outline" onClick={() => { setStep(0); setAnswers({}); }}><RotateCcw size={16} /> Retake quiz</Button>
        </div>
        {results.length === 0 ? (
          <p className="mt-10 rounded-3xl bg-hay p-8 text-center text-lg">No perfect matches right now, but new friends arrive every week. Try “open to both” or check back soon.</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {results.map(({ pet, score, why }) => (
              <PetCard
                key={pet.id}
                pet={pet}
                extra={
                  <div className="mt-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-straw"><div className={`h-full rounded-full ${score >= 75 ? "bg-sage" : score >= 50 ? "bg-honey" : "bg-carrot"}`} style={{ width: `${score}%` }} /></div>
                      <span className="text-sm font-extrabold">{score}%</span>
                    </div>
                    <ul className="mt-2 space-y-0.5 text-xs">
                      {why.slice(0, 3).map((w) => <li key={w.text} className="flex items-center gap-1.5">{w.ok ? <Check size={13} className="text-sage" /> : <X size={13} className="text-carrot" />} {w.text}</li>)}
                    </ul>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const q = quiz[step];
  return (
    <div className="container-x flex min-h-[70vh] max-w-3xl flex-col justify-center py-12">
      <div className="flex items-center justify-between text-sm font-bold text-pebble">
        <span>Question {step + 1} of {quiz.length}</span>
        {step > 0 && <button type="button" onClick={() => setStep((s) => s - 1)} className="flex items-center gap-1 hover:text-bark"><ChevronLeft size={16} /> Back</button>}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-straw"><div className="h-full rounded-full bg-carrot transition-all" style={{ width: `${(step / quiz.length) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
          <h1 className="mt-10 font-display text-5xl font-semibold leading-tight">{q.q}</h1>
          <div className="mt-8 grid gap-3">
            {q.options.map(([value, label]) => (
              <button key={String(value)} type="button" onClick={() => answer(q.id, value)} className={`rounded-[1.5rem] border-2 bg-white px-6 py-5 text-left text-lg font-bold shadow-card transition hover:-translate-y-0.5 hover:border-carrot ${answers[q.id] === value ? "border-carrot" : "border-transparent"}`}>
                {label}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
