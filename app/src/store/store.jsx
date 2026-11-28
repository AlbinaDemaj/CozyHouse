import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { pets as seedPets } from "../data/shelter";
import { code } from "../lib/utils";

/*
 * Everything the shelter site remembers, persisted to localStorage so the
 * public pages and the staff dashboard share it (also across tabs).
 */

const KEY = "cozyhouse:v1";

const initial = () => ({
  favourites: [],
  drafts: {}, // petId -> partial application form
  applications: [],
  visits: [],
  donations: [],
  pledges: [],
  volunteers: [],
  messages: [],
  petEdits: {}, // petId -> fields changed by staff (status, urgent, fee…)
  addedPets: [], // pets created by staff
  profile: {},
  quiz: null,
});

const load = () => {
  try {
    return { ...initial(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return initial();
  }
};

const now = () => Date.now();

function reducer(s, a) {
  switch (a.type) {
    case "hydrate":
      return a.state;
    case "fav/toggle":
      return { ...s, favourites: s.favourites.includes(a.id) ? s.favourites.filter((x) => x !== a.id) : [a.id, ...s.favourites] };
    case "quiz":
      return { ...s, quiz: a.answers };
    case "profile":
      return { ...s, profile: { ...s.profile, ...a.profile } };

    case "draft":
      return { ...s, drafts: { ...s.drafts, [a.petId]: a.form } };
    case "app/submit": {
      const drafts = { ...s.drafts };
      delete drafts[a.app.petId];
      return { ...s, drafts, applications: [a.app, ...s.applications] };
    }
    case "app/import":
      return { ...s, applications: [...s.applications, a.app] };
    case "app/status": {
      const app = s.applications.find((x) => x.id === a.id);
      const petEdits = { ...s.petEdits };
      // An approved application reserves the pet; adoption completes it; a
      // declined or withdrawn one releases a reservation it was holding.
      if (app) {
        const cur = petEdits[app.petId] || {};
        if (a.status === "approved") petEdits[app.petId] = { ...cur, status: "reserved", reservedBy: app.id };
        if (a.status === "adopted") petEdits[app.petId] = { ...cur, status: "adopted", adoptedAt: now() };
        if (["declined", "withdrawn"].includes(a.status) && cur.reservedBy === app.id) petEdits[app.petId] = { ...cur, status: "available", reservedBy: null };
      }
      return {
        ...s,
        petEdits,
        applications: s.applications.map((x) => (x.id === a.id ? { ...x, status: a.status, history: [...x.history, { status: a.status, at: now(), note: a.note || "" }] } : x)),
      };
    }
    case "app/note":
      return { ...s, applications: s.applications.map((x) => (x.id === a.id ? { ...x, staffNotes: a.text } : x)) };

    case "visit/book":
      return { ...s, visits: [a.visit, ...s.visits] };
    case "visit/status":
      return { ...s, visits: s.visits.map((v) => (v.id === a.id ? { ...v, status: a.status } : v)) };

    case "donate":
      return { ...s, donations: [a.donation, ...s.donations] };
    case "donation/cancel":
      return { ...s, donations: s.donations.map((d) => (d.id === a.id ? { ...d, cancelled: true } : d)) };
    case "pledge":
      return { ...s, pledges: [a.pledge, ...s.pledges] };
    case "volunteer":
      return { ...s, volunteers: [a.volunteer, ...s.volunteers] };
    case "volunteer/status":
      return { ...s, volunteers: s.volunteers.map((v) => (v.id === a.id ? { ...v, status: a.status } : v)) };

    case "message":
      return { ...s, messages: [a.message, ...s.messages] };
    case "message/read":
      return { ...s, messages: s.messages.map((m) => (m.id === a.id ? { ...m, read: true } : m)) };

    case "pet/edit":
      return { ...s, petEdits: { ...s.petEdits, [a.id]: { ...s.petEdits[a.id], ...a.patch } } };
    case "pet/add":
      return { ...s, addedPets: [a.pet, ...s.addedPets] };
    case "pet/update":
      return { ...s, addedPets: s.addedPets.map((p) => (p.id === a.pet.id ? a.pet : p)) };

    case "reset":
      return initial();
    default:
      return s;
  }
}

const Ctx = createContext(null);
const ToastCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skip = useRef(false);
  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      window.dispatchEvent(new CustomEvent("cozy:storage-full"));
    }
  }, [state]);
  useEffect(() => {
    const on = (e) => {
      if (e.key !== KEY) return;
      skip.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  // Live list of animals: seed data + staff-added pets, with staff edits applied.
  const pets = useMemo(
    () => [...state.addedPets, ...seedPets].map((p) => ({ ...p, ...(state.petEdits[p.id] || {}) })),
    [state.addedPets, state.petEdits]
  );
  const value = useMemo(() => ({ state, dispatch, pets }), [state, pets]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
export const newRef = (prefix = "") => `${prefix}${code(6)}`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  useEffect(() => {
    const full = () => push("Browser storage is full. Try a smaller photo.", "error");
    window.addEventListener("cozy:storage-full", full);
    return () => window.removeEventListener("cozy:storage-full", full);
  }, [push]);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[95] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`animate-fade-in rounded-full px-5 py-3 text-sm font-bold shadow-lift ${t.tone === "error" ? "bg-carrot text-white" : "bg-bark text-oat"}`}>{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
