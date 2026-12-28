import { SITE_URL } from "@/lib/site";
import { PROGRAM_TOTAL, COUNTRY_TOTAL } from "@/lib/counts";

/**
 * Structured data for the CivicClaim entity — search engines and AI answer
 * engines read it. It describes the free public service only: no priced
 * offers, no commercial tiers, no repository identifier (the real GitHub
 * URL and the licenses stay visible in the page, outside the schema).
 * Every number comes from the open data layer (never invented here).
 */
export const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "CivicClaim",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.svg`,
      description: `An independent, free public good: people check rights, benefits, pensions, refunds and unclaimed money in their browser — no account, no tracking. ${PROGRAM_TOTAL} verified programs in ${COUNTRY_TOTAL} countries; every answer carries an official source and the date it was last checked.`,
      founder: {
        "@type": "Person",
        name: "Bohdan Ovchynnikov",
        jobTitle: "Founder",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "CivicClaim",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#webapp`,
      name: "CivicClaim",
      url: SITE_URL,
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      applicationSubCategory: "Rights and benefits navigator",
      isAccessibleForFree: true,
      description: `A free public checker of official rights, benefits, pensions, tax credits, refunds and unclaimed money. The eligibility check, the purchase-file scanner, the tariff-refund calculator and the embeddable widget run entirely in the visitor's browser across ${PROGRAM_TOTAL} verified programs in ${COUNTRY_TOTAL} countries; every result shows its official source and last-checked date.`,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};
