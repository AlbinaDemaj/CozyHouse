import { useState } from "react";
import { ChevronDown, Send, CheckCircle2, MapPin, Phone, Mail, Clock, AlertTriangle } from "lucide-react";
import { Button, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { faqs, shelter } from "../data/shelter";
import { validate, validators } from "../lib/utils";

const topics = ["Adoption question", "Report an animal in need", "Surrender a pet", "Donations", "Volunteering", "Something else"];

export default function Contact() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(0);
  const [form, setForm] = useState({ name: state.profile.name || "", email: state.profile.email || "", topic: topics[0], message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: validators.name, email: validators.email, message: (v) => (v.trim().length >= 10 ? "" : "Tell us a little more (10+ characters).") });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: "message", message: { id: newRef("M-"), ...form, at: Date.now(), read: false } });
    setSent(true);
    toast("Message sent");
  };
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-6xl font-semibold">Contact & visit</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <div className="flex gap-3 rounded-[1.5rem] bg-carrot/10 p-5"><AlertTriangle className="shrink-0 text-carrot" /><p><b>Found an injured animal?</b> Call us any time on <a className="font-bold underline" href={shelter.phoneHref}>{shelter.phone}</a>.</p></div>
          <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
            <p className="flex gap-3"><MapPin className="shrink-0 text-carrot" /> {shelter.address}</p>
            <p className="mt-3 flex gap-3"><Phone className="shrink-0 text-carrot" /> <a href={shelter.phoneHref}>{shelter.phone}</a></p>
            <p className="mt-3 flex gap-3"><Mail className="shrink-0 text-carrot" /> <a href={`mailto:${shelter.email}`}>{shelter.email}</a></p>
            <div className="mt-4 flex gap-3"><Clock className="shrink-0 text-carrot" /><ul>{shelter.hours.map(([d, h]) => <li key={d}><b>{d}</b> {h}</li>)}</ul></div>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] shadow-card"><iframe title="Map to Cozy House" src={shelter.mapEmbed} className="h-72 w-full border-0" loading="lazy" /></div>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 size={52} className="mx-auto text-sage" />
              <p className="mt-4 font-display text-4xl font-semibold">Thanks, {form.name.split(" ")[0]}!</p>
              <p className="mt-2 text-pebble">We'll reply to {form.email} within a day.</p>
              <Button variant="outline" className="mt-6" onClick={() => { setSent(false); setForm({ ...form, message: "" }); }}>Send another</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              <h2 className="font-display text-3xl font-semibold sm:col-span-2">Write to us</h2>
              <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
              <Field as="select" label="Topic" className="sm:col-span-2" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>{topics.map((t) => <option key={t}>{t}</option>)}</Field>
              <Field as="textarea" label="Message" className="sm:col-span-2" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} maxLength={1000} />
              <div className="sm:col-span-2"><Button type="submit"><Send size={16} /> Send message</Button></div>
            </form>
          )}
        </div>
      </div>
      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.5fr]">
        <h2 className="font-display text-5xl font-semibold">Questions</h2>
        <div className="divide-y divide-straw border-y border-straw">
          {faqs.map((f, n) => (
            <div key={f.q}>
              <button type="button" aria-expanded={open === n} onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-bold">{f.q}<ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180" : ""}`} /></button>
              {open === n && <p className="pb-5 text-pebble">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
