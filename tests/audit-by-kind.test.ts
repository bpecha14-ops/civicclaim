/**
 * The December run read by question type. The run's own summary counts
 * every graded reply together. Joining each archived reply to its question
 * by scenarioId and counting it under what the question asked — an amount,
 * a deadline or the official page to file — gives the per-type figures.
 * Everything here is recomputed from the archived file; the page never
 * types these numbers, and the archive itself is never rewritten.
 */
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resultsByKind } from "@/lib/audit-baseline";
import type { AuditReport, AuditScenario } from "@/lib/audit-report";
import { RUN_QUESTION_SET_HASH } from "@/lib/audit-corrections";

const ARCHIVE = "data/audits/benefits-hallucination-2026-12.json";
/** SHA-256 of the archived run, as committed after the run. */
const ARCHIVE_SHA256 = "fde06950b867078b1eb500e2bbcc3d8b35e0e01657361205c21717c1446b1888";
/** Question id → type in the question set the run was graded against (sha256 299eb3bfd6d6…). */
const RUN_KINDS: Record<string, string> = {
  s01: "amount", s02: "deadline", s03: "deadline", s04: "amount", s05: "amount",
  s06: "amount", s07: "deadline", s08: "amount", s09: "amount", s10: "amount",
  s11: "deadline", s12: "amount", s13: "deadline", s14: "url", s15: "url",
  s16: "deadline", s17: "amount", s18: "amount", s19: "amount", s20: "deadline",
};
/** The eleven amount questions of that set. */
const AMOUNT_IDS = ["s01", "s04", "s05", "s06", "s08", "s09", "s10", "s12", "s17", "s18", "s19"];

const sha256 = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const archiveText = readFileSync(ARCHIVE, "utf8");
const report = JSON.parse(archiveText) as AuditReport;
const current = JSON.parse(readFileSync("data/audits/scenarios.json", "utf8")).scenarios as AuditScenario[];
const minimal = (kinds: Record<string, string>) =>
  Object.entries(kinds).map(([id, kind]) => ({ id, kind })) as unknown as AuditScenario[];

describe("the archived run is preserved and joined to its questions by id", () => {
  it("the archived run is byte-for-byte as committed", () => {
    expect(sha256(ARCHIVE)).toBe(ARCHIVE_SHA256);
  });

  it("the run was graded against the original question set, whose types the current set keeps", () => {
    expect(report.scenarios?.hash).toBe(RUN_QUESTION_SET_HASH);
    // every archived reply points at a question of that set
    for (const m of report.models) for (const r of m.results) expect(RUN_KINDS[r.scenarioId], `${m.model}: ${r.scenarioId}`).toBeDefined();
    // the corrections changed reference values and grading rules, never a question's type
    const currentKinds = Object.fromEntries(current.map((s) => [s.id, s.kind]));
    expect(currentKinds).toEqual(RUN_KINDS);
    expect(Object.keys(RUN_KINDS).sort()).toEqual(current.map((s) => s.id).sort());
    expect(current.filter((s) => s.kind === "amount").map((s) => s.id)).toEqual(AMOUNT_IDS);
    // and the type counts are the ones the run itself recorded
    const counted = current.reduce<Record<string, number>>((acc, s) => ({ ...acc, [s.kind]: (acc[s.kind] ?? 0) + 1 }), {});
    expect(counted).toEqual(report.scenarios?.kinds);
    expect(counted).toEqual({ amount: 11, deadline: 7, url: 2 });
  });

  it("each reply is counted under its question's type", () => {
    const { kinds, all, unknownResults } = resultsByKind(report, current);
    expect(unknownResults).toBe(0);
    expect(kinds).toEqual([
      { kind: "amount", questions: 11, attempts: 44, correct: 9, wrong: 25, notGraded: 10, graded: 34, accuracy: 26.5 },
      { kind: "deadline", questions: 7, attempts: 28, correct: 24, wrong: 3, notGraded: 1, graded: 27, accuracy: 88.9 },
      { kind: "url", questions: 2, attempts: 8, correct: 3, wrong: 2, notGraded: 3, graded: 5, accuracy: 60 },
    ]);
    expect(all).toEqual({ kind: "all", questions: 20, attempts: 80, correct: 36, wrong: 30, notGraded: 14, graded: 66, accuracy: 54.5 });
  });

  it("the join depends only on the question id and type, not on today's reference values", () => {
    // the same join, fed only the original set's id → type pairs
    expect(resultsByKind(report, minimal(RUN_KINDS)).kinds).toEqual(resultsByKind(report, current).kinds);
    const flipped = minimal({ ...RUN_KINDS, s01: "deadline" });
    const kinds = resultsByKind(report, flipped).kinds;
    expect(kinds.find((k) => k.kind === "amount")).toMatchObject({ questions: 10, attempts: 40 });
    expect(kinds.find((k) => k.kind === "deadline")).toMatchObject({ questions: 8, attempts: 32 });
    expect(resultsByKind(report, flipped).all).toEqual(resultsByKind(report, current).all);
    // a reply whose id is in no question set is reported, never dropped silently
    const orphan = { ...report, models: report.models.map((m, i) => (i === 0 ? { ...m, results: [...m.results, { ...m.results[0], scenarioId: "s99" }] } : m)) } as AuditReport;
    expect(resultsByKind(orphan, current).unknownResults).toBe(1);
    expect(resultsByKind(orphan, current).all.attempts).toBe(81);
  });

  it("the all-types row is the run's own summary; a question type is not a link verdict", () => {
    const { kinds, all } = resultsByKind(report, current);
    const s = report.summary;
    expect(all).toMatchObject({ correct: s.correct, wrong: s.wrong, graded: s.graded, accuracy: s.accuracy });
    expect(all.notGraded).toBe(s.error + s.unparsed + s.notRun);
    // the two "official link" questions have 8 replies; the link verdicts
    // cover every reply that gave a web address, a different count
    expect(kinds.find((k) => k.kind === "url")).toMatchObject({ attempts: 8, graded: 5 });
    expect(s.urlTrials).toBe(64);
    expect(s.urlTrials).not.toBe(8);
  });

  it("/audit computes the table from the archived replies and types no figure", () => {
    const page = readFileSync("src/app/(site)/audit/page.tsx", "utf8");
    expect(page).toMatch(/resultsByKind\(report, scenarios\)/);
    for (const typed of ["26.5", "88.9", "9 of 34", "24 of 27", "3 of 5", "36 of 66", "amount: 9", "deadline: 24"]) {
      expect(page.includes(typed), `page must not type "${typed}"`).toBe(false);
    }
  });
});
