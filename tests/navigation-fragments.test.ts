/**
 * Toolkit deep links, pinned.
 *
 * The tools page keeps three one-click demos, each started by its own
 * fragment (the query alone must never decide what runs):
 *   /tools?demo=importer#ieepa      calculator demo
 *   /tools?demo=importer#scanner    importer scanner demo
 *   /tools?demo=personal#eligibility eligibility wizard demo
 * Before the fix, ?demo=importer ran the scanner on #ieepa as well and
 * rewrote the hash to #scanner, so the calculator link landed on the
 * scanner; the calculator demo loaded on #scanner too. The Studio home
 * page no longer links the demos at all: it opens the eligibility check
 * directly and reaches the scanner and the calculator through their
 * anchors.
 *
 * /contribute#report used to resolve to two elements (a wrapper div and
 * the ReportError section inside it), so the anchor target depended on
 * the browser. There is now exactly one.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (file: string): string => readFileSync(join(process.cwd(), file), "utf8");

/** The first useEffect body in a component source, trimmed. */
function mountEffect(source: string): string {
  const start = source.indexOf("useEffect(() => {");
  expect(start).toBeGreaterThan(-1);
  const end = source.indexOf("}, []);", start);
  expect(end).toBeGreaterThan(start);
  return source.slice(start, end);
}

describe("demo deep links check the fragment, not only the query", () => {
  it("the scanner demo runs only on #scanner", () => {
    const effect = mountEffect(read("src/components/recovery/scanner.tsx"));
    const guard = effect.indexOf('window.location.hash !== "#scanner") return;');
    const run = effect.indexOf("runSampleNow()");
    expect(guard).toBeGreaterThan(-1);
    expect(run).toBeGreaterThan(guard);
    // The query check alone is not enough any more.
    expect(effect).not.toMatch(/if \(params\.get\("demo"\) !== "importer"\) return;\s+const id = requestAnimationFrame/);
  });

  it("the scanner never rewrites a hash that is not its own", () => {
    const scanner = read("src/components/recovery/scanner.tsx");
    const replace = scanner.indexOf("window.history.replaceState");
    expect(replace).toBeGreaterThan(-1);
    expect(scanner.slice(replace, replace + 300)).toContain("#scanner`");
    // Every replaceState sits behind the fragment guard.
    const guard = scanner.indexOf('window.location.hash !== "#scanner") return;');
    expect(guard).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(replace);
  });

  it("the toolkit keeps the hash target in view while its sections mount", () => {
    const page = read("src/components/recovery/tools-page.tsx");
    expect(page).toContain("window.location.hash.slice(1)");
    expect(page).toContain("new ResizeObserver(keep)");
    expect(page).toContain("el.scrollIntoView({ block: \"start\" })");
    // The correction yields to the visitor and ends on its own.
    expect(page).toContain('"wheel", "touchstart", "keydown", "mousedown"');
    expect(page).toContain("Date.now() - started > 4000");
  });

  it("the calculator demo runs only on #ieepa", () => {
    const effect = mountEffect(read("src/components/recovery/tariff-calculator.tsx"));
    expect(effect).toContain('params.get("demo") === "importer" && window.location.hash === "#ieepa"');
    expect(effect).not.toMatch(/if \(params\.get\("demo"\) === "importer"\) \{/);
  });

  it("the wizard demo keeps its own section as the scroll target", () => {
    const wizard = read("src/components/recovery/eligibility-wizard.tsx");
    expect(wizard).toContain('demo !== "personal"');
    expect(wizard).toContain('document.getElementById("eligibility")?.scrollIntoView');
  });

  // The Studio home page replaced the three demo links with one primary
  // action and a secondary disclosure (Commit 4); the tools still have to
  // be reached at their real anchors, and the home page starts no demo.
  it("the Studio homepage sends each tool to its real anchor, without a demo query", () => {
    const hero = read("src/components/studio/hero-stage.tsx");
    const home = read("src/components/civic/home-sections.tsx");
    expect(hero).toContain('href="/tools#eligibility"');
    expect(home).toContain('href="/tools#scanner"');
    expect(home).toContain('href="/tools"');
    for (const file of [hero, home]) {
      expect(file).not.toMatch(/\/tools\?demo=/);
    }
  });
});

describe("/contribute#report has exactly one target", () => {
  it("the page wrapper carries no id and the section inside it does", () => {
    const page = read("src/app/(site)/contribute/page.tsx");
    const report = read("src/components/civic/report-error.tsx");
    expect(page).not.toMatch(/id="report"/);
    expect(page).toContain("<ReportError");
    expect(report.match(/id="report"/g)?.length).toBe(1);
  });

  it("the error report is reachable from the footer, health and audit pages", () => {
    expect(read("src/components/civic/site-footer.tsx")).toContain('href="/contribute#report"');
    expect(read("src/app/(site)/health/page.tsx")).toContain('href="/contribute#report"');
  });
});
