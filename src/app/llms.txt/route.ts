import { getConfig } from "@/lib/client-config";
import { COMPARISONS, INDUSTRIES } from "@/content/compare";
import { GOOGLE_ADS_PLAN, SEO_PACKAGES, WEBSITE_PACKAGES, COMPLETE_PACKAGES, BRANDING_PACKAGES, MAINTENANCE_PLANS, HOSTING_PLAN, WEBSITE_SEO_BUNDLES } from "@/lib/packages";

/**
 * /llms.txt -- a plain-text map of this site for AI answer engines.
 *
 * WHY THIS EXISTS. An assistant answering "who does web design in Brampton?"
 * fetches a page, not the whole site. It has no cheap way to learn what else is
 * here: sitemap.xml is 149 URLs of pure <loc> with no idea what any of them are
 * for, and the rendered pages are Next.js markup. llms.txt is the one file that
 * states, in prose an LLM reads in one pass, what this business is and which URL
 * answers which question.
 *
 * FOUR RULES, none of which may be weakened:
 *
 * 1. EVERY FACT IS DERIVED FROM `getConfig()`, NEVER TYPED HERE. The phone
 *    number, the addresses, the service list and the city list all already have
 *    exactly one home in cwd-config.ts, and this file is the fifth surface to
 *    render them (after the footer, the schema, the sitemap and the location
 *    pages). A hand-typed copy is a copy that is wrong the first time somebody
 *    moves an office -- and this is the copy an assistant quotes verbatim to a
 *    prospect, so it is the worst one to have go stale.
 *
 * 2. IT MAKES NO CLAIM THE SITE DOES NOT MAKE. No rating, no review count, no
 *    "top-rated", no client names. An LLM will repeat whatever is in here as
 *    fact; anything unverifiable becomes an unverifiable claim in someone's
 *    ChatGPT answer with CWD's name on it.
 *
 * 3. IT IS A MAP, NOT A PITCH. Marketing copy is what the pages are for. This
 *    file exists to route a question to the right URL.
 *
 * 4. IT IS TEXT/PLAIN AND STATIC. No request parsing, no query params, nothing
 *    an unauthenticated caller can influence -- it is served to every crawler on
 *    the internet.
 */

export const dynamic = "force-static";

