// Sample-website data for /wholehealth.
//
// A pharmacist types their store's name and sees their own sample site. The details (address,
// hours, services) come from Wholehealth Pharmacy Partners' public store finder, read live and
// cached for a day, so nothing is typed in by hand and no copy of their store list lives here.
// If the finder is down, search simply finds nothing and the page offers "type it in" instead.

export type Day = { open: number; close: number } | { closed: true } | { note: string } | null; // minutes
export type Store = {
  slug: string;
  name: string;
  brand: string; // the name on the sign: no "- Kitchener" or "(Chatham)" branch label
  street: string;
  city: string;
  region: string; // two letters
  phone: string;
  fax: string;
  lat: number | null;
  lng: number | null;
  services: string[]; // keys of SERVICES
  languages: string[];
  hours: Day[]; // Monday first, 7 entries; [] when the finder lists none
};

const FINDER = "https://wholehealthpharmacy.ca/wp-admin/admin-ajax.php?action=get_all_stores";
const MIN_STORES = 100; // a shorter answer is a broken read, never "they have 3 stores now"

/** The finder's service names we show, in the order we show them. Anything else is left out. */
export const SERVICES: Record<string, { title: string; line: string; icon: string }> = {
  "Free Local Delivery": { title: "Free Local Delivery", line: "Your prescriptions, brought to your door.", icon: "van" },
  "Minor Ailment Assessment/Prescribing": { title: "Minor Ailments", line: "Ask a pharmacist first. Many common conditions start here.", icon: "chat" },
  "Compounding": { title: "Compounding", line: "Medication prepared to your prescriber's order.", icon: "flask" },
  "Compliance & Blister Packaging": { title: "Blister Packs", line: "Your pills sorted by day and time.", icon: "grid" },
  "Flu Vaccinations": { title: "Flu Shots", line: "Call ahead or send a request and we'll confirm a time.", icon: "shield" },
  "COVID-19 Vaccinations": { title: "COVID-19 Vaccines", line: "Ask us what is in stock today.", icon: "shield" },
  "Medication Review & Management": { title: "Medication Reviews", line: "Sit down with a pharmacist and go over everything you take.", icon: "list" },
  "Travel Health": { title: "Travel Health", line: "Talk to us before your trip.", icon: "globe" },
  "Home Health Care": { title: "Home Health Care", line: "Products and supplies for care at home.", icon: "home" },
  "Diabetes Clinic & Consultations": { title: "Diabetes Consultations", line: "One-on-one time with our team.", icon: "chat" },
  "Blood Pressure Monitoring": { title: "Blood Pressure Checks", line: "Stop in and we'll check it with you.", icon: "heart" },
  "Walk-in Clinic": { title: "Walk-In Clinic", line: "Call us for today's clinic hours.", icon: "plus" },
  "Pharmacist-Led Primary Care Clinic": { title: "Pharmacist Clinic", line: "Book time with a pharmacist.", icon: "plus" },
  "Nurse Practitioner-Led Clinic": { title: "Nurse Practitioner Clinic", line: "Call us for clinic hours.", icon: "plus" },
  "Smoking Cessation": { title: "Help To Quit Smoking", line: "Make a plan with a pharmacist.", icon: "leaf" },
  "Virtual Care": { title: "Virtual Care", line: "Talk to us from home.", icon: "screen" },
  "HPV Vaccination": { title: "HPV Vaccines", line: "Ask us about booking.", icon: "shield" },
  "Vitamin B12 Injections": { title: "Vitamin B12 Injections", line: "Ask us about booking.", icon: "shield" },
  "Fertility Specialization": { title: "Fertility Pharmacy", line: "A team that works with fertility clinics every day.", icon: "heart" },
  "Naloxone": { title: "Naloxone Kits", line: "Ask at the counter.", icon: "plus" },
};

const LANGUAGES = new Set([
  "English", "French", "Hindi", "Gujarati", "Punjabi", "Arabic", "Tagalog", "Italian", "Urdu", "Mandarin",
  "Portuguese", "Persian", "Vietnamese", "Cantonese", "Ukrainian", "Serbian", "Tamil", "Greek", "Bengali",
  "Polish", "Russian", "Maltese", "Marathi", "Kurdish", "Romanian", "Filipino", "Macedonian", "Korean", "Afrikaans",
]);

const REGIONS: Record<string, string> = {
  ontario: "ON", "british columbia": "BC", alberta: "AB", saskatchewan: "SK", manitoba: "MB",
  newfoundland: "NL", "newfoundland and labrador": "NL", "new brunswick": "NB", "nova scotia": "NS",
  "prince edward island": "PE", quebec: "QC", "québec": "QC",
};

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", rsquo: "'", lsquo: "'", ndash: "-", mdash: "-" };

/** Plain text: entities decoded, odd spaces and curly quotes flattened. */
export function clean(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u00a0\u202f\u2009\s]+/g, " ")
    .trim();
}

/** "(905) 555-0123" from any of the shapes the finder uses, or "" when it is not ten digits. */
export function phone(raw: unknown): string {
  const d = clean(raw).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : "";
}

/** "9:00 AM", "9AM", "12:30PM" -> minutes after midnight, or null. */
export function clock(raw: unknown): number | null {
  const m = clean(raw).match(/^(\d{1,2})(?::(\d{2}))?\s*([AP])\.?M\.?$/i);
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2] ?? 0);
  if (h < 1 || h > 12 || min > 59) return null;
  return (h % 12) * 60 + min + (m[3].toUpperCase() === "P" ? 720 : 0);
}

function values(x: unknown): unknown[] {
  return x && typeof x === "object" ? Object.values(x as Record<string, unknown>) : [];
}

