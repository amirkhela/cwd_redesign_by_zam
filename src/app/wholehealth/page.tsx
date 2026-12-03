import type { Metadata } from "next";
import Image from "next/image";
import MemberHero from "@/components/wholehealth/MemberHero";
import StartForm from "@/components/wholehealth/StartForm";
import Icon from "@/components/wholehealth/icons";
import { getConfig, reviewCountPlus } from "@/lib/client-config";

const config = getConfig();
const title = "Pharmacy Websites For Wholehealth Members | Canadian Web Designs";
const description = "Type your pharmacy's name and see your new website. $0 upfront, $75 a month all-in plus HST, live the same day.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/wholehealth" },
  openGraph: { title, description, url: "/wholehealth" },
  twitter: { title, description },
};

const INCLUDED = [
  ["screen", "Custom design, on every phone and computer"],
  ["pill", "Refill and transfer request forms"],
  ["clock", "Your hours, services, map and click-to-call"],
  ["globe", "Your domain and hosting"],
  ["chat", "Updates when things change. Just ask"],
];

const DAY = [
  ["Morning", "We Call You", "Your name, logo, services and hours. One short call."],
  ["Daytime", "We Build It", "You run your pharmacy. We do the work."],
  ["Evening", "You Go Live", "We look at it together. You say yes, and it's on."],
];

const FAQ = [
  ["Will it look like the sample?", "The sample is a starting point. Your site is designed for your store, with your logo and your colours."],
  ["I already have a website.", "Bring your domain with you. Tell us on the call what you want to keep."],
  ["What costs extra?", "SEO and social media help are optional add-ons. Design, hosting, your domain and updates are in the $75."],
];

export default function WholehealthPage() {
  return (
    <div className="wm">
      <header className="wm-top"><div className="wm-wrap">
        <a href="https://canadianwebdesigns.ca" aria-label="Canadian Web Designs home"><Image src="/logos/cwd-white.png" alt="Canadian Web Designs" width={190} height={44} priority style={{ height: 40, width: "auto" }} /></a>
        <a href="tel:+16476896069" className="wm-tel"><Icon name="phone" size={18} />647-689-6069</a>
      </div></header>

      <MemberHero />

      <section className="wm-offer"><div className="wm-wrap">
        <h2>The Member Offer</h2>
        <div className="wm-tiles">
          <div><b>$0</b><span>upfront</span></div>
          <div><b>$75</b><span>a month, all-in</span></div>
          <div><b>1 Day</b><span>from call to live</span></div>
        </div>
        <ul className="wm-list">{INCLUDED.map(([i, t]) => <li key={t}><Icon name={i} />{t}</li>)}</ul>
        <p className="wm-small">Prices in Canadian dollars, plus HST.</p>
      </div></section>

      <section className="wm-day"><div className="wm-wrap">
        <h2>Live The Same Day</h2>
        <ol>{DAY.map(([w, t, d]) => <li key={w}><em>{w}</em><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </div></section>

      <section id="start" className="wm-start"><div className="wm-wrap wm-start-in">
        <div className="wm-who">
          <Image src="/images/amir-portrait.png" alt="Amir Khela, pharmacist and owner of Canadian Web Designs" width={200} height={214} />
          <h2>Made By A Pharmacist Who Owns A Pharmacy</h2>
          <p>Canadian Web Designs is run by Amir Khela. He is a pharmacist and owns a pharmacy, so you won&apos;t have to explain what a transfer is.</p>
          <p className="wm-rate"><span aria-hidden="true">★★★★★</span> {config.rating} on Google from {reviewCountPlus(config.reviewCount)} reviews</p>
        </div>
        <div><h2 className="wm-h">Pick Your Day</h2><StartForm /></div>
      </div></section>

      <section className="wm-faq"><div className="wm-wrap">
        <h2>Quick Answers</h2>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div></section>

      <footer className="wm-foot"><div className="wm-wrap">
        <p><b>Canadian Web Designs</b><br /><a href="tel:+16476896069">647-689-6069</a> &middot; <a href="mailto:amir@canadianwebdesigns.ca">amir@canadianwebdesigns.ca</a></p>
        <p>Canadian Web Designs is its own company, not part of Wholehealth Pharmacy Partners. Store details in the samples come from Wholehealth&apos;s public store finder.</p>
      </div></footer>
    </div>
  );
}
