/**
 * CivicClaim — reference values that more than one surface shows.
 *
 * The wizard card, the JSON export, the widget, the print view and
 * /check-advice all read these objects, so a rate is typed once. Every
 * entry names the official page it was read on and the date it was read;
 * an effective period (the tax or benefit year a rate applies to) is
 * always stored separately from that verification date.
 *
 * Most pages were opened on REFERENCE_READ_ON; a page read later carries
 * its own readOn date. Pages that could not be opened are not described
 * here. A record built on such a page is marked "needs-review" in the
 * data layer instead of being typed as a fact.
 */

export type RateKind = "historical" | "current" | "proposed";

export interface PeriodRate {
  /** short id used in URLs and tests, e.g. "2026-27" */
  id: string;
  /** label shown to people, e.g. "2026/27" */
  label: string;
  kind: RateKind;
  single: number;
  couple: number;
}

export interface ReferenceSource {
  title: string;
  url: string;
  /** ISO date the page was opened and the value read */
  readOn: string;
}

/** The date every page cited in this module was opened and read. */
export const REFERENCE_READ_ON = "2026-12-26";

const PC_2026_27: ReferenceSource = {
  title: "GOV.UK — Benefit and pension rates 2026 to 2027",
  url: "https://www.gov.uk/government/publications/benefit-and-pension-rates-2026-to-2027/proposed-benefit-and-pension-rates-2026-to-2027",
  readOn: REFERENCE_READ_ON,
};

const PC_2027_28: ReferenceSource = {
  title: "GOV.UK — Proposed benefit and pension rates 2027 to 2028",
  url: "https://www.gov.uk/government/publications/benefit-and-pension-rates-2027-to-2028/proposed-benefit-and-pension-rates-2027-to-2028",
  readOn: REFERENCE_READ_ON,
};

const FCAC_UNCLAIMED: ReferenceSource = {
  title: "Financial Consumer Agency of Canada — Unclaimed bank balances",
  url: "https://www.canada.ca/en/financial-consumer-agency/services/banking/unclaimed-balances.html",
  readOn: REFERENCE_READ_ON,
};

const IRS_EITC_TABLES: ReferenceSource = {
  title: "IRS — Earned Income and Earned Income Tax Credit (EITC) tables",
  url: "https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit/earned-income-and-earned-income-tax-credit-eitc-tables",
  readOn: REFERENCE_READ_ON,
};

const CRA_CCB_AMOUNTS: ReferenceSource = {
  title: "Canada Revenue Agency — Canada child benefit: how much you can get",
  url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit/how-much.html",
  readOn: REFERENCE_READ_ON,
};

const ESDC_GIS: ReferenceSource = {
  title: "Employment and Social Development Canada — Guaranteed Income Supplement",
  url: "https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/guaranteed-income-supplement.html",
  readOn: REFERENCE_READ_ON,
};

const PIB_PMKISAN_23: ReferenceSource = {
  title: "Press Information Bureau — 23rd instalment of PM-KISAN (20 June 2026)",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2275744",
  readOn: REFERENCE_READ_ON,
};

const PIB_PMKISAN_24: ReferenceSource = {
  title: "Press Information Bureau — 24th instalment of PM-KISAN (30 October 2026)",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2330414",
  readOn: REFERENCE_READ_ON,
};

const PIB_VBG_FAQ: ReferenceSource = {
  title: "Press Information Bureau — Viksit Bharat-G RAM G Act, 2025: frequently asked questions (11 May 2026)",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259712",
  readOn: REFERENCE_READ_ON,
};

const PIB_VBG_RELEASE: ReferenceSource = {
  title: "Press Information Bureau — Employment guarantee and livelihood support under VB-G RAM G (31 July 2026)",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2292527",
  readOn: REFERENCE_READ_ON,
};

const PC_WHAT_YOULL_GET: ReferenceSource = {
  title: "GOV.UK — Pension Credit: What you'll get",
  url: "https://www.gov.uk/pension-credit/what-youll-get",
  readOn: REFERENCE_READ_ON,
};

