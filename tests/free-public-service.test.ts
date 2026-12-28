/**
 * The free public service, pinned.
 *
 * CivicClaim is an independent, free public good: no account, no ads, no
 * tracking, no paid tier, no lead capture, and no repository identifier in
 * the structured data. These tests read the real source files so a removed
 * route, counter or price cannot quietly come back.
 *
 * Old → new mapping for the assertions this file replaces:
 * - tests/analytics.test.ts (referrer, country, device, IP and meta helpers
 *   of the cookieless analytics) → the helpers and their writer were deleted
 *   with the routes that called them; "no telemetry source remains" below.
 * - "/: landing hero untouched" (walk) → the Studio hero ("Check my
 *   rights" → the eligibility anchor, no importer lane), the FAQ carries
 *   no price, and there is no fixed question count in the copy.
 * - /business pricing tiers → /business redirects to /for-organizations.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import nextConfig from "../next.config";
import { orgJsonLd } from "@/lib/organization-jsonld";
import site from "@/lib/i18n/dictionaries/sections/site";
import claim from "@/lib/i18n/dictionaries/sections/claim";
import { en } from "@/lib/i18n/dictionaries/en";
import { ru } from "@/lib/i18n/dictionaries/ru";

const root = process.cwd();
const read = (file: string): string => readFileSync(join(root, file), "utf8");

function walk(dir: string, exts: string[], out: string[] = []): string[] {
  for (const name of readdirSync(join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) walk(rel, exts, out);
    else if (exts.some((e) => name.endsWith(e))) out.push(rel);
  }
  return out;
}

const SRC_TS = walk("src", [".ts", ".tsx"]);
const DICTIONARIES = walk("src/lib/i18n/dictionaries", [".ts"]);
const PUBLIC_COPY = [
  ...DICTIONARIES,
  ...walk("src/app", [".ts", ".tsx"]),
  ...walk("src/components", [".tsx"]),
  "public/llms.txt",
  "public/llms-full.txt",
  "README.md",
];

// The stale offers and sales language that must never ship again. Legitimate
// benefit figures, third-party facts and the repository URL are not matched.
const STALE_OFFER =
  /\$\s?199|\$\s?1,?500|\b10\s?%\s?success|Most popular|Recovery Pro|Credit Karma|B2B2C|RegTech|commercial (lane|engine|tier|API|result)|Commercial RegTech|CivicClaim OS|51 markets|BusinessApplication|free forever for individuals/i;

const TELEMETRY_CALL = /["'`]\/api\/(events|scan|waitlist|stats)["'`]|sendBeacon\(|logEvent\(|\btrack\(/;

describe("no paid offer or sales language in shipped copy", () => {
  it.each(PUBLIC_COPY)("clean: %s", (file) => {
    expect(read(file).match(STALE_OFFER)?.[0] ?? "").toBe("");
  });
});

describe("telemetry removed at the source", () => {
  const REMOVED = [
    "src/lib/track.ts",
    "src/components/civic/page-view-tracker.tsx",
    "src/lib/analytics.ts",
    "src/app/api/events/route.ts",
    "src/app/api/scan/route.ts",
    "src/app/api/waitlist/route.ts",
    "src/app/api/stats/route.ts",
    "src/app/(site)/admin/page.tsx",
    "src/components/recovery/waitlist.tsx",
    "src/app/(site)/business/page.tsx",
    "src/app/(site)/business/access-form.tsx",
  ];

  it.each(REMOVED)("file is gone: %s", (file) => {
    expect(existsSync(join(root, file))).toBe(false);
  });

  it("no source file calls an events, scan, waitlist or stats endpoint", () => {
    const hits = SRC_TS.filter((f) => TELEMETRY_CALL.test(read(f)));
    expect(hits).toEqual([]);
  });

  it("the site chrome mounts no pageview beacon", () => {
    expect(read("src/components/civic/site-chrome.tsx")).not.toMatch(/PageViewTracker|sendBeacon|track\(/);
  });

  it("the scanner posts nothing — not even a count", () => {
    const scanner = read("src/components/recovery/scanner.tsx");
    expect(scanner).not.toMatch(/fetch\(|sendBeacon\(|rowsParsed:\s*data/);
    expect(scanner).toContain("runScan(");
  });

  it("the CSV download is not counted", () => {
    const route = read("src/app/api/open-data/csv/route.ts");
    expect(route).not.toMatch(/logEvent|fetch\(/);
    expect(route).toContain("Content-Disposition");
  });

  it("no copy promises stored scan counts or usage figures", () => {
    expect(read("src/lib/i18n/dictionaries/sections/scanner.ts")).not.toMatch(/aggregate scan stats|store aggregate/i);
    const impact = read("src/app/(site)/impact/page.tsx");
    expect(impact).not.toMatch(/Aggregate usage|runs by country|pilot outcomes/);
    expect(impact).toMatch(/counts no\s+usage/);
  });
});

describe("structured data describes the free service only", () => {
  const graph = orgJsonLd["@graph"] as Record<string, unknown>[];
  const serialized = JSON.stringify(orgJsonLd);

  it("has an Organization, a WebSite and a WebApplication", () => {
    expect(graph.map((n) => n["@type"])).toEqual(["Organization", "WebSite", "WebApplication"]);
  });

  it("carries no offer and no price", () => {
    expect(serialized).not.toMatch(/"offers?"|price|Price/);
  });

  it("is marked free", () => {
    expect(graph[2]!.isAccessibleForFree).toBe(true);
  });

  it("carries no repository identifier and no sales language", () => {
    expect(serialized).not.toMatch(/recovery-os|\$|199|1500|B2B2C|RegTech|commercial/i);
  });

  it("keeps the truthful identity and the live counts", () => {
    expect(graph[0]!.name).toBe("CivicClaim");
    expect(graph[0]!.url).toBe("https://civicclaim.tech");
    expect(String(graph[0]!.description)).toMatch(/\d+ verified programs in \d+ countries/);
  });

  it("renders as one parseable script with no closing-tag escape", () => {
    const html = JSON.stringify(orgJsonLd).replace(/</g, "\\u003c");
    expect(html).not.toContain("<");
    expect(JSON.parse(html)).toEqual(orgJsonLd);
  });
});

describe("homepage copy (Studio design)", () => {
  const hero = site.home.hero;
  const faq = site.home.faq.items;
  const home = read("src/components/civic/home-sections.tsx");
  const heroStage = read("src/components/studio/hero-stage.tsx");

  it("the free call to action is 'Check my rights' and opens the eligibility check", () => {
    expect(hero.ctaPrimary).toBe("Check my rights");
    expect(heroStage).toContain('href="/tools#eligibility"');
    expect(heroStage).toContain('data-testid="hero-cta"');
    // it starts no demo: the real anchor, as the approved concept links it
    expect(heroStage).not.toMatch(/\/tools\?demo=/);
  });

  it("is people-first: one primary action, importer tools only as a secondary disclosure", () => {
    expect(hero.title).toEqual(["Check your", "benefits"]);
    expect(hero.ctaSecondary).toBe("See an example");
    expect(heroStage).toContain('href="#example"');
    expect(JSON.stringify(site.home)).not.toMatch(/1-Click|lane|For importers|IEEPA|\$/);
    // the scanner and the calculator are reached through the "Other free tools" disclosure
    expect(home).toContain("<details>");
    expect(home).toContain('href="/tools#scanner"');
    expect(home).not.toMatch(/demo=importer/);
    expect(home).not.toContain('href="/for-organizations"');
  });

  it("has no fixed question count in either language", () => {
    expect(JSON.stringify(en)).not.toMatch(/\bAnswer \d+ questions\b/);
    expect(JSON.stringify(ru)).not.toMatch(/Ответьте на \d+ вопросов/);
  });

  it("answers 'Is the check free?' with the public-good answer", () => {
    const item = faq.find((f) => f.q === "Is the check free?");
    expect(item?.a).toMatch(/independent, free public good/);
    expect(item?.a).toMatch(/without an account/);
    expect(item?.a).toMatch(/charges no fee or commission/);
  });

  it("says where answers go and that AI does not decide the programs", () => {
    const where = faq.find((f) => f.q === "Where do my answers go?");
    expect(where?.a).toMatch(/compares your answers with rules in your browser/);
    expect(where?.a).toMatch(/does not upload your answers/);
    const ai = faq.find((f) => f.q === "Does AI decide which programs to show?");
    expect(ai?.a).toMatch(/without a language model/);
    expect(ai?.a).toMatch(/separate optional chat/);
    expect(ai?.a).toMatch(/Do not share personal details/);
  });

  it("has no pricing FAQ and no price on the page", () => {
    expect(faq.map((f) => f.q)).not.toContain("How do you make money?");
    expect(faq.map((f) => f.q)).not.toContain("Who pays for this?");
    expect(JSON.stringify(site.home)).not.toMatch(/\$\s?\d/);
    expect(faq).toHaveLength(4);
  });
});

describe("Russian mirror", () => {
  it("carries the Studio strings in Russian and no prices", () => {
    expect(ru.site?.home.hero.ctaPrimary).toBe("Проверить мои права");
    expect(ru.site?.home.hero.title).toEqual(["Проверьте свои", "выплаты"]);
    expect(ru.site?.home.faq.items).toHaveLength(4);
    expect(JSON.stringify(ru)).not.toMatch(/\$\s?199|\$\s?1,?500|Recovery Pro|Credit Karma|RegTech/);
  });

  it("has every home key the page reads, so no English leaks into the Russian page", () => {
    const keys = (obj: unknown, prefix = ""): string[] =>
      typeof obj === "object" && obj !== null
        ? Object.entries(obj).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
        : [prefix.replace(/\.$/, "")];
    for (const key of keys(site.home)) {
      const value = key.split(".").reduce<unknown>((acc, part) => (acc as Record<string, unknown> | undefined)?.[part], ru.site?.home);
      expect(value, `ru.site.home.${key}`).not.toBeUndefined();
    }
  });
});

describe("the claim dialog files nothing and asks for no email", () => {
  it("has no email field and no request", () => {
    const dialog = read("src/components/recovery/claim-dialog.tsx");
    expect(dialog).not.toMatch(/type="email"|fetch\(|\/api\//);
    expect(dialog).toContain("claim.nextSteps");
  });

  it("its copy names the free official route", () => {
    expect(claim.title).toMatch(/free/i);
    expect(claim.descriptionDefault).toMatch(/never takes a fee/);
    expect(claim).not.toHaveProperty("emailLabel");
  });
});

describe("for organizations", () => {
  const page = read("src/app/(site)/for-organizations/page.tsx");

  it("states that the checker is always free", () => {
    expect(page).toContain(
      "CivicClaim’s checker is always free. Organizations can request support, ongoing maintenance and a history of rule updates.",
    );
  });

  it("keeps the support request optional and separate from access", () => {
    expect(page).toMatch(/support request is optional and separate\s+from access/);
  });

  it("has no tier, price, form or checkout", () => {
    expect(page).not.toMatch(/<form|\$\d|\/mo\b|per month|Most popular|checkout|API key/i);
  });

  it("uses only the existing public issue tracker as its contact path", () => {
    expect(page).toContain("`${REPO_URL}/issues/new`");
    expect(page).not.toMatch(/mailto:/);
  });

  it("links the real free surfaces and the rule history", () => {
    for (const href of ["/embed", "/data", "/health", "/audit#corrections", "/method", "/data#changelog"]) {
      expect(page).toContain(`"${href}"`);
    }
  });

  it("is linked quietly from the footer and the sitemap, not the header", () => {
    expect(read("src/components/civic/site-footer.tsx")).toContain('href="/for-organizations"');
    expect(read("src/app/sitemap.ts")).toContain('"/for-organizations"');
    expect(read("src/app/sitemap.ts")).not.toContain('"/business"');
    expect(read("src/components/civic/site-header.tsx")).not.toContain("for-organizations");
  });
});

describe("/business keeps working as a redirect", () => {
  it("is a tested temporary redirect to /for-organizations", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects).toContainEqual({ source: "/business", destination: "/for-organizations", permanent: false });
  });

  it("is no longer a page of its own", () => {
    expect(existsSync(join(root, "src/app/(site)/business"))).toBe(false);
  });
});

describe("privacy copy matches the measured scope", () => {
  const privacy = read("src/app/(site)/privacy/page.tsx");

  it("says there is no analytics and no counter", () => {
    expect(privacy).toMatch(/No analytics, no counters/);
    expect(privacy).toMatch(/not even as an\s+anonymous count/);
  });

  it("no longer describes a waitlist or usage events", () => {
    expect(privacy).not.toMatch(/waitlist form|page views by route|referrer class|csv_download/);
  });

  it("lists the one request a search makes", () => {
    expect(privacy).toMatch(/countries you select are sent/);
  });
});

describe("the dictionary has no sales sections", () => {
  it("english", () => {
    for (const key of ["pricing", "faq", "waitlist", "business", "header", "footer", "hero", "how", "channels"] as const) {
      expect(en).not.toHaveProperty(key);
    }
    expect(en).toHaveProperty("site");
    expect(en).toHaveProperty("claim");
  });

  it("the guide has no sponsor, waitlist or business tips", () => {
    const guide = en.guide as unknown as Record<string, Record<string, unknown>>;
    expect(guide.tips).not.toHaveProperty("sponsor");
    expect(guide.tips).not.toHaveProperty("waitlist");
    expect(guide.tips).not.toHaveProperty("business");
    expect(guide.ask).not.toHaveProperty("sponsor");
    expect(guide.ask).not.toHaveProperty("waitlist");
  });

  it("the toolkit lists three free importer tools and no waitlist card", () => {
    expect(Object.keys((en.tools as unknown as Record<string, object>).cards)).toEqual([
      "search",
      "eligibility",
      "claim",
      "scanner",
      "settlements",
      "ieepa",
    ]);
    expect(read("src/components/recovery/tools-page.tsx")).not.toMatch(/waitlist/i);
  });
});
