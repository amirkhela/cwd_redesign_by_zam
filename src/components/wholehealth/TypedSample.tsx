"use client";

import { useEffect, useState } from "react";
import SampleSite from "./SampleSite";
import { phone, type Store } from "@/lib/wholehealth";

// For a store the finder does not list. The details live in this browser tab only and never in
// the address bar, so a link can never put somebody else's words on our site.
export const TYPED_KEY = "wh-typed-store";
export type Typed = { name: string; city: string; street: string; phone: string };
const BLANK: Typed = { name: "", city: "", street: "", phone: "" };

export function readTyped(): Typed {
  try { return { ...BLANK, ...JSON.parse(sessionStorage.getItem(TYPED_KEY) || "{}") }; } catch { return BLANK; }
}

export function saveTyped(t: Partial<Typed>) {
  try { sessionStorage.setItem(TYPED_KEY, JSON.stringify({ ...readTyped(), ...t })); } catch { /* private mode: the form on the next page asks again */ }
}

function typedStore(t: Typed): Store {
  return {
    slug: "your-pharmacy", name: t.name.trim(), brand: t.name.trim(), city: t.city.trim(), street: t.street.trim(), region: "", phone: phone(t.phone), fax: "",
    lat: null, lng: null, languages: [], hours: [],
    services: [],
  };
}

export default function TypedSample() {
  const [t, setT] = useState<Typed | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => { const r = readTyped(); setT(r); setDone(!!(r.name && r.city)); }, []);
  if (!t) return <div className="wh-typed" />;
  if (done) return <SampleSite store={typedStore(t)} startHref="/wholehealth?store=typed#start" />;
  const set = (k: keyof Typed) => (e: React.ChangeEvent<HTMLInputElement>) => setT({ ...t, [k]: e.target.value });
  return (
    <div className="wh-typed">
      <form onSubmit={(e) => { e.preventDefault(); saveTyped(t); setDone(true); window.scrollTo(0, 0); }}>
        <h1>Tell Us About Your Store</h1>
        <p>We&apos;ll draw your sample site from this. It stays in your browser unless you sign up.</p>
        <label>Pharmacy name<input required autoFocus value={t.name} onChange={set("name")} maxLength={48} autoComplete="organization" /></label>
        <label>Town or city<input required value={t.city} onChange={set("city")} maxLength={40} autoComplete="address-level2" /></label>
        <label>Street address (optional)<input value={t.street} onChange={set("street")} maxLength={80} autoComplete="street-address" /></label>
        <label>Phone (optional)<input value={t.phone} onChange={set("phone")} maxLength={20} inputMode="tel" autoComplete="tel" /></label>
        <button type="submit" className="wh-go">Show Me My Site</button>
        <a href="/wholehealth">Back</a>
      </form>
    </div>
  );
}
