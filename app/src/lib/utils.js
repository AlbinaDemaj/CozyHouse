export const money = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n || 0);
export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIso = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d, n) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
export const fmtDate = (d, o = { weekday: "short", day: "numeric", month: "short" }) => new Intl.DateTimeFormat("en-GB", o).format(typeof d === "string" ? parseIso(d) : new Date(d));
export const fmtDateTime = (d) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (n = 6) => Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

const seeded = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
};

/* ---------- visits ---------- */

// Visiting hours by weekday (0 = Sunday); Monday closed.
const OPEN = { 0: ["10:00", "15:15"], 1: null, 2: ["12:00", "17:15"], 3: ["12:00", "17:15"], 4: ["12:00", "17:15"], 5: ["12:00", "17:15"], 6: ["10:00", "15:15"] };
const SLOT_CAPACITY = 2;

export function visitSlots(dateIso, visits = [], now = new Date()) {
  const day = parseIso(dateIso).getDay();
  const open = OPEN[day];
  if (!open) return [];
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const out = [];
  for (let m = toMin(open[0]); m <= toMin(open[1]); m += 45) {
    const time = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    const start = parseIso(dateIso);
    start.setHours(Math.floor(m / 60), m % 60);
    const taken = Math.floor(seeded(`${dateIso}${time}`) * 1.6) + visits.filter((v) => v.date === dateIso && v.time === time && v.status === "booked").length;
    out.push({ time, left: start - now < 2 * 3600000 ? 0 : Math.max(0, SLOT_CAPACITY - taken) });
  }
  return out;
}

export const nextVisitDays = (n = 14) => {
  const out = [];
  for (let i = 0; out.length < n && i < 30; i++) {
    const d = addDays(new Date(), i);
    if (OPEN[d.getDay()]) out.push(isoDate(d));
  }
  return out;
};

/* ---------- applications ---------- */

export const APP_FLOW = ["submitted", "review", "homecheck", "approved", "adopted"];
export const APP_LABEL = {
  submitted: ["Submitted", "neutral"],
  review: ["Under review", "gold"],
  homecheck: ["Home check", "gold"],
  approved: ["Approved", "green"],
  adopted: ["Adopted 🎉", "green"],
  declined: ["Not successful", "red"],
  withdrawn: ["Withdrawn", "neutral"],
};
export const APP_TEXT = {
  submitted: "We've received your application and will read it within two working days.",
  review: "A member of our team is reviewing your answers and may call you with a few questions.",
  homecheck: "We'll arrange a short home check, in person or by video call.",
  approved: "Approved! Come and sign the adoption agreement and take your new friend home.",
  adopted: "Welcome to the family. We'll check in after a week to see how everyone is settling in.",
  declined: "This time it wasn't the right match. We'd love to help you find another.",
  withdrawn: "You withdrew this application.",
};

/* ---------- validation ---------- */

export const validators = {
  required: (v) => (String(v ?? "").trim() ? "" : "This field is required."),
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your full name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => (/^\+?[\d\s().-]{8,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number."),
  card: (v) => {
    const d = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(d)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = d.length - 1; i >= 0; i--) {
      let n = Number(d[i]);
      if (dbl && (n *= 2) > 9) n -= 9;
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return "Use MM/YY.";
    return new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};

export const cardMask = (k, v) => {
  if (k === "card") return v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  if (k === "expiry") return v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
  if (k === "cvc") return v.replace(/\D/g, "").slice(0, 4);
  return v;
};
