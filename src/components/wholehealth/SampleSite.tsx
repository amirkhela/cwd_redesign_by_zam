"use client";

import { useEffect, useRef, useState } from "react";
import Storefront from "./Storefront";
import Icon from "./icons";
import { readLogo, saveLogo, shrink } from "./tried";
import { SERVICES, DAYS, clockText, openNow, type Store } from "@/lib/wholehealth";

/**
 * One pharmacy's sample website. Rules that must hold:
 *  - Everything about the store is what the public store finder lists, or what the visitor typed.
 *  - The refill / transfer forms are a DEMO: nothing typed here leaves the browser.
 *  - A look is counted as "somebody saw this store's sample today". Nothing about the visitor is sent.
 *  - Our own look is never the store's: opened from Amir's contact card (?from=contacts) it is sent as ours.
 *  - The bar at the bottom always says it is a sample and not the pharmacy's real site.
 */
export const ACCENTS: { key: string; label: string; hex: string; tint: string }[] = [
  { key: "teal", label: "Teal", hex: "#0b7a75", tint: "#e8f5f3" },
  { key: "blue", label: "Blue", hex: "#1f5fbf", tint: "#e9f0fb" },
  { key: "green", label: "Green", hex: "#2c7a3f", tint: "#eaf5ec" },
  { key: "plum", label: "Plum", hex: "#7a3e9d", tint: "#f4ecf8" },
  { key: "berry", label: "Berry", hex: "#b0304f", tint: "#fbecf0" },
  { key: "navy", label: "Navy", hex: "#21406b", tint: "#e9eef5" },
];

// 70 of the finder's stores list no services. Those samples show a plain example set and say so.
const EXAMPLE = ["Free Local Delivery", "Minor Ailment Assessment/Prescribing", "Compliance & Blister Packaging", "Flu Vaccinations", "Medication Review & Management", "Blood Pressure Monitoring"];

function firstAccent(slug: string) {
  let n = 0;
  for (const c of slug) n = (n * 31 + c.charCodeAt(0)) % 9973;
  return ACCENTS[n % ACCENTS.length];
}

function initials(name: string) {
  const w = name.replace(/[^\p{L}\p{N} ]/gu, "").split(" ").filter((x) => x && !/^(the|and|of|pharmacy|drugs?|drugstore|wholehealth|whole|health)$/i.test(x));
  return ((w[0]?.[0] ?? "R") + (w[1]?.[0] ?? (w[0] ? "" : "x"))).toUpperCase();
}

function headline(s: Store) {
  return s.city ? `Your Neighbourhood Pharmacy In ${s.city}` : "Your Neighbourhood Pharmacy";
}