export function GET() {
  const config = getConfig();
  const base = `https://${config.domain}`;
  // `addresses` is a Record, and `emails.sales` is optional in ClientConfig --
  // fall back rather than render the string "undefined" to a crawler.
  const t = config.addresses.toronto;
  const b = config.addresses.brampton;
  const salesEmail = config.emails.sales ?? config.emails.support;

  // Render the concrete `features` list, not just the marketing tagline.
  // An assistant asked "what does their SEO service include?" can then cite six
  // real deliverables ("Local SEO and Google Business Profile", "Monthly
  // reporting and analytics") instead of "Dominate search results and drive
  // organic traffic", which is a slogan and answers nothing. The features
  // already exist in cwd-config.ts and every service page renders them, so this
  // states nothing new -- it just stops throwing the specifics away on the one
  // surface built for machines.
  const services = config.services
    .map((s) => {
      const inc = (s.features || []).length
        ? `\n  Includes: ${(s.features || []).join("; ")}.`
        : "";
      return `- [${s.title}](${base}/services/${s.slug}): ${s.tagline}${inc}`;
    })
    .join("\n");

  const cities = config.cities
    .map((c) => `- [Web design in ${c.name}, ${c.province}](${base}/locations/${c.slug})`)
    .join("\n");

  const seoCities = config.cities
    .map((c) => `- [SEO in ${c.name}, ${c.province}](${base}/seo/${c.slug})`)
    .join("\n");

  // Rule 1 holds: each line is the comparison page's own h1, from the same data
  // file the page renders. Nothing is summarised here.
  const comparisons = Object.values(COMPARISONS)
    .map((c) => `- [${c.h1}](${base}/${c.slug})`)
    .join("\n");

  // Prices come from the same arrays the package grids render, so this file
  // cannot quote a price the pages have stopped showing. Assistants asked "how
  // much does a website cost in Canada" cite pages that state numbers.
  const websitePackages = WEBSITE_PACKAGES
    .map((p) => `- ${p.name}: ${p.price}. ${p.features.join("; ")}.`)
    .join("\n");
  const seoPackages = SEO_PACKAGES
    .map((p) => `- ${p.name}: ${p.price === "Custom" ? "custom quote" : `${p.price} per month (${p.note})`}. ${p.features.join("; ")}.`)
    .join("\n");
  const completePackages = COMPLETE_PACKAGES
    .map((p) => `- ${p.name}: ${p.price}${p.save ? ` (${p.save})` : ""}. ${p.features.join("; ")}.`)
    .join("\n");
  const brandingPackages = BRANDING_PACKAGES
    .map((p) => `- ${p.name}: ${p.price}. ${p.features.join("; ")}.`)
    .join("\n");
  const maintenancePlans = MAINTENANCE_PLANS
    .map((p) => `- ${p.name}: ${p.price} per month. ${p.features.join("; ")}.`)
    .join("\n");
  const websiteSeo = WEBSITE_SEO_BUNDLES.map((b) => `- ${b.name}: ${b.price} (${b.save} vs separately).`).join("\n");

  const industries = Object.values(INDUSTRIES)
    .map((p) => `- [${p.h1}](${base}/${p.slug})`)
    .join("\n");

  const text = `# ${config.businessName}

> A Canadian web design and digital marketing agency. We build and maintain
> websites and run SEO, Google Ads, social media and graphic design for
> businesses across Canada. Head office in Toronto, Ontario.

Contact: ${config.phone} | ${salesEmail}
${t ? `Toronto: ${t.street}, ${t.city}, ${t.province} ${t.postalCode}, Canada` : ""}
${b ? `Brampton: ${b.street}, ${b.city}, ${b.province} ${b.postalCode}, Canada` : ""}

## Services

${services}

## Pricing

All prices in Canadian dollars, plus HST.

[Complete website packages](${base}/web-design-packages), one-time price for a
website, a logo or brand kit, the first year of hosting, SSL and a domain. From
year two the ${HOSTING_PLAN.name} is ${HOSTING_PLAN.price} per year (${HOSTING_PLAN.storePrice} for online stores):

${completePackages}

[Website-only packages](${base}/web-design-packages#website-only), one-time
price for the design and build. Hosting, domain and third-party subscriptions
(e.g. Shopify plans) are not included:

${websitePackages}

[Website + SEO packages](${base}/web-design-packages#website-seo):

${websiteSeo}

[Logo and branding packages](${base}/services/graphic-design), one-time:

${brandingPackages}

[SEO packages](${base}/seo-packages), monthly, or prepaid for 6 or 12 months:

${seoPackages}

[Website maintenance plans](${base}/services/website-maintenance), monthly, hosting not included:

${maintenancePlans}

[Google Ads management](${base}/services/google-ads-management), monthly.
Ad spend is billed directly by Google, separate from our fee:

- ${GOOGLE_ADS_PLAN.name}: ${GOOGLE_ADS_PLAN.price} per ad account per month. ${GOOGLE_ADS_PLAN.features.join("; ")}.

## Industries

${industries}

## Where we work

We serve clients Canada-wide. These pages cover a specific city:

${cities}

## Local SEO by city

${seoCities}

## Comparisons

Side-by-side pages. Every claim about another company links to that
company's own page.

${comparisons}

## About the company

- [Who we are](${base}/who-we-are): the team and how we work.
- [Our story](${base}/our-story): how the agency started and grew.
- [Portfolio](${base}/portfolio): websites we have built.
- [Testimonials](${base}/testimonials): what clients say.
- [FAQ](${base}/faq): pricing, timelines, process and what is included.
- [Verify it's us](${base}/verify): how to check that an email or invoice is
  really from us before paying anything.
- [Contact](${base}/contact): request a quote.
- [Careers](${base}/careers): open roles.

## Reference

- [Blog](${base}/blog): guides on web design, SEO and digital marketing.
- [AODA website compliance](${base}/blog/aoda-website-compliance): who in
  Ontario must meet WCAG 2.0 Level AA, what it covers, the 2026 reporting
  deadline and the penalties, from the regulation itself.
- [Full article index](${base}/llms-full.txt): every guide with its date and
  description. Kept out of this file on purpose -- this one is the short map,
  that one is the catalogue.
- [HTML sitemap](${base}/sitemap): every page, grouped.
- [XML sitemap](${base}/sitemap.xml)
- [Privacy policy](${base}/privacy-policy)
- [Terms and conditions](${base}/terms-and-conditions)
- [Refund policy](${base}/refund-policy)

Last updated: 2026-10
`;

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, must-revalidate",
    },
  });
}
