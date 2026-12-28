# CivicClaim

A free navigator of official benefits, compensations, tax credits, refunds
and unclaimed money. Every answer carries an official source and the date
it was last checked. No source, no result.

Live at **https://civicclaim.tech** (that domain is the primary production
URL; older deployment URLs 308-redirect to it). Status: **Live Public
Beta (v1.0)**.

An independent, free public good: people check rights, benefits,
pensions, refunds and unclaimed money in their browser — no account, no
ads, no tracking, and no language model in the matching. The public
layer is a global directory of official unclaimed-money databases: bank
deposits, pensions, tax refunds, insurance payouts, court funds and
investor balances. Importers get the same free in-browser tools for the
U.S. IEEPA tariff-refund program (post-SCOTUS, CBP CAPE), duty drawback
and B2B class-action settlements.

## What's inside

- **Two lanes, above the fold** — individuals (unclaimed property,
  pensions, tax credits, settlements — 100% private, in-browser) and
  importers (a free ACE/purchase-CSV check for IEEPA refunds, drawback
  and B2B settlements).
- **World Library** — 49 markets, 65+ official sources, every entry
  verified against the regulator's own publications (central banks,
  treasury programs, deposit insurers, securities regulators).
  OFAC-sanctioned jurisdictions are excluded by policy.
- **1-click demos for busy judges** — "Try 1-Click Sample Importer CSV
  ($123K IEEPA + Settlements)" and "Try 1-Click Personal Audit" render
  the full matching/claim output in under a second, entirely in the
  browser (also reachable directly from the homepage lanes).
- **Free scanner** — upload a purchases export (CSV/TSV) and match it
  against open class-action settlements, IEEPA tariff refunds and
  duty-drawback candidates. Parsing and matching happen entirely in
  your browser; the file is never uploaded anywhere.
- **Settlements browser** — open claims with deadlines, fund sizes and
  direct links to the court-appointed administrators.
- **IEEPA calculator** — estimate tariff-refund exposure with statutory
  interest for importers ($120K → $123,044 verified demo).
