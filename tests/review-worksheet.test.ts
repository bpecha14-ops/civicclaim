/**
 * /review — the independent review worksheet as a standalone local page.
 *
 * The page is the verified worksheet file, unchanged apart from its two
 * advice-page links, which point at this deployment. What is locked here:
 * the file is the one that was verified (by hash), the route serves it
 * verbatim, the page asks the browser for nothing and stores nothing, and
 * /audit links to it visibly.
 */
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GET } from "@/app/review/route";
import nextConfig from "../next.config";

const root = process.cwd();
const worksheetPath = join(root, "src/app/review/worksheet.html");
const bytes = readFileSync(worksheetPath);
const html = bytes.toString("utf8");

describe("the review worksheet is the verified file", () => {
  it("byte-for-byte as verified", () => {
    expect(createHash("sha256").update(bytes).digest("hex")).toBe("4c7e4055597c38d8632444c42535af7defa00f68df57004d6fe32ff47d2f3a8c");
  });

  it("self-contained: inline style and script only, no external asset", () => {
    expect(html).not.toMatch(/<script[^>]+src=/i);
    expect(html).not.toMatch(/<link[^>]+href=/i);
    expect(html).not.toMatch(/<img\b/i);
    expect(html).not.toMatch(/<iframe|<object|<embed\b/i);
    expect(html).not.toMatch(/@import|url\(/);
    expect(html).toMatch(/<meta name="robots" content="noindex">/);
    expect(html).toMatch(/<meta name="referrer" content="no-referrer">/);
    expect(html).toMatch(/<html lang="en">/);
  });

  it("asks the browser for nothing and keeps nothing", () => {
    for (const api of ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "EventSource", "localStorage", "sessionStorage", "indexedDB", "document.cookie", "navigator.serviceWorker", "<form", "new Image", "postMessage", "/api/"]) {
      expect(html.includes(api), api).toBe(false);
    }
    // the script only reads fields and writes the page it is part of
    expect(html).toMatch(/navigator\.clipboard\.writeText\(by\('summary'\)\.value\)/);
    expect(html).toMatch(/Press Ctrl\+C or Command\+C\./);
    expect(html).not.toMatch(/eval\(|new Function\(/);
  });

  it("keeps the manual steps: lock, prepare, start over, copy without collecting responses", () => {
    for (const id of ["old", "current", "below", "at", "lock", "observe", "make", "again", "send", "summary", "copy", "copyResult", "fields"]) {
      expect(html.includes(`id="${id}"`), id).toBe(true);
    }
    expect(html).not.toMatch(/invitation|permission granted|ratings|reply to|consent|aggregate/i);
    expect(html).toContain("Unknown · keep both branches");
    expect(html).toContain("This brief check is not a certification.");
    expect(html).toContain("Please do not include personal details or names.");
  });

  it("links only to the two official sources and to the advice page", () => {
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual([
      "https://www.gov.uk/government/publications/benefit-and-pension-rates-2026-to-2027/proposed-benefit-and-pension-rates-2026-to-2027#pension-credit",
      "https://www.canada.ca/en/financial-consumer-agency/services/banking/unclaimed-balances.html",
      "https://civicclaim.tech/check-advice",
      "https://civicclaim.tech/check-advice",
    ]);
  });
});

describe("the /review route", () => {
  it("serves the worksheet verbatim with the advice links pointing at this deployment", async () => {
    const res = await GET({} as never);
    expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    const served = await res.text();
    expect(served).toBe(html.replaceAll("https://civicclaim.tech/check-advice", "/check-advice"));
    expect(served).not.toContain("civicclaim.tech");
    expect(served.split('href="/check-advice"').length - 1).toBe(2);
    // nothing else differs from the verified file
    expect(served.replaceAll('href="/check-advice"', 'href="https://civicclaim.tech/check-advice"')).toBe(html);
  });

  it("is a static route, so nothing runs per request", async () => {
    const route = readFileSync(join(root, "src/app/review/route.ts"), "utf8");
    expect(route).toMatch(/export const dynamic = "force-static"/);
    expect(route).not.toMatch(/fetch\(|process\.env\./);
  });

  it("is allowed no connection, no framing and no form by the response headers", async () => {
    const config = nextConfig as { headers?: () => Promise<unknown> };
    const rules = ((await config.headers?.()) ?? []) as { source: string; headers: { key: string; value: string }[] }[];
    const merged: Record<string, string> = {};
    for (const rule of rules) {
      if (rule.source !== "/:path*" && rule.source !== "/review") continue;
      for (const h of rule.headers) merged[h.key] = h.value;
    }
    const csp = merged["Content-Security-Policy"];
    expect(csp).toMatch(/default-src 'none'/);
    expect(csp).toMatch(/connect-src 'none'/);
    expect(csp).toMatch(/form-action 'none'/);
    expect(csp).toMatch(/frame-ancestors 'none'/);
    expect(csp).toMatch(/base-uri 'none'/);
    expect(csp).toMatch(/script-src 'unsafe-inline'/);
    expect(csp).not.toContain("https:");
    expect(merged["Referrer-Policy"]).toBe("no-referrer");
    expect(merged["X-Frame-Options"]).toBe("DENY");
    // the restriction applies to /review only
    const widget = rules.find((r) => r.source === "/widget/:path*")!.headers.find((h) => h.key === "Content-Security-Policy")!.value;
    expect(widget).toMatch(/connect-src 'self'/);
  });

  it("/audit links to it visibly", () => {
    const audit = readFileSync(join(root, "src/app/(site)/audit/page.tsx"), "utf8");
    expect(audit).toMatch(/<Link[^>]*href="\/review"/);
    expect(audit).toContain("Review two rules yourself");
    // the worksheet is not indexed, so it is not advertised to search engines
    const sitemap = readFileSync(join(root, "src/app/sitemap.ts"), "utf8");
    expect(sitemap).not.toContain('"/review"');
  });
});