const BA_KINDERGELD_2026: ReferenceSource = {
  title: "Bundesagentur für Arbeit — Kindergeld steigt 2026: Kein neuer Antrag notwendig (5 January 2026)",
  url: "https://www.arbeitsagentur.de/news/kindergeld-steigt-2026",
  readOn: "2026-12-28",
};

/**
 * Kindergeld per child per month. The Federal Employment Agency page
 * states the increase of €4 to €259 a month from January 2026; the €255
 * it replaces is the 2025 rate.
 */
export const KINDERGELD = {
  programId: "de-kindergeld",
  monthFrom2026: 259,
  month2025: 255,
  /** ISO date the higher amount applies from */
  appliesFrom: "2026-01-01",
  source: BA_KINDERGELD_2026,
};

/** Pension Credit standard minimum guarantee, pounds per week. */
export const PENSION_CREDIT = {
  programId: "uk-pension-credit",
  applyUrl: "https://www.gov.uk/pension-credit/how-to-claim",
  overviewUrl: "https://www.gov.uk/pension-credit",
  whatYoullGetUrl: PC_WHAT_YOULL_GET.url,
  eligibilityUrl: "https://www.gov.uk/pension-credit/eligibility",
  periods: [
    { id: "2025-26", label: "2025/26", kind: "historical", single: 227.1, couple: 346.6 },
    { id: "2026-27", label: "2026/27", kind: "current", single: 238, couple: 363.25 },
    { id: "2027-28", label: "2027/28", kind: "proposed", single: 247.3, couple: 377.4 },
  ] as PeriodRate[],
  sources: { "2025-26": PC_2026_27, "2026-27": PC_WHAT_YOULL_GET, "2027-28": PC_2027_28 } as Record<string, ReferenceSource>,
  /** Weekly amounts GOV.UK lists on top of the standard amount for certain responsibilities and costs (read on whatYoullGetUrl). */
  extras: { severeDisability: 86.05, caringForAnotherAdult: 48.15, perChild: 69.98 },
  extrasSource: PC_WHAT_YOULL_GET,
};

/** Bank of Canada unclaimed balances: how long the Bank holds a balance after a financial institution transfers it. */
export const UNCLAIMED_BALANCES = {
  programId: "ca-unclaimed",
  /** balances strictly below this amount are held 30 years, this amount and above 100 years */
  threshold: 1000,
  belowYears: 30,
  atOrAboveYears: 100,
  /** a balance is treated as unclaimed after this many years without use, before the transfer */
  unusedYears: 10,
  searchUrl: "https://www.unclaimedproperties.bankofcanada.ca/app/claim-search",
  source: FCAC_UNCLAIMED,
};

/** Earned Income Tax Credit, largest credit by number of qualifying children, tax year 2024, US dollars. */
export const EITC_2024 = {
  programId: "us-eitc",
  taxYear: 2024,
  maxByChildren: { none: 632, one: 4213, two: 6960, threeOrMore: 7830 },
  qualifyingChildRulesUrl:
    "https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit/qualifying-child-rules",
  source: IRS_EITC_TABLES,
};

/** Canada Child Benefit maximum amounts for the July 2026 to June 2027 payment period. */
export const CCB = {
  programId: "ca-ccb",
  periodLabel: "July 2026 to June 2027",
  under6: { year: 8157, month: 679.75 },
  aged6to17: { year: 6883, month: 573.58 },
  /** the benefit starts to decrease above this adjusted family net income */
  reductionAbove: 38237,
  source: CRA_CCB_AMOUNTS,
};

/** Guaranteed Income Supplement monthly maxima as published on the official page. */
export const GIS = {
  programId: "ca-gis",
  singleMonth: 1138.9,
  /** each recipient, when their spouse or common-law partner receives the full OAS pension */
  coupleEachMonth: 685.56,
  /** date the page carrying these amounts was last modified */
  publishedOn: "2026-12-21",
  source: ESDC_GIS,
};

/** PM-KISAN income support per eligible farmer family. */
export const PM_KISAN = {
  programId: "in-pm-kisan",
  annual: 6000,
  instalments: 3,
  instalment: 2000,
  /** instalments whose release the cited official pages record */
  released: [
    { number: 23, on: "20 June 2026", source: PIB_PMKISAN_23 },
    { number: 24, on: "30 October 2026", source: PIB_PMKISAN_24 },
  ],
  sources: [PIB_PMKISAN_23, PIB_PMKISAN_24],
};