export default function SampleSite({ store, startHref }: { store: Store; startHref: string }) {
  const [accent, setAccent] = useState(() => firstAccent(store.slug));
  const [logo, setLogo] = useState("");
  const [bad, setBad] = useState(false);
  const [now, setNow] = useState<ReturnType<typeof openNow>>(null);
  const [night, setNight] = useState(false);
  const [tab, setTab] = useState<"refill" | "transfer">("refill");
  const [f, setF] = useState({ name: "", phone: "", rx: "", from: "", how: "Pick up" });
  const [sent, setSent] = useState(false);
  const [look, setLook] = useState(false); // phone only: the colours fold away so the shop stays in view
  const file = useRef<HTMLInputElement>(null);

  // After mount only: the server does not know the visitor's moment, and a wrong first paint flips.
  useEffect(() => {
    const look = () => {
      const n = openNow(store);
      setNow(n);
      setNight(n ? n.night : new Date().getHours() >= 19 || new Date().getHours() < 7);
    };
    look();
    const c = ACCENTS.find((a) => a.key === new URLSearchParams(window.location.search).get("colour"));
    if (c) setAccent(c);
    setLogo(readLogo(store.slug));
    const t = setInterval(look, 60000);
    return () => clearInterval(t);
  }, [store]);

  // Four seconds in view is a look. One a day per store in this browser. Never our own (suggestion
  // 1796394901026): the link on each store's contact card in Amir's phone ends in ?from=contacts. That visit
  // sends `ours` instead of a look, and the app marks this browser ours, so a sample opened on it later is not
  // counted either. The tag leaves the address bar at once, so a link shared from this page is the plain one.
  // `ours` outlives the tag, so this page never sends a look after it (React may run this twice).
  const ours = useRef(false);
  useEffect(() => {
    const send = (more: object) => fetch("/wholehealth/api/seen", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: store.slug, ...more }) }).catch(() => {});
    const url = new URL(window.location.href);
    if (url.searchParams.get("from") === "contacts") {
      url.searchParams.delete("from");
      window.history.replaceState(window.history.state, "", url);
      ours.current = true;
      send({ ours: true });
    }
    if (ours.current) return;
    const key = `wh-seen-${store.slug}`, day = new Date().toDateString();
    let seconds = 0;
    try { if (navigator.webdriver || localStorage.getItem(key) === day) return; } catch { /* private mode */ }
    const t = setInterval(() => {
      if (document.hidden || ++seconds < 4) return;
      clearInterval(t);
      try { localStorage.setItem(key, day); } catch { /* private mode */ }
      send({});
    }, 1000);
    return () => clearInterval(t);
  }, [store.slug]);

  function pick(a: (typeof ACCENTS)[number]) {
    setAccent(a);
    const url = new URL(window.location.href);
    url.searchParams.set("colour", a.key);
    window.history.replaceState(window.history.state, "", url);
  }

  async function tryLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const img = e.target.files?.[0];
    if (!img) return;
    const url = await shrink(img);
    setBad(!url);
    if (url) { setLogo(url); saveLogo(store.slug, url); }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setSent(false); setF((x) => ({ ...x, [k]: e.target.value })); };
  const address = [store.street, store.city, store.region].filter(Boolean).join(", ");
  const maps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${store.name}, ${address}`)}`;
  const tel = store.phone ? `tel:+1${store.phone.replace(/\D/g, "")}` : "";
  const langs = store.languages.length > 1 ? store.languages : [];
  const services = store.services.length ? store.services : EXAMPLE;
  const delivery = services.includes("Free Local Delivery");

  return (
    <div className="wh-site" style={{ "--a": accent.hex, "--tint": accent.tint } as React.CSSProperties}>
      <header className="wh-top">
        <div className="wh-wrap wh-top-in">
          <a href="#top" className="wh-brand">
            {logo
              // eslint-disable-next-line @next/next/no-img-element -- a picture from the visitor's own device; we get it only if they sign up
              ? <img src={logo} alt={`${store.brand} logo`} className="wh-logo" />
              : <><span className="wh-mono" aria-hidden="true">{initials(store.brand)}</span><span className="wh-name">{store.brand}</span></>}
          </a>
          <nav aria-label="Sample site menu">
            <a href="#services">Services</a>
            <a href="#refill">Refills</a>
            <a href="#visit">Hours &amp; Map</a>
          </nav>
          {tel && <a className="wh-btn wh-btn-sm" href={tel}><Icon name="phone" size={18} /><span>{store.phone}</span></a>}
        </div>
      </header>

      <section id="top" className={`wh-hero ${night ? "is-night" : ""}`}>
        <div className="wh-stars" aria-hidden="true" />
        <div className="wh-sun" aria-hidden="true" />
        <div className="wh-wrap wh-hero-in">
          <div className="wh-hero-copy">
            <p className={`wh-chip ${now?.open ? "open" : ""}`}><i aria-hidden="true" />{now ? now.text : store.city ? `${store.city}${store.region ? `, ${store.region}` : ""}` : "Welcome"}</p>
            <h1>{headline(store)}</h1>
            <p className="wh-lede">Real people who know your name. Refill online in a minute, or come in and talk to a pharmacist.</p>
            <div className="wh-cta">
              <a className="wh-btn" href="#refill" onClick={() => setTab("refill")}><Icon name="pill" size={20} />Refill A Prescription</a>
              <a className="wh-btn wh-btn-2" href="#refill" onClick={() => setTab("transfer")}><Icon name="swap" size={20} />Transfer To Us</a>
            </div>
          </div>
          <Storefront name={store.brand} accent={accent.hex} open={now ? now.open : null} night={night} />
        </div>
      </section>

      <section id="services" className="wh-sec">
        <div className="wh-wrap">
          <h2>What We Can Help With</h2>
          {!store.services.length && <p className="wh-eg">An example list. Yours shows what your store offers.</p>}
          <div className="wh-grid">
            {services.slice(0, 9).map((s) => (
              <div key={s} className="wh-card"><span><Icon name={SERVICES[s].icon} /></span><div><h3>{SERVICES[s].title}</h3><p>{SERVICES[s].line}</p></div></div>
            ))}
          </div>
          {langs.length > 0 && <p className="wh-langs"><b>We speak</b>{langs.map((l) => <span key={l}>{l}</span>)}</p>}
        </div>
      </section>

      <section id="refill" className="wh-sec wh-tint">
        <div className="wh-wrap wh-two">
          <div>
            <h2>{tab === "refill" ? "Refill In Under A Minute" : "Move Your Prescriptions To Us"}</h2>
            <p className="wh-sub">{tab === "refill" ? "Send your prescription number. We'll get it ready." : "Tell us where they are now. We take care of the rest."}</p>
            <div className="wh-tabs" role="group" aria-label="Choose a form">
              <button type="button" aria-pressed={tab === "refill"} onClick={() => { setTab("refill"); setSent(false); }}>Refill</button>
              <button type="button" aria-pressed={tab === "transfer"} onClick={() => { setTab("transfer"); setSent(false); }}>Transfer</button>
            </div>
            <form className="wh-form" autoComplete="off" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <label>Your name<input value={f.name} onChange={set("name")} placeholder="Jane Sample" maxLength={40} /></label>
              <label>Phone<input value={f.phone} onChange={set("phone")} placeholder="(416) 555-0123" inputMode="tel" maxLength={20} /></label>
              {tab === "refill"
                ? <label>Prescription number<input value={f.rx} onChange={set("rx")} placeholder="1234567" inputMode="numeric" maxLength={20} /></label>
                : <label>Current pharmacy<input value={f.from} onChange={set("from")} placeholder="The one you use now" maxLength={50} /></label>}
              <label>How would you like it?
                <select value={f.how} onChange={set("how")}><option>Pick up</option>{delivery && <option>Delivery</option>}</select>
              </label>
              <button className="wh-btn" type="submit">{tab === "refill" ? "Send My Refill" : "Start My Transfer"}</button>
              <p className="wh-demo" aria-live="polite">{sent ? "This is a sample, so nothing was sent. On your real site it goes straight to your store." : "Try it. This is a sample form and sends nothing."}</p>
            </form>
          </div>
          <div className="wh-inbox">
            <p className="wh-inbox-t">What Your Team Gets</p>
            <div className={`wh-mail ${sent ? "in" : ""}`}>
              <div className="wh-mail-h"><span className="wh-mono" aria-hidden="true">{initials(store.brand)}</span><div><b>{tab === "refill" ? "New refill request" : "New transfer request"}</b><small>{store.brand} website</small></div><em>{sent ? "Received" : "Now"}</em></div>
              <dl>
                <div><dt>Patient</dt><dd>{f.name || "Jane Sample"}</dd></div>
                <div><dt>Phone</dt><dd>{f.phone || "(416) 555-0123"}</dd></div>
                {tab === "refill" ? <div><dt>Rx number</dt><dd>{f.rx || "1234567"}</dd></div> : <div><dt>From</dt><dd>{f.from || "Their current pharmacy"}</dd></div>}
                <div><dt>Wants</dt><dd>{f.how}</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section id="visit" className="wh-sec">
        <div className="wh-wrap wh-two">
          <div>
            <h2>Visit Us</h2>
            <ul className="wh-facts">
              {address && <li><Icon name="pin" /><div>{store.street && <>{store.street}<br /></>}{[store.city, store.region].filter(Boolean).join(", ")}<br /><a href={maps} target="_blank" rel="noopener nofollow">Get directions</a></div></li>}
              {store.phone && <li><Icon name="phone" /><div><a href={tel}>{store.phone}</a>{store.fax && <><br />Fax {store.fax}</>}</div></li>}
            </ul>
            {store.hours.length > 0 && (
              <table className="wh-hours"><caption>Hours</caption><tbody>
                {DAYS.map((d, i) => {
                  const h = store.hours[i];
                  return <tr key={d} className={now?.today === i ? "today" : ""}><th scope="row">{d}</th><td>{!h ? "Call us" : "open" in h ? `${clockText(h.open)} to ${clockText(h.close)}` : "note" in h ? h.note : "Closed"}</td></tr>;
                })}
              </tbody></table>
            )}
          </div>
          {store.street && <iframe className="wh-map" loading="lazy" title={`Map to ${store.brand}`} referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`} />}
        </div>
      </section>

      <footer className="wh-foot"><div className="wh-wrap">
        <b>{store.brand}</b>
        <p>Sample made by Canadian Web Designs. It is not this pharmacy&apos;s real website and takes no requests. {store.slug === "your-pharmacy" ? "The details are the ones you typed. They stay in this browser unless you sign up." : "Store details come from Wholehealth Pharmacy Partners' public store finder."}</p>
      </div></footer>

      <aside className={`wh-bar ${look ? "look" : ""}`} aria-label="About this sample">
        <div className="wh-bar-t"><b>Sample Website</b><span><em className="wh-by">By Canadian Web Designs. </em>Not the pharmacy&apos;s real site.</span></div>
        <button type="button" className="wh-more" aria-label="Try colours and your logo" aria-expanded={look} aria-controls="wh-look" onClick={() => setLook(!look)}><i style={{ background: accent.hex }} aria-hidden="true" /></button>
        <div className="wh-bar-try" id="wh-look">
          <div className="wh-sw" role="group" aria-label="Try a colour">
            {ACCENTS.map((a) => <button key={a.key} type="button" aria-label={a.label} title={a.label} aria-pressed={a.key === accent.key} style={{ background: a.hex }} onClick={() => pick(a)} />)}
          </div>
          <button type="button" className="wh-try" onClick={() => file.current?.click()}>{bad ? "Use A PNG Or JPG" : "Try Your Logo"}</button>
          <input ref={file} type="file" accept="image/*" hidden onChange={tryLogo} />
        </div>
        <a className="wh-get" href={startHref.replace("#", `&colour=${accent.key}#`)}>Get This Site<small>$0 upfront, $75/month</small></a>
      </aside>
    </div>
  );
}