- **Open by default** — the engine, the checker, the scanner and
  calculator, the widget and the Public Directory Index (names,
  countries, summaries, official links) are free for everyone, with MIT
  code and CC BY 4.0 data. Organizations can request optional support,
  maintenance and a history of rule updates on
  [`/for-organizations`](https://civicclaim.tech/for-organizations);
  access to the checker never depends on it.
- **AI guide** — ARIA, a golden coin who roams the site as the live
  guide: she watches which section you are reading and drops contextual
  tips. Clicking ARIA opens the chat with a pre-filled question about that
  section. The chat itself lives behind a quiet AI-spark button in the
  bottom-right corner, tells you before you send that typed text goes to
  the AI provider, and answers questions about unclaimed money in any
  language. It is optional and separate from the deterministic matching,
  widget and eligibility checker. The backend is provider-neutral: any
  OpenAI-compatible endpoint (`OPENAI_API_KEY`/`OPENAI_BASE_URL`/
  `OPENAI_MODEL`); the application stores no conversation, and what the
  provider retains follows the provider's terms.
- **Languages** — the interface ships in English (source of truth) with
  a machine-translated Russian beta (labeled as such in the footer;
  other locales fall back to English per-key). The AI guide answers in
  any language you type. The i18n layer is built so adding a locale is
  a dictionary file, not a rewrite.

## Quick start

```bash
bun install                 # or: npm install
cp .env.example .env        # or create .env with DATABASE_URL
npx prisma db push          # creates the SQLite database
bun run dev                 # http://localhost:3000 (or: npm run dev:next)
```

Environment: `DATABASE_URL` (SQLite by default, any Prisma-supported
database in production).

## Verified infrastructure

Four pieces make the catalog checkable from outside. None of them calls
an LLM: the matching engine, the widget and the link check are plain code
over the same data files.

- **Source health** — [`/health`](https://civicclaim.tech/health) shows the
  last real outcome of every official link the site cites. A weekly GitHub
  Actions job (`check-sources`) requests each URL with
  `scripts/check-sources.mjs` and stores the result in
  `data/source-health.json`. A 403 or 429 from a WAF is reported as
  bot-blocked, and so is a bot-protection page served with HTTP 200 (a
  Cloudflare challenge, an Incapsula shell, a "verifying your request" notice).
  A 404 is reported as not found, a timeout as unreachable, and a page only
  counts as ok when the request really answered with content. Links that
  fail are flagged for manual re-verification; the program records themselves
  are never edited by the script.
- **Rule pack export** — `scripts/export-rules.mjs` writes the verified
  catalog to `public/data/civicclaim-rules.v1.json` together with a JSON
  Schema in `public/schemas/`. Every rule carries its official source,
  check date, amount, deadline and next step, and the file carries a SHA-256
  hash of its rules. The export is covered by CC BY 4.0. `--check` fails when
  the committed file is older than the data layer; the test suite runs it.
- **Embeddable widget** — [`/embed`](https://civicclaim.tech/embed) documents
  the widget at `/widget` and `/widget/[code]`. It renders from the bare root
  layout: no header, footer, fonts, stylesheet or AI guide.
  It sets no cookies, stores nothing, sends nothing about the visitor and
  makes no request after load. The only value read from the URL is an
  allowlisted two-letter jurisdiction code. `/widget` is the only route that
  may be framed; every other page sends `frame-ancestors 'none'`.
- **Cross-model audit** — [`/audit`](https://civicclaim.tech/audit) is an
  external evaluation, not a product feature. `scripts/run-benefits-audit.mjs`
  asks chat models on Groq the questions in `data/audits/scenarios.json` and
  grades the replies against the verified catalog records with deterministic
  string rules. The scenarios are validated fail-closed: every expected fact
  must be the record's own field and every "trap" answer must come from a
  different real record. The workflow (`run-benefits-audit`) is started by hand
  from GitHub Actions. Until a run has produced `data/audits/benefits-hallucination-<YYYY-MM>.json`,
  the page says so and shows only the deterministic catalog baseline.
  `RUN_CIVICCLAIM_AUDIT_RU.md` has the step-by-step instructions (in Russian).

## Tests

```bash
npm test                    # Vitest
```

The suite enforces the project's core promises: every program record
passes a strict schema ("no source — no result": official https source,
verified status, real check date, concrete next steps), the World Library
is sanctions-clean with ISO-correct flags, the eligibility engine's
boundaries are deterministic, the scan engine's math (including the
$120,000 → $123,044 IEEPA demo) is pinned, every count shown in
shipped copy equals the live data layer, and the public site ships no
telemetry source and no commercial copy (no analytics route, no counter
calls, no prices in the shipped text or structured data).

The infrastructure above is pinned the same way. The committed rule pack
must equal what the data layer produces today and validate against its own
schema; the link classifier must give 200, redirect, 403, 429, 404, a
Cloudflare challenge, an Incapsula shell and a timeout their own status
(checked against a local
HTTP server, no outbound network); the widget must ship no request, storage
or tracker code and only allowlisted codes; the audit scenarios must come from
real records, and `/audit` must show its pending state until a real report
exists.

## Privacy — read this first

**How the site works, honestly:**

- **World Library search** — the name you type is used only in your browser
  to personalize the on-screen checklist. It is never transmitted to our
  servers and never stored. Only the list of country codes you select is
  sent (over HTTPS) to build the checklist, and it is not stored either.
- **Eligibility check, scanner and calculator** — your answers and your
  purchases export are processed and matched entirely in your browser.
  Nothing is uploaded, and nothing about the check — not even a count —
  is recorded.
- **AI guide** — only the text you choose to type into the chat is sent
  to the configured model provider to generate a reply; nothing is
  stored. The checker, the scanner and the calculator never call a model.
- **No analytics** — the site records no page views and no usage
  counters of any kind. You can confirm this in your browser's developer
  tools: a page makes no request after it has loaded until you act.

Personal information is never sold, rented, shared, transferred or
disclosed to any third party, and is never used for advertising,
marketing or profiling. There are no trackers, no analytics pixels and
no advertising SDKs.

## Data sources

Every registry entry references an official operator (central bank,
treasurer, deposit insurer, securities regulator or court administrator).
Figures are compiled from official disclosures and major press. Where a
market has no public register yet, it is marked "researching" and points to
the responsible regulator — we never link to paid search services or
intermediaries.

## Tech

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma · SQLite.
The world registry is a single typed data module (`src/lib/world-registry.ts`)
that drives the library UI, the search API and all headline statistics.

## License

- **Code** — MIT (see [LICENSE](./LICENSE)).
- **Compiled registry & metadata** — CC BY 4.0 (see
  [DATA_LICENSE](./DATA_LICENSE)): attribution to CivicClaim, link to the
  source package. Quoted official texts remain under their sources' terms;
  program rules belong to the responsible agencies.
- **The civicclaim.tech name and brand** — not covered by either license.
