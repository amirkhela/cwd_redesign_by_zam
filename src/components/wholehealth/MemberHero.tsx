"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Storefront from "./Storefront";
import Icon from "./icons";
import { saveTyped } from "./TypedSample";
import { trackEvent } from "@/lib/analytics";

type Hit = { slug: string; name: string; city: string; region: string };

/** Type your store's name: the sign changes as you type, then your sample site is one tap away. */
export default function MemberHero() {
  const router = useRouter();
  const list = useId();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [asked, setAsked] = useState("");
  const [active, setActive] = useState(-1);
  const [going, setGoing] = useState("");
  const turn = useRef(0);
  const letters = q.replace(/[^a-z0-9]/gi, "").length;

  useEffect(() => {
    const mine = ++turn.current;
    setActive(-1);
    if (letters < 3) { setHits([]); setAsked(""); return; }
    const t = setTimeout(async () => {
      let found: Hit[] = [];
      try { found = (await (await fetch(`/api/wholehealth/stores?q=${encodeURIComponent(q)}`)).json()).stores ?? []; } catch { /* offline: "type it in" still works */ }
      if (mine === turn.current) { setHits(found); setAsked(q); }
    }, 180);
    return () => clearTimeout(t);
  }, [q, letters]);

  function go(h: Hit) {
    setGoing(h.slug); setQ(h.name);
    trackEvent("wholehealth_preview", { store: h.slug });
    router.push(`/wholehealth/preview/${h.slug}`);
  }
  function typeIt() {
    if (q.trim()) saveTyped({ name: q.trim().slice(0, 48) });
    trackEvent("wholehealth_preview", { store: "typed" });
    router.push("/wholehealth/preview/your-pharmacy");
  }
  function key(e: React.KeyboardEvent) {
    const n = hits.length + (asked ? 1 : 0);
    if (e.key === "ArrowDown" && n) { e.preventDefault(); setActive((a) => (a + 1) % n); }
    else if (e.key === "ArrowUp" && n) { e.preventDefault(); setActive((a) => (a <= 0 ? n - 1 : a - 1)); }
    else if (e.key === "Escape") { setHits([]); setAsked(""); }
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (active >= 0 && active < hits.length) return go(hits[active]);
    if (active === hits.length && asked) return typeIt();
    if (asked === q && hits.length) return go(hits[0]);
    if (asked === q && q.trim()) return typeIt();
  }
  const open = asked !== "" && letters >= 3 && !going;

  return (
    <section className="wm-hero">
      <div className="wm-stars" aria-hidden="true" />
      <div className="wm-wrap wm-hero-in">
        <div className="wm-copy">
          <p className="wm-eye">For Wholehealth Pharmacies</p>
          <h1>Type Your Pharmacy&apos;s Name. <span>See Your New Website.</span></h1>
        </div>
        <Storefront className="wm-shop" name={q.replace(/(^|[ -])[a-z]/g, (m) => m.toUpperCase())} accent="#0089b8" open={letters >= 3 ? true : null} night />
        <form className="wm-find" onSubmit={submit} role="search">
          <label htmlFor={`${list}i`}>Your pharmacy&apos;s name</label>
          <div className="wm-box">
            <Icon name="search" />
            <input id={`${list}i`} value={q} onChange={(e) => { setGoing(""); setQ(e.target.value); }} onKeyDown={key} placeholder="Start typing" maxLength={48}
              autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" role="combobox" aria-expanded={open} aria-controls={list}
              aria-activedescendant={active >= 0 ? `${list}-${active}` : undefined} />
            <button type="submit" disabled={letters < 3 || !!going}>{going ? "Opening" : "Show Me"}</button>
          </div>
          <ul id={list} role="listbox" aria-label="Matching pharmacies" className={open ? "show" : ""}>
            {open && hits.map((h, i) => (
              <li key={h.slug} id={`${list}-${i}`} role="option" aria-selected={active === i} className={active === i ? "on" : ""} onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)}>
                <b>{h.name}</b><span>{h.city}, {h.region}</span>
              </li>
            ))}
            {open && <li id={`${list}-${hits.length}`} role="option" aria-selected={active === hits.length} className={`other ${active === hits.length ? "on" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={typeIt}>{hits.length ? "Not listed? Type it in" : "We didn't find that one. Type it in"}</li>}
          </ul>
          <p className="wm-note">Free to look. Nothing to sign up for.</p>
        </form>
      </div>
    </section>
  );
}
