"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { rateRow, FICTIONAL } from "@/lib/check-advice";
import { PENSION_CREDIT, gbp } from "@/lib/reference-values";

/**
 * YearExample — Sam's letter, on the home page.
 *
 * The approved Studio concept shows one weekly income against the
 * Pension Credit standard minimum guarantee of two tax years. Every
 * number here comes from the shared reference values and the shared
 * comparison (`rateRow`, whole pence), the same ones /check-advice and
 * the wizard use, so the page can never drift from the record. Without
 * JavaScript the current year is shown and the earlier one is stated
 * in a sentence.
 */

/** The two years the example compares: the earlier tax year and the one in force. */
const PERIODS = PENSION_CREDIT.periods.filter((period) => period.kind === "historical" || period.kind === "current");
const CURRENT = PERIODS.find((period) => period.kind === "current") ?? PERIODS[0];
const EARLIER = PERIODS.find((period) => period.kind === "historical") ?? PERIODS[PERIODS.length - 1];
/** The published table that lists both years, with its Pension Credit section. */
const BOTH_YEARS_URL = `${PENSION_CREDIT.sources[EARLIER.id]?.url ?? PENSION_CREDIT.whatYoullGetUrl}#pension-credit`;

const RELATION_KEY = { above: "site.home.example.above", below: "site.home.example.below", equal: "site.home.example.equal" } as const;

function readOnDate(iso: string, locale: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

export function YearExample() {
  const { t, locale } = useI18n();
  const [selected, setSelected] = useState<string>(CURRENT.id);
  const recordRef = useRef<HTMLDivElement>(null);
  // The year switch needs scripts; it is revealed once they run.
  useEffect(() => {
    recordRef.current?.classList.add("interactive");
  }, []);

  const period = PERIODS.find((p) => p.id === selected) ?? CURRENT;
  const row = rateRow(period, FICTIONAL.weeklyIncome);
  const earlier = rateRow(EARLIER, FICTIONAL.weeklyIncome);
  const readOn = PENSION_CREDIT.sources[period.id]?.readOn ?? PENSION_CREDIT.sources[CURRENT.id]?.readOn;

  return (
    <section className="proof" id="example" aria-label={t("site.home.example.label")}>
      <div className="explain">
        <div className="caption">{t("site.home.example.caption")}</div>
        <h2>
          {t("site.home.example.title.0")}
          <br />
          {t("site.home.example.title.1")}
        </h2>
        <p>{t("site.home.example.lead1")}</p>
        <p>{t("site.home.example.lead2")}</p>
        <Link href="/check-advice" className="line" data-testid="example-check-advice">
          {t("site.home.example.link")}
        </Link>
      </div>
      <div ref={recordRef} className="record" data-testid="example-record">
        <div className="rtitle">
          <h3>Pension Credit</h3>
          <span>{t("site.home.example.weekly")}</span>
        </div>
        <fieldset className="years">
          <legend className="sr-only">{t("site.home.example.yearLabel")}</legend>
          {PERIODS.map((option) => (
            <label key={option.id}>
              <input type="radio" name="fy" value={option.id} checked={selected === option.id} onChange={() => setSelected(option.id)} />
              {option.label}
            </label>
          ))}
        </fieldset>
        <dl>
          <div>
            <dt>{t("site.home.example.income")}</dt>
            <dd>{gbp(FICTIONAL.weeklyIncome)}</dd>
          </div>
          <div>
            <dt>{t("site.home.example.rate")}</dt>
            <dd data-testid="example-rate">{gbp(row.rate)}</dd>
          </div>
        </dl>
        <div className="delta" aria-live="polite" aria-atomic="true">
          <strong data-testid="example-gap">
            {gbp(Math.abs(row.gap))} {t(RELATION_KEY[row.relation])}
          </strong>
          <span>{t("site.home.example.guarantee", { year: row.label })}</span>
        </div>
        <noscript>
          <p>
            {t("site.home.example.noScript", {
              year: earlier.label,
              rate: gbp(earlier.rate),
              gap: gbp(Math.abs(earlier.gap)),
              relation: t(RELATION_KEY[earlier.relation]),
            })}
          </p>
        </noscript>
        <p className="note">{t("site.home.example.note")}</p>
        <a className="line detailsrc" href={BOTH_YEARS_URL}>
          {t("site.home.example.compare")}
        </a>
        {readOn ? (
          <p className="readon">
            {t("site.home.example.checked", { date: readOnDate(readOn, locale) })} ·{" "}
            <a href={PENSION_CREDIT.whatYoullGetUrl}>{t("site.home.example.current")}</a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
