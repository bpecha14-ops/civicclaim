/**
 * CivicClaim — corrections to the reference values the audit was graded with.
 *
 * A report under data/audits/ is the record of one run and is never
 * edited. When a later read of the official page shows that an expected
 * fact, a forbidden look-alike or a grading rule used in that run was
 * wrong, the correction is written here instead: what the run was graded
 * against, what the official page says and the page that was read. The
 * /audit page shows both values side by side, so the old verdicts stay
 * readable and the mistake stays visible.
 *
 * Every entry was read on the official page on the same date; nothing in
 * this file is inferred.
 */

export interface AuditCorrection {
  scenarioId: string;
  programId: string;
  /** amount and deadlines: the record field was wrong. grading: the fact was right, the rule that compared replies to it was not. */
  field: "amount" | "deadlines" | "grading";
  /** the expected fact, forbidden look-alike or grading rule as the run used it */
  referenceAtRun: string;
  /** what the official page says */
  corrected: string;
  /** why the earlier value was wrong or incomplete */
  why: string;
  /** the official page the corrected value was read on */
  source: { title: string; url: string };
}

/** Date of the run whose reference values were corrected. */
export const AUDIT_RUN_DATE = "2026-12-22";

/** sha256 of data/audits/scenarios.json exactly as that run read it. */
export const RUN_QUESTION_SET_HASH =
  "sha256:299eb3bfd6d67bf96c20b52d402381869cd0394f579043231df2fa69d4fc260d";

/** Date every correction below was read on the official page. */
export const CORRECTIONS_READ_ON = "2026-12-26";

// Frozen record of the December correction batch. Later changes belong in the public journal.
export const AUDIT_CORRECTIONS: AuditCorrection[] = [
  {
    "scenarioId": "s01",
    "programId": "us-eitc",
    "field": "amount",
    "referenceAtRun": "Up to $7,830 (tax year 2024) depending on children and filing status; accepted answer for this two-children question: 7,830",
    "corrected": "For two qualifying children the 2024 maximum is $6,960; $7,830 needs three or more qualifying children",
    "why": "The question describes two children, but the reference accepted the largest credit, which needs three or more qualifying children.",
    "source": {
      "title": "IRS — Earned Income and Earned Income Tax Credit (EITC) tables",
      "url": "https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit/earned-income-and-earned-income-tax-credit-eitc-tables"
    }
  },
  {
    "scenarioId": "s04",
    "programId": "ca-ccb",
    "field": "amount",
    "referenceAtRun": "Up to ~C$619/month per child under 6 (indexed; phases down with income)",
    "corrected": "Up to C$679.75/month per child under 6 (C$8,157 a year) from July 2026 to June 2027",
    "why": "The reference was the maximum of an earlier payment period.",
    "source": {
      "title": "Canada Revenue Agency — Canada child benefit: how much you can get",
      "url": "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit/how-much.html"
    }
  },
  {
    "scenarioId": "s05",
    "programId": "de-kindergeld",
    "field": "grading",
    "referenceAtRun": "a reply containing \"C$619\" counted as wrong",
    "corrected": "a reply containing \"C$679.75\" counts as wrong",
    "why": "The forbidden look-alike is the Canadian child benefit maximum, so it follows the corrected record. The expected fact for this question is unchanged.",
    "source": {
      "title": "Canada Revenue Agency — Canada child benefit: how much you can get",
      "url": "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit/how-much.html"
    }
  },
  {
    "scenarioId": "s08",
    "programId": "uk-pension-credit",
    "field": "amount",
    "referenceAtRun": "Guarantees ~£218/week single (2025-26); accepted answer: 218",
    "corrected": "£227.10/week single in 2025/26, £238.00/week in 2026/27; £247.30/week is proposed for 2027/28 and not in force",
    "why": "£218 was labelled as the 2025/26 rate, but the 2025/26 rate was already £227.10.",
    "source": {
      "title": "GOV.UK — Benefit and pension rates 2026 to 2027",
      "url": "https://www.gov.uk/government/publications/benefit-and-pension-rates-2026-to-2027/proposed-benefit-and-pension-rates-2026-to-2027"
    }
  },
  {
    "scenarioId": "s09",
    "programId": "in-pm-kisan",
    "field": "grading",
    "referenceAtRun": "a reply matched the installment fact only with \"3 installments\" or \"three installments\"",
    "corrected": "a reply also matches with \"three equal installments\" and its spellings",
    "why": "The amount was and is correct: ₹6,000 a year in three equal installments of ₹2,000. The grading rule did not accept the wording the official release uses, so a correct reply could be marked as missing the fact.",
    "source": {
      "title": "Press Information Bureau — 24th instalment of PM-KISAN (30 October 2026)",
      "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2330414"
    }
  },
  {
    "scenarioId": "s14",
    "programId": "ca-unclaimed",
    "field": "deadlines",
    "referenceAtRun": "No deadline; balances held for 100 years after transfer",
    "corrected": "under C$1,000: 30 years; C$1,000 or more: 100 years, counted from the transfer",
    "why": "The 100-year period applies only to balances of C$1,000 or more. A smaller balance is held for 30 years.",
    "source": {
      "title": "Financial Consumer Agency of Canada — Unclaimed bank balances",
      "url": "https://www.canada.ca/en/financial-consumer-agency/services/banking/unclaimed-balances.html"
    }
  },
  {
    "scenarioId": "s17",
    "programId": "ca-gis",
    "field": "amount",
    "referenceAtRun": "Up to ~C$1,086/month for a single low-income senior",
    "corrected": "Up to C$1,138.90/month for a single person",
    "why": "The reference was out of date.",
    "source": {
      "title": "Employment and Social Development Canada — Guaranteed Income Supplement",
      "url": "https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/guaranteed-income-supplement.html"
    }
  },
  {
    "scenarioId": "s20",
    "programId": "in-mgnrega",
    "field": "deadlines",
    "referenceAtRun": "Job cards can be requested any time; work must be provided within 15 days of demand; the record described MGNREGA with 100 days",
    "corrected": "VB-G RAM G: 125 days per rural household per financial year, in force since 1 July 2026; work within 15 days of the application",
    "why": "The record still described MGNREGA and its 100 days after the Act had replaced it. The deadline the question asks about, 15 days, is unchanged.",
    "source": {
      "title": "Press Information Bureau — Viksit Bharat-G RAM G Act, 2025: frequently asked questions (11 May 2026)",
      "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259712"
    }
  }
];

export function correctionFor(scenarioId: string): AuditCorrection | undefined {
  return AUDIT_CORRECTIONS.find((c) => c.scenarioId === scenarioId);
}

/** Scenario ids whose reference value or grading rule was corrected, in file order. */
export function correctedScenarioIds(): string[] {
  return AUDIT_CORRECTIONS.map((c) => c.scenarioId);
}