/** India's statutory rural employment guarantee since 1 July 2026. */
export const RURAL_EMPLOYMENT = {
  programId: "in-mgnrega",
  shortName: "VB-G RAM G",
  fullName: "Viksit Bharat–Guarantee for Rozgar and Ajeevika Mission (Gramin)",
  actName: "Viksit Bharat-G RAM G Act, 2025",
  /** the scheme the Act replaced */
  replacedName: "MGNREGA",
  previousDays: 100,
  days: 125,
  /** ISO date the Act came into force and MGNREGA was repealed */
  inForceOn: "2026-07-01",
  /** employment must be provided within this many days of the application */
  workWithinDays: 15,
  source: PIB_VBG_FAQ,
  commencementSource: PIB_VBG_RELEASE,
};

export function gbp(value: number): string {
  return `£${value.toFixed(2)}`;
}

function grouped(value: number): string {
  const [whole, fraction] = value.toFixed(2).split(".");
  const digits = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === "00" ? digits : `${digits}.${fraction}`;
}

export function cad(value: number): string {
  return `C$${grouped(value)}`;
}

export function usd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

/** The canonical one-line Pension Credit amount, used by every surface. */
export function pensionCreditAmount(): string {
  const now = PENSION_CREDIT.periods.find((p) => p.kind === "current")!;
  const before = PENSION_CREDIT.periods.find((p) => p.id === "2025-26")!;
  const proposed = PENSION_CREDIT.periods.find((p) => p.kind === "proposed")!;
  return (
    `Standard minimum guarantee ${gbp(now.single)}/week single, ${gbp(now.couple)}/week couple (${now.label}). ` +
    `${before.label}: ${gbp(before.single)} single, ${gbp(before.couple)} couple. ` +
    `${proposed.label} proposed: ${gbp(proposed.single)} single, ${gbp(proposed.couple)} couple - not in force.`
  );
}

/** The canonical Bank of Canada holding rule, used by every surface. */
export function unclaimedBalanceDeadlines(): string {
  const u = UNCLAIMED_BALANCES;
  return (
    "The Bank of Canada holds a balance under " +
    `C$${u.threshold.toLocaleString("en-US")} for ${u.belowYears} years and a balance of ` +
    `C$${u.threshold.toLocaleString("en-US")} or more for ${u.atOrAboveYears} years, counted from the transfer. ` +
    "The holding period is not an entitlement: you must still prove the balance is yours."
  );
}

/** Which holding periods apply to a balance amount; null = unknown, so both branches apply. */
export function holdingYears(
  amount: number | null,
): { branch: "below" | "at-or-above" | "unknown"; years: number[] } {
  const u = UNCLAIMED_BALANCES;
  if (amount === null || Number.isNaN(amount)) return { branch: "unknown", years: [u.belowYears, u.atOrAboveYears] };
  if (amount < u.threshold) return { branch: "below", years: [u.belowYears] };
  return { branch: "at-or-above", years: [u.atOrAboveYears] };
}

export function eitcAmount(): string {
  const m = EITC_2024.maxByChildren;
  return (
    `Up to ${usd(m.threeOrMore)} with 3 or more qualifying children, ${usd(m.two)} with 2, ` +
    `${usd(m.one)} with 1 or ${usd(m.none)} with none (tax year ${EITC_2024.taxYear})`
  );
}

export function ccbAmount(): string {
  return (
    `Up to ${cad(CCB.under6.month)}/month per child under 6 (${cad(CCB.under6.year)} a year) and ` +
    `${cad(CCB.aged6to17.month)}/month per child aged 6 to 17 (${cad(CCB.aged6to17.year)} a year) ` +
    `from ${CCB.periodLabel}; the amount decreases as adjusted family net income rises above ${cad(CCB.reductionAbove)}`
  );
}

/** Both periods remain explicit on printouts, downloads and tabs kept open over New Year.
 * Source: OAS_TABLE, January–March table read 2026-12-29. Thresholds are annual and exclusive. */
