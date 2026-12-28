/**
 * /health unreachable breakdown, pinned.
 *
 * The page used to show one "Unreachable" number with a fixed sentence
 * listing the possible reasons. It now counts the reasons from the
 * committed snapshot itself — nothing is typed into the page — so a new
 * run changes the numbers without a code change, and the page never
 * infers a runner's geography from them.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { UNREACHABLE_REASON_LABELS, unreachableByReason } from "@/lib/source-health";
import { loadSourceHealth } from "@/lib/source-health-loader";

const root = process.cwd();
const snap = loadSourceHealth();

describe("/health counts unreachable entries by reason from the snapshot", () => {
  it("a snapshot is committed", () => {
    expect(snap).not.toBeNull();
  });

  it("the reasons add up to the summary's unreachable count and each has a label", () => {
    if (!snap) return;
    const rows = unreachableByReason(snap.entries);
    const total = rows.reduce((n, r) => n + r.count, 0);
    expect(total).toBe(snap.summary?.unreachable);
    expect(total).toBe(snap.entries.filter((e) => e.status === "unreachable").length);
    for (const r of rows) expect(UNREACHABLE_REASON_LABELS[r.reason]).toBeTruthy();
    // largest first, ties in a stable order
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1]!.count).toBeGreaterThanOrEqual(rows[i]!.count);
    }
  });

  it("an entry with no recorded reason is still counted, under its own key", () => {
    const rows = unreachableByReason([
      { status: "unreachable", reason: "timeout" },
      { status: "unreachable", reason: null },
      { status: "ok", reason: null },
    ]);
    expect(rows).toEqual([
      { reason: "timeout", label: "timeout", count: 1 },
      { reason: "unknown", label: "unknown", count: 1 },
    ]);
  });

  // Skipped, not failed, once a later automated run replaces the snapshot.
  it.skipIf(!snap || snap.generatedAt !== "2026-12-26T06:43:30.848Z")(
    "the 2026-12-26 snapshot reads 31 timeout, 12 TLS, 11 DNS, 1 no page content, 1 refused",
    () => {
      if (!snap) return;
      expect(unreachableByReason(snap.entries).map((r) => [r.reason, r.count])).toEqual([
        ["timeout", 31],
        ["tls", 12],
        ["dns", 11],
        ["empty-page", 1],
        ["refused", 1],
      ]);
      expect(snap.summary?.unreachable).toBe(56);
      expect(snap.summary?.total).toBe(254);
      expect(snap.summary?.uniqueUrls).toBe(186);
      expect(snap.summary?.reachable).toBe(165);
      expect(snap.summary?.ok).toBe(125);
      expect(snap.summary?.redirect).toBe(40);
      expect(snap.summary?.botBlocked).toBe(32);
      expect(snap.summary?.notFound).toBe(0);
      expect(snap.summary?.serverError).toBe(1);
    },
  );

  it("the page carries no typed-in snapshot counts", () => {
    const page = readFileSync(join(root, "src/app/(site)/health/page.tsx"), "utf8");
    expect(page).toContain("unreachableByReason(entries)");
    expect(page).toContain('data-testid="unreachable-reasons"');
    for (const typed of [">254<", ">186<", ">165<", ">56<", ">31<", ">32<", "31 timeout", "12 TLS", "11 DNS"]) {
      expect(page).not.toContain(typed);
    }
  });

  it("the page infers no geography from the run", () => {
    const page = readFileSync(join(root, "src/app/(site)/health/page.tsx"), "utf8");
    expect(page).not.toMatch(/Australia|South Africa|\bAU\b|\bZA\b|geograph/i);
    expect(page).toContain("runEnvironment");
  });
});