function day(a: unknown, b: unknown): Day {
  const open = clock(a), close = clock(b);
  if (open !== null && close !== null && close > open) return { open, close };
  const note = clean(a).replace(/\*/g, "").trim();
  if (/^closed$/i.test(note)) return { closed: true };
  if (/appointment/i.test(note)) return { note: "By appointment" };
  return null;
}

/** One finder row -> a Store, or null when it has no name, city or usable address slug. */
export function toStore(v: Record<string, unknown>): Store | null {
  const slug = String(v.gu ?? "").replace(/\/+$/, "").split("/").pop() ?? "";
  const name = clean(v.na);
  const city = clean(v.ct);
  if (!/^[a-z0-9-]{2,80}$/.test(slug) || !name || !city) return null;
  const brand = name.replace(/ - [^-]+$| \([^)]*\)$/, "").trim() || name;
  const listed = values(v.fi).map(clean);
  const op = (v.op && typeof v.op === "object" ? v.op : {}) as Record<string, unknown>;
  const hours = Array.from({ length: 7 }, (_, i) => day(op[String(i * 2)], op[String(i * 2 + 1)]));
  const rg = clean(v.rg);
  const num = (x: unknown) => { const n = parseFloat(String(x)); return Number.isFinite(n) && n !== 0 ? n : null; };
  return {
    slug, name, brand, city,
    street: clean(v.st).replace(/[,\s]+$/, ""),
    region: REGIONS[rg.toLowerCase()] ?? (rg.length === 2 ? rg.toUpperCase() : ""),
    phone: phone(v.te),
    fax: phone(v.fa),
    lat: num(v.lat), lng: num(v.lng),
    services: Object.keys(SERVICES).filter((s) => listed.includes(s)),
    languages: listed.filter((l) => LANGUAGES.has(l)),
    hours: hours.some((d) => d && "open" in d) ? hours : [],
  };
}

export function parseFinder(json: unknown): Store[] {
  return values(json).map((v) => toStore(v as Record<string, unknown>)).filter((s): s is Store => !!s);
}

/** Every store in the public finder, cached for a day. Throws when the read is not usable. */
export async function getStores(): Promise<Store[]> {
  const res = await fetch(FINDER, {
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(8000),
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`store finder answered ${res.status}`);
  const stores = parseFinder(await res.json());
  if (stores.length < MIN_STORES) throw new Error(`store finder returned only ${stores.length} stores`);
  return stores;
}

const fold = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
// "Wholehealth", "Whole Health" and "Pharmacy" are in half the names, so they never decide a match.
const COMMON = /\b(whole ?health|pharmacy|pharmacies|drug ?store|drugs|the|and|rx)\b/g;

/** Up to `max` stores for what was typed: name first, then town. Fewer than 3 letters finds nothing. */
export function searchStores(stores: Store[], query: string, max = 6): Store[] {
  const q = fold(query).slice(0, 80);
  if (q.replace(/ /g, "").length < 3) return [];
  const core = q.replace(COMMON, " ").replace(/ +/g, " ").trim();
  const words = (core || q).split(" ");
  const scored: { s: Store; n: number }[] = [];
  for (const s of stores) {
    const name = fold(s.name), city = fold(s.city), all = `${name} ${city}`;
    const tight = name.replace(/ /g, "");
    let n = 0;
    if (name === q) n = 100;
    else if (name.startsWith(q)) n = 80;
    else if (tight.startsWith(q.replace(/ /g, ""))) n = 70;
    else if (words.every((w) => all.split(" ").some((t) => t.startsWith(w)))) n = words.some((w) => name.includes(w)) ? 60 : 40;
    else if (core.length >= 4 && tight.includes(core.replace(/ /g, ""))) n = 30;
    if (n) scored.push({ s, n });
  }
  return scored.sort((a, b) => b.n - a.n || a.s.name.localeCompare(b.s.name)).slice(0, max).map((x) => x.s);
}

/** IANA time zone, so "Open now" is the store's clock and not the visitor's. */
export function zone(s: Pick<Store, "region" | "lng">): string {
  if (s.region === "ON") return s.lng !== null && s.lng < -90 ? "America/Winnipeg" : "America/Toronto";
  return ({ BC: "America/Vancouver", AB: "America/Edmonton", SK: "America/Regina", MB: "America/Winnipeg",
    NL: "America/St_Johns", NB: "America/Moncton", NS: "America/Halifax", PE: "America/Halifax",
    QC: "America/Toronto" } as Record<string, string>)[s.region] ?? "America/Toronto";
}

export function clockText(min: number): string {
  const h = Math.floor(min / 60), m = min % 60;
  return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`;
}

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** {open, text} for right now on the store's own clock, or null when the finder lists no hours. */
export function openNow(s: Pick<Store, "region" | "lng" | "hours">, now = new Date()): { open: boolean; text: string; today: number; night: boolean } | null {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone(s), weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const today = DAYS.indexOf(get("weekday"));
  const mins = Number(get("hour")) * 60 + Number(get("minute"));
  const night = mins < 7 * 60 || mins >= 19 * 60;
  if (!s.hours.length || today < 0) return null;
  const d = s.hours[today];
  if (d && "open" in d) {
    if (mins >= d.open && mins < d.close) return { open: true, text: `Open now, until ${clockText(d.close)}`, today, night };
    if (mins < d.open) return { open: false, text: `Opens today at ${clockText(d.open)}`, today, night };
  }
  for (let i = 1; i <= 7; i++) {
    const n = s.hours[(today + i) % 7];
    if (n && "open" in n) return { open: false, text: `Closed now, opens ${i === 1 ? "tomorrow" : DAYS[(today + i) % 7]} at ${clockText(n.open)}`, today, night };
  }
  return { open: false, text: "Closed now", today, night };
}