const pensionQuarters = [
  { label: "Oct–Dec 2026 (Q4 2026)", oas: 762.50, high: GIS.singleMonth, low: GIS.coupleEachMonth,
    single: 23112, neither: 55392, full: 30528, allowance: 42768 },
  { label: "Jan–Mar 2027 (Q1 2027)", oas: 765.55, high: 1143.46, low: 688.30,
    single: 23208, neither: 55632, full: 30672, allowance: 42960 },
] as const;

export function gisAmount(): string {
  return pensionQuarters.map(q =>
    `${q.label}: up to ${cad(q.high)}/month if single, widowed or divorced (annual income under ${cad(q.single)}) or if your partner gets neither OAS nor the Allowance (combined under ${cad(q.neither)}). ` +
    `Up to ${cad(q.low)}/month if your partner gets full OAS (combined under ${cad(q.full)}) or the Allowance (combined under ${cad(q.allowance)}).`
  ).join(" ");
}

/** The canonical one-line Kindergeld amount: the rate in force and the 2025 rate it replaced. */
export function kindergeldAmount(): string {
  return (
    `€${KINDERGELD.monthFrom2026} per child per month from 1 January 2026; ` +
    `€${KINDERGELD.month2025} per child per month in 2025`
  );
}

function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

export function pmKisanDeadlines(): string {
  const released = PM_KISAN.released.map((r) => `the ${ordinal(r.number)} on ${r.on}`).join(" and ");
  return (
    `Three installments of ₹${PM_KISAN.instalment.toLocaleString("en-US")} a year; ` +
    `${released} according to the Press Information Bureau`
  );
}

export function ruralEmploymentAmount(): string {
  const r = RURAL_EMPLOYMENT;
  return (
    `${r.days} days of guaranteed wage employment per rural household per financial year, ` +
    `paid at the wage rate notified for your state (in force since 1 July 2026)`
  );
}

export function ruralEmploymentDeadlines(): string {
  const r = RURAL_EMPLOYMENT;
  return (
    "Register for a Gramin Rozgar Guarantee Card at your Gram Panchayat at any time; " +
    `work must be provided within ${r.workWithinDays} days of the application, or an unemployment allowance is payable`
  );
}

/** Period-labelled amounts deliberately survive a tab staying open across New Year. */
export const OAS_TABLE = "https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/payments.html";
export const PERIOD_AMOUNTS = {
  "ca-oas": "Age 65–74. " + pensionQuarters.map(q => `${q.label}: up to ${cad(q.oas)}/month.`).join(" ") +
    " Residence and income affect the payment. Check the official table for later quarters.",
  "ca-dtc": "2026 base amount C$10,341. Non-refundable federal tax reduction up to C$1,448, limited by tax payable. No cash payout.",
  "ca-cwb": "Tax year 2025: maximum basic benefit C$1,633 for a single individual. Income limits apply. Amounts vary in Alberta, Quebec and Nunavut.",
  "us-ssi": "Federal monthly maximum for an individual by benefit month: $994 in 2026 and $1,029 in 2027. Income can reduce the payment. State supplements are separate.",
} as const;
export const AIR_BANDS = [
  { maxKm: 1500, amount: 250 }, { maxKm: 3500, amount: 400 }, { amount: 600 }
] as const;
/** Indicative base tier only. Apply scope and disruption exceptions first. */
export function flightTier(km: number, intraEU: boolean) {
  if (!Number.isFinite(km) || km <= 0) return null;
  return AIR_BANDS[km <= AIR_BANDS[0].maxKm ? 0 : intraEU || km <= AIR_BANDS[1].maxKm ? 1 : 2].amount;
}
export const NOTICE = { long: 14, short: 7 } as const;
export function cancellationNoticeExemption(days: number, reroute?: { earlyHours:number, lateHours:number }) {
  if (days >= NOTICE.long) return true;
  if (!reroute) return false;
  const mid = days >= NOTICE.short;
  return reroute.earlyHours <= (mid ? 2 : 1) && reroute.lateHours < (mid ? 4 : 2);
}
export const airAmount = "If covered and eligible: €250 up to 1,500 km inclusive. €400 for intra-EU journeys over 1,500 km and other journeys over 1,500 through 3,500 km. €600 for other journeys over 3,500 km. Qualifying rerouting may halve compensation.";
