import type { Metadata } from "next";
import { getConfig, reviewCountPlus } from "@/lib/client-config";
import ServicePageTemplate from "@/components/ServicePageTemplate";
import PricingCards from "@/components/PricingCards";
import { MAINTENANCE_PLANS } from "@/lib/packages";
import Link from "next/link";

const service = getConfig().services.find((s) => s.slug === "website-maintenance")!;

// Search title + snippet rewritten 2026-10-28 from this page's Search Console queries
// (website maintenance / web design and maintenance), using only what the page itself
// offers. Locked in scripts/title-locks.json.
export const metadata: Metadata = {
  title: { absolute: "Website Maintenance Services Canada | Month-To-Month Plans" },
  description: "Website maintenance for WordPress, Shopify, Webflow and custom sites: security updates, backups and uptime monitoring. Month-to-month, no setup fees.",
  alternates: { canonical: "/services/website-maintenance" },
  openGraph: {
    title: "Website Maintenance Services Canada | Month-To-Month Plans",
    description: `Expert website maintenance — daily backups, 24/7 uptime monitoring, malware removal & Core Web Vitals tuning. ${reviewCountPlus(getConfig().reviewCount)} reviews. No lock-in. Free audit.`,
    url: "https://canadianwebdesigns.ca/services/website-maintenance",
    images: [{ url: "/images/hero-leading-web-design.jpg", width: 1200, height: 630, alt: "Website Maintenance Canada 2026 — Canadian Web Designs" }],
  },
};

// One list for the visible FAQ and the FAQPage schema. /maintenance was merged into this
// page on 2026-12-21 (301 in next.config.mjs); answers follow MAINTENANCE_PLANS.
const faq = [
  { q: "What does a website maintenance plan include?", a: "Every plan includes software and plugin updates, off-site backups, uptime monitoring and security scanning. Standard Care adds daily backups, content updates, malware removal and monthly reporting, and Pro Care adds a staging site, more content time and priority support." },
  { q: "How much does website maintenance cost in Canada?", a: "Our plans are $25, $50 or $75 a month, plus HST, month to month with no long-term contract and no setup fee. Hosting is not included; add our Hosting Plan for $199 a year or keep your current host. High-traffic and multi-site plans are quoted." },
  { q: "Do you maintain websites you did not build?", a: "Yes, we maintain websites built by other agencies or developers. We perform a full audit of your existing site before onboarding to identify any security or performance issues." },
  { q: "What happens if my website is hacked?", a: "We isolate the problem, remove the malicious code, restore a clean backup where needed and close the gap that let it in. Malware removal is included in Standard Care and Pro Care." },
  { q: "What happens if my website goes down?", a: "We monitor your website 24/7. If it goes down, we are alerted and start work on getting it back online." },
  { q: "How often do you back up my website?", a: "Weekly on Basic Care, and daily with 30 days of backups kept on Standard Care and Pro Care. Backups are stored off-site, away from your hosting." },
  { q: "Do you offer website maintenance near me?", a: "Yes. We maintain websites for businesses across Canada, including Toronto, Mississauga, Brampton, Vancouver, Calgary, Ottawa and Winnipeg. The work is done remotely, so you get the same service wherever you are." },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const platforms = [
  { title: "WordPress Websites", body: "Core, plugin and theme updates, including WooCommerce stores where updates have to be done in the right order." },
  { title: "Shopify Stores", body: "Theme updates, app compatibility checks and speed work, so your storefront and checkout keep running properly." },
  { title: "Webflow and Custom Sites", body: "Backups, monitoring, code updates and content changes for websites that are not on WordPress." },
  { title: "More Than One Website", body: "Several websites or locations under one account, with one point of contact. These plans are quoted." },
];

const whyItems = [
  { icon: "🔒", title: "Security Threats Are Constant", body: "Over 30,000 websites are hacked every day. Outdated plugins and CMS software are the #1 attack vector. Regular updates are the single most effective security measure you can take." },
  { icon: "⚡", title: "Speed Affects Revenue", body: "A 1-second delay in page load time reduces conversions by 7%. Google uses Core Web Vitals as a ranking signal. A slow, unoptimized site costs you both traffic and sales." },
  { icon: "💾", title: "Backups Prevent Disasters", body: "Ransomware, server crashes, and accidental deletions happen. Without daily backups, a single incident can mean losing your entire site — and the business it generates." },
  { icon: "📈", title: "Performance Compounds", body: "A well-maintained site loads faster, ranks higher, and converts better over time. Neglected sites drift in the opposite direction — slowly losing traffic and credibility." },
];

export default function ServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <ServicePageTemplate service={service} />

      {/* ── Plans ── */}
      <section id="maintenance-plans" className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block text-[#00AADF] text-sm font-bold tracking-[0.2em] uppercase mb-4">Maintenance Plans</span>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4">Website Maintenance Plans From $25 a Month</h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
              Flat monthly prices for WordPress, Shopify, Webflow and custom sites. Month to month, no setup fees.
            </p>
          </div>
          <PricingCards plans={MAINTENANCE_PLANS} />
          <p className="text-center text-xs text-gray-400 mt-6">
            Prices in Canadian dollars, plus HST. Hosting is not included: add our Hosting Plan for $199/year or keep your current host. High-traffic and multi-site plans are quoted.
          </p>
        </div>
      </section>

      {/* ── Platforms (from the old /maintenance page) ── */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4">Website Maintenance Services for Every Platform</h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
              We look after websites we built and websites built by someone else.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-5xl mx-auto">
            {platforms.map((p) => (
              <div key={p.title} className="bg-gray-50 rounded-2xl p-7 border border-gray-100">
                <h3 className="text-lg font-black text-gray-900 mb-2">{p.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Maintenance Matters ── */}
      <section className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-[#00AADF] text-sm font-bold tracking-[0.2em] uppercase mb-4">Why It Matters</span>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4">
              Website Maintenance Is Not Optional — It Is Insurance
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed">
              Most businesses treat website maintenance as an afterthought — until something breaks. A hacked site, a crashed server, or a Google penalty can wipe out months of SEO progress overnight. Our maintenance plans prevent that.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {whyItems.map((item) => (
              <div key={item.title} className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="text-base font-black text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mb-14">
            <h3 className="text-2xl lg:text-3xl font-black text-gray-900 mb-3">Let&apos;s Protect Your Website</h3>
            <p className="text-gray-500 max-w-xl mx-auto mb-8">We maintain WordPress, Shopify, Webflow, and custom-built sites. Month-to-month, no setup fees. Tell us about your site and we&apos;ll recommend the right plan.</p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 text-white font-bold rounded-xl text-base transition-all duration-200 hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #003B6F, #00AADF)" }}
            >
              Request a Free Quote
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-2xl p-8 lg:p-12 border border-gray-100 shadow-sm">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
              {[
                { label: "Sites actively maintained", value: "180+" },
                { label: "Avg. uptime guaranteed", value: "99.9%" },
                { label: "Security incidents prevented", value: "1,200+" },
                { label: "Years in business", value: "10+" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-3xl lg:text-4xl font-black text-[#00AADF] mb-2">{stat.value}</div>
                  <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-6 lg:px-8">
          <h2 className="text-3xl font-black text-gray-900 mb-10 text-center">Website Maintenance: Common Questions</h2>
          <div className="space-y-4">
            {faq.map(({ q, a }) => (
              <div key={q} className="bg-gray-50 rounded-2xl p-7 border border-gray-100">
                <h3 className="font-black text-gray-900 text-lg mb-3">{q}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
