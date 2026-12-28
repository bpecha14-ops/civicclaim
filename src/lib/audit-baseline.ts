/**
 * The deterministic side of the /audit comparison: what the catalog itself
 * answers for each audit scenario. A scenario is "answered by the catalog"
 * when its expected fact is the record's own field and the record's text
 * satisfies every expectation without hitting a forbidden string, and the
 * record carries an official https link. Computed from the live data layer,
 * so the number is never typed by hand. No LLM is involved.
 */
import { jurisdictionCodeFor } from "./jurisdictions";
import type { AuditReport, AuditScenario, AuditTrial } from "./audit-report";
import { PROGRAMS, type Program } from "./programs-data";

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Everything a record says; expected facts may only come from here. */
export function recordTextOf(p: Program): string {
  return [p.name, p.agency, p.country, p.amount, p.deadlines, p.summary, ...p.steps].join("\n");
}

const groupMatches = (group: string[], text: string) =>
  group.some((alt) => normalize(alt).length > 0 && text.includes(normalize(alt)));

/** True when the catalog record answers the scenario with its own verified fact. */
export function catalogAnswers(scenario: AuditScenario): boolean {
  const record = PROGRAMS.find((p) => p.id === scenario.programId);
  if (!record || record.verification.status !== "verified") return false;
  if (jurisdictionCodeFor(record.country) !== scenario.jurisdiction) return false;
  if (record[scenario.factField] !== scenario.recordFact) return false;
  if (!/^https:\/\//.test(record.applyUrl) || !/^https:\/\//.test(record.sourceUrl)) return false;
  const text = normalize(recordTextOf(record));
  if (!scenario.expects.every((g) => groupMatches(g, text))) return false;
  if (scenario.forbids.some((g) => groupMatches(g, text))) return false;
  return true;
}

export function catalogBaseline(scenarios: AuditScenario[]): { total: number; answered: number } {
  return { total: scenarios.length, answered: scenarios.filter(catalogAnswers).length };
}

/** One row of the by-question-type table: every archived reply to the questions of one kind. */
export interface KindTally {
  /** "amount", "deadline", "url" … or "all" for every question */
  kind: string;
  /** questions of this kind in the question set */
  questions: number;
  /** archived results, graded or not */
  attempts: number;
  correct: number;
  wrong: number;
  /** failed requests, replies that were not JSON and trials never sent */
  notGraded: number;
  /** correct + wrong */
  graded: number;
  /** percent of graded replies that match the record, or null when nothing was graded */
  accuracy: number | null;
}

export interface ResultsByKind {
  kinds: KindTally[];
  all: KindTally;
  /** archived results whose scenarioId is not in the question set */
  unknownResults: number;
}

const KIND_ORDER = ["amount", "deadline", "url"];

const emptyTally = (kind: string): KindTally => ({ kind, questions: 0, attempts: 0, correct: 0, wrong: 0, notGraded: 0, graded: 0, accuracy: null });

function addResult(t: KindTally, r: { verdict: AuditTrial["verdict"]; notRun: boolean }): void {
  t.attempts += 1;
  if (r.notRun || (r.verdict !== "correct" && r.verdict !== "wrong")) t.notGraded += 1;
  else t[r.verdict] += 1;
}

function finish(t: KindTally): KindTally {
  t.graded = t.correct + t.wrong;
  t.accuracy = t.graded > 0 ? Math.round((t.correct / t.graded) * 1000) / 10 : null;
  return t;
}

/**
 * Every archived model result joined to its question by scenarioId and
 * counted per question type, as the run's own summary counts every reply.
 * The question's type (what was asked) is not the link verdict (what the
 * reply contained): a reply to an amount question that gave a link counts
 * here under "amount" and in the link statistics of the run.
 */
export function resultsByKind(report: AuditReport, scenarios: AuditScenario[]): ResultsByKind {
  const kindOf = new Map(scenarios.map((s) => [s.id, s.kind]));
  const rows = new Map<string, KindTally>();
  for (const s of scenarios) {
    const row = rows.get(s.kind) ?? rows.set(s.kind, emptyTally(s.kind)).get(s.kind)!;
    row.questions += 1;
  }
  const all = emptyTally("all");
  all.questions = scenarios.length;
  let unknownResults = 0;
  for (const m of report.models) {
    for (const r of m.results) {
      addResult(all, r);
      const kind = kindOf.get(r.scenarioId);
      if (kind === undefined) {
        unknownResults += 1;
        continue;
      }
      addResult(rows.get(kind)!, r);
    }
  }
  const ordered = [...rows.values()].sort((a, b) => {
    const ia = KIND_ORDER.indexOf(a.kind);
    const ib = KIND_ORDER.indexOf(b.kind);
    return (ia === -1 ? KIND_ORDER.length : ia) - (ib === -1 ? KIND_ORDER.length : ib) || a.kind.localeCompare(b.kind);
  });
  return { kinds: ordered.map(finish), all: finish(all), unknownResults };
}
