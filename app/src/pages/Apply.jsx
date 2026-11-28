import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Send, Save, CheckCircle2 } from "lucide-react";
import { Button, Choice, Empty, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { validate, validators } from "../lib/utils";

const steps = [
  { id: "you", title: "About you" },
  { id: "home", title: "Your home" },
  { id: "life", title: "Household & routine" },
  { id: "exp", title: "Experience" },
  { id: "agree", title: "Check & send" },
];

const blank = {
  name: "", email: "", phone: "", city: "Prishtinë", age: "",
  homeType: "", ownership: "", landlordOk: false, garden: "", fenced: "",
  adults: 1, children: 0, childAges: "", otherPets: "", aloneHours: "", walker: "",
  experience: "", why: "", vet: "",
  agreeCare: false, agreeReturn: false, agreeHomeCheck: false,
};

const rules = {
  you: { name: validators.name, email: validators.email, phone: validators.phone, city: validators.required, age: (v) => (Number(v) >= 18 ? "" : "You must be 18 or older to adopt.") },
  home: {
    homeType: validators.required,
    ownership: validators.required,
    landlordOk: (v, f) => (f.ownership === "rent" && !v ? "We need your landlord's permission." : ""),
    garden: validators.required,
  },
  life: { aloneHours: validators.required, otherPets: validators.required },
  exp: { experience: validators.required, why: (v) => (String(v).trim().length >= 30 ? "" : "Tell us a little more (30+ characters).") },
  agree: {
    agreeCare: (v) => (v ? "" : "Please confirm."),
    agreeReturn: (v) => (v ? "" : "Please confirm."),
    agreeHomeCheck: (v) => (v ? "" : "Please confirm."),
  },
};

// Defined outside the page so React keeps them mounted between keystrokes.
function Radio({ name, value, onPick, options }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {options.map(([v, l]) => <Choice key={v} name={name} checked={value === v} onChange={() => onPick(v)}>{l}</Choice>)}
    </div>
  );
}

function Q({ label, error, children }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2 font-bold">{label}</legend>
      {children}
      {error && <p className="mt-1.5 text-sm text-carrot">{error}</p>}
    </fieldset>
  );
}

