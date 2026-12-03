"use client";

import { useEffect, useId, useState } from "react";
import { trackLead } from "@/lib/analytics";
import { getRecaptchaToken, loadRecaptcha } from "@/lib/recaptcha";
import { readTyped } from "./TypedSample";

/** Sign-up for the member offer. Posts to /api/contact like every other form on the site. */
export default function StartForm() {
  const uid = useId();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [slug, setSlug] = useState("");
  const [f, setF] = useState({ store: "", name: "", email: "", phone: "", when: "Any morning", note: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  // "Get This Site" on a sample comes back here with that store already filled in.
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("store") || "";
    if (s === "typed") { const t = readTyped(); if (t.name) setF((x) => ({ ...x, store: [t.name, t.city].filter(Boolean).join(", ") })); }
    else if (/^[a-z0-9-]{2,80}$/.test(s)) {
      fetch(`/api/wholehealth/stores?q=${encodeURIComponent(s.replace(/-/g, " "))}`).then((r) => r.json()).then((d) => {
        const h = (d.stores ?? []).find((x: { slug: string }) => x.slug === s);
        if (h) { setSlug(s); setF((x) => ({ ...x, store: x.store || `${h.name}, ${h.city}` })); }
      }).catch(() => {});
    }
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const _hp = (e.currentTarget.elements.namedItem("_hp") as HTMLInputElement | null)?.value || "";
    setStatus("sending");
    const name = f.name.trim().replace(/\s+/g, " ");
    const cut = name.indexOf(" ");
    try {
      const recaptchaToken = await getRecaptchaToken();
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: cut < 0 ? name : name.slice(0, cut), lastName: cut < 0 ? "" : name.slice(cut + 1),
          email: f.email, phone: f.phone, business: f.store, service: "Wholehealth Member Website", source: "wholehealth",
          message: `Wholehealth member website: $0 upfront, $75/month plus HST.\nBest time to call: ${f.when}${slug ? `\nSample they saw: canadianwebdesigns.ca/wholehealth/preview/${slug}` : ""}${f.note.trim() ? `\n\n${f.note.trim()}` : ""}`,
          recaptchaToken, _hp,
        }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data.success && data.counted !== false) trackLead("wholehealth");
      setStatus(data.success ? "done" : "error");
    } catch { setStatus("error"); }
  }

  if (status === "done") return (
    <div className="wm-form wm-done" role="status"><b>Got It. We&apos;ll Call You.</b><p>We&apos;ll call {f.phone} to pick your day. Have your logo handy if you have one.</p></div>
  );
  return (
    <form className="wm-form" onSubmit={submit} onFocus={() => { loadRecaptcha(); }}>
      <input type="text" name="_hp" autoComplete="off" tabIndex={-1} aria-hidden="true" className="wm-hp" />
      <label htmlFor={`${uid}s`}>Pharmacy</label><input id={`${uid}s`} required value={f.store} onChange={set("store")} autoComplete="organization" maxLength={120} />
      <label htmlFor={`${uid}n`}>Your name</label><input id={`${uid}n`} required value={f.name} onChange={set("name")} autoComplete="name" maxLength={80} />
      <div className="wm-pair">
        <div><label htmlFor={`${uid}p`}>Phone</label><input id={`${uid}p`} required type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" maxLength={30} /></div>
        <div><label htmlFor={`${uid}e`}>Email</label><input id={`${uid}e`} required type="email" value={f.email} onChange={set("email")} autoComplete="email" maxLength={120} /></div>
      </div>
      <label htmlFor={`${uid}w`}>Best time to call</label>
      <select id={`${uid}w`} value={f.when} onChange={set("when")}><option>Any morning</option><option>Afternoon</option><option>After closing</option><option>Weekend</option></select>
      <label htmlFor={`${uid}o`}>Anything we should know? (optional)</label><textarea id={`${uid}o`} rows={2} value={f.note} onChange={set("note")} maxLength={1000} />
      <button type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Pick My Day"}</button>
      {status === "error" && <p className="wm-err" role="alert">That didn&apos;t go through. Please call 647-689-6069.</p>}
      <p className="wm-small">No payment now. Prices in Canadian dollars, plus HST.</p>
    </form>
  );
}