export default function Apply() {
  const { id } = useParams();
  const { state, dispatch, pets } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const pet = pets.find((p) => p.id === id);
  const p = state.profile;
  const [form, setForm] = useState(() => ({ ...blank, name: p.name || "", email: p.email || "", phone: p.phone || "", ...(state.drafts[id] || {}) }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);

  // Autosave the draft as the user types, and once more when leaving the page
  // so the last answer is never lost.
  const latest = useRef({ form, sent });
  latest.current = { form, sent };
  useEffect(() => {
    if (sent) return undefined;
    const t = setTimeout(() => dispatch({ type: "draft", petId: id, form }), 500);
    return () => clearTimeout(t);
  }, [form, id, sent, dispatch]);
  useEffect(
    () => () => {
      if (!latest.current.sent) dispatch({ type: "draft", petId: id, form: latest.current.form });
    },
    [id, dispatch]
  );

  if (!pet) return <div className="container-x py-16"><Empty title="Pet not found" action={<Button to="/pets">Meet everyone</Button>} /></div>;
  if (pet.status !== "available" && !sent) return <div className="container-x py-16"><Empty title={`${pet.name} is ${pet.status}`} text="Another family is already adopting them. There are lots of other friends waiting." action={<Button to="/pets">Meet everyone</Button>} /></div>;

  const set = (k) => (e) => {
    const v = e?.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((x) => ({ ...x, [k]: "" }));
  };
  const next = () => {
    const errs = validate(form, rules[steps[step].id]);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    if (step < steps.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const app = {
      id: newRef("A-"), petId: pet.id, petName: pet.name, petImage: pet.images[0], createdAt: Date.now(), status: "submitted",
      history: [{ status: "submitted", at: Date.now() }], answers: form, email: form.email.trim().toLowerCase(), staffNotes: "",
    };
    dispatch({ type: "app/submit", app });
    dispatch({ type: "profile", profile: { name: form.name, email: form.email, phone: form.phone } });
    setSent(app);
    toast("Application sent!");
  };

  if (sent) {
    return (
      <div className="container-x py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl rounded-[2rem] bg-white p-10 text-center shadow-card">
          <img src={pet.images[0]} alt="" className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-honey" />
          <CheckCircle2 className="mx-auto mt-4 text-sage" size={40} />
          <h1 className="mt-3 font-display text-4xl font-semibold">Application sent for {pet.name}!</h1>
          <p className="mt-2 text-pebble">We'll read it within two working days and email {sent.email}. You can follow every step in My Cozy House.</p>
          <p className="mt-5 font-display text-3xl tracking-widest">{sent.id}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/my">Track my application</Button>
            <Button to={`/pets/${pet.id}`} variant="outline">Back to {pet.name}</Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-[300px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-card">
          <img src={pet.images[0]} alt="" className="aspect-[4/3] w-full object-cover" />
          <div className="p-5">
            <p className="text-sm text-pebble">Adoption application</p>
            <p className="font-display text-3xl font-semibold">{pet.name}</p>
          </div>
        </div>
        <ol className="mt-5 space-y-1">
          {steps.map((s, n) => (
            <li key={s.id} className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 font-bold ${n === step ? "bg-bark text-oat" : n < step ? "text-sage" : "text-pebble"}`}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${n === step ? "bg-carrot" : n < step ? "bg-sage text-white" : "bg-straw"}`}>{n < step ? "✓" : n + 1}</span>
              {s.title}
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-center gap-2 text-sm text-pebble"><Save size={14} /> Saved automatically. Come back any time.</p>
      </aside>

      <div className="min-w-0 rounded-[2rem] bg-white p-6 shadow-card sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            <h1 className="font-display text-4xl font-semibold">{steps[step].title}</h1>

            {step === 0 && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
                <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
                <Field label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} />
                <Field label="Town or city" value={form.city} onChange={set("city")} error={errors.city} />
                <Field label="Your age" type="number" min="16" value={form.age} onChange={set("age")} error={errors.age} />
              </div>
            )}

            {step === 1 && (
              <>
                <Q label="What kind of home do you live in?" error={errors.homeType}><Radio name="homeType" value={form.homeType} onPick={set("homeType")} options={[["apartment", "Apartment"], ["house", "House"], ["farm", "Farm / rural"]]} /></Q>
                <Q label="Do you own or rent?" error={errors.ownership}><Radio name="ownership" value={form.ownership} onPick={set("ownership")} options={[["own", "Own"], ["rent", "Rent"], ["family", "Live with family"]]} /></Q>
                {form.ownership === "rent" && (
                  <label className="mt-3 flex items-center gap-3 rounded-2xl bg-hay p-4 font-bold">
                    <input type="checkbox" checked={form.landlordOk} onChange={set("landlordOk")} className="h-5 w-5 accent-[#EE7F3B]" /> My landlord allows pets
                  </label>
                )}
                {errors.landlordOk && <p className="mt-1.5 text-sm text-carrot">{errors.landlordOk}</p>}
                <Q label="Outdoor space" error={errors.garden}><Radio name="garden" value={form.garden} onPick={set("garden")} options={[["none", "None / balcony"], ["small", "Small yard"], ["large", "Large garden"]]} /></Q>
                {form.garden !== "none" && form.garden && <Q label="Is it fully fenced?"><Radio name="fenced" value={form.fenced} onPick={set("fenced")} options={[["yes", "Yes"], ["partly", "Partly"], ["no", "No"]]} /></Q>}
                {pet.garden === "required" && form.garden === "none" && <p className="mt-4 rounded-2xl bg-honey/30 p-4 text-sm">{pet.name} really needs a garden. You can still apply, but we may suggest a better match.</p>}
              </>
            )}

            {step === 2 && (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <Field label="Adults at home" type="number" min="1" value={form.adults} onChange={set("adults")} />
                  <Field label="Children" type="number" min="0" value={form.children} onChange={set("children")} />
                  {Number(form.children) > 0 && <Field label="Children's ages" value={form.childAges} onChange={set("childAges")} placeholder="4, 9" />}
                </div>
                <Q label="Other pets at home?" error={errors.otherPets}><Radio name="otherPets" value={form.otherPets} onPick={set("otherPets")} options={[["none", "None"], ["dog", "Dog(s)"], ["cat", "Cat(s)"]]} /></Q>
                <Q label={`How long would ${pet.name} be alone on a normal day?`} error={errors.aloneHours}><Radio name="aloneHours" value={form.aloneHours} onPick={set("aloneHours")} options={[["0-2", "0–2 hours"], ["3-5", "3–5 hours"], ["6+", "6+ hours"]]} /></Q>
                <Field label={`Who will ${pet.species === "dog" ? "walk and" : ""} care for ${pet.name} when you're away?`} className="mt-6" value={form.walker} onChange={set("walker")} placeholder="My partner works from home; my sister nearby…" />
              </>
            )}

            {step === 3 && (
              <>
                <Q label="Have you had pets before?" error={errors.experience}><Radio name="experience" value={form.experience} onPick={set("experience")} options={[["first", "This is my first"], ["some", "Yes, as an adult"], ["lots", "All my life"]]} /></Q>
                <Field as="textarea" className="mt-6" label={`Why ${pet.name}?`} value={form.why} onChange={set("why")} error={errors.why} hint="What drew you to them, and what would a normal day look like together?" maxLength={1200} />
                <Field className="mt-4" label="Your vet (optional)" value={form.vet} onChange={set("vet")} placeholder="Clinic name, town" />
              </>
            )}

            {step === 4 && (
              <>
                <dl className="mt-6 grid gap-3 rounded-2xl bg-hay p-5 text-sm sm:grid-cols-2">
                  {[["Name", form.name], ["Contact", `${form.email} · ${form.phone}`], ["Home", `${form.homeType}, ${form.ownership}, outdoor: ${form.garden}`], ["Household", `${form.adults} adults, ${form.children} children, other pets: ${form.otherPets}`], ["Alone", form.aloneHours], ["Experience", form.experience]].map(([k, v]) => (
                    <div key={k}><dt className="font-extrabold">{k}</dt><dd className="text-pebble">{v || "—"}</dd></div>
                  ))}
                </dl>
                <div className="mt-6 space-y-3">
                  {[["agreeCare", `I will provide ${pet.name} with food, vet care, exercise and love for their whole life.`], ["agreeReturn", "If I can no longer keep them, I'll return them to Cozy House rather than rehoming them myself."], ["agreeHomeCheck", "I agree to a short home check, in person or by video call."]].map(([k, l]) => (
                    <div key={k}>
                      <label className="flex items-start gap-3 font-semibold"><input type="checkbox" checked={form[k]} onChange={set(k)} className="mt-1 h-5 w-5 accent-[#EE7F3B]" aria-invalid={Boolean(errors[k])} /> {l}</label>
                      {errors[k] && <p className="ml-8 text-sm text-carrot">{errors[k]}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex justify-between gap-3 border-t border-straw pt-6">
          <Button variant="ghost" onClick={() => (step ? setStep(step - 1) : navigate(`/pets/${pet.id}`))}><ChevronLeft size={16} /> {step ? "Back" : "Cancel"}</Button>
          <Button size="lg" onClick={next}>{step < steps.length - 1 ? <>Continue <ChevronRight size={16} /></> : <><Send size={16} /> Send application</>}</Button>
        </div>
      </div>
    </div>
  );
}
