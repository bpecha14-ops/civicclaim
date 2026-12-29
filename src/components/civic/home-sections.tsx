"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { REPO_URL } from "@/lib/site";
import { HeroStage } from "@/components/studio/hero-stage";
import { YearExample } from "@/components/studio/year-example";
import { FilmPlayer } from "@/components/studio/film-player";
import { TrustIcon } from "@/components/studio/icons";

/**
 * CivicClaim home — the approved Studio concept, in one reading order:
 * the promise over two cinematic scenes, the trust bar, a fictional
 * example computed from the shared reference values, the Canadian
 * unknown-amount example, the four-chapter film, the free community
 * tools as a secondary offer, the material anyone can inspect, and four
 * honest questions. One primary action (check your rights); the
 * importer tools stay available behind a disclosure and on /tools.
 * Nothing numeric is typed here: the example reads the data layer.
 */

const EVIDENCE_LINKS = [
  { href: "/health", key: 0 },
  { href: "/audit#corrections", key: 1 },
  { href: "/embed", key: 2 },
  { href: "/contribute#report", key: 3 },
] as const;

function TrustBar() {
  const { t, tArr } = useI18n();
  return (
    <ul className="trust" aria-label={t("site.home.trustLabel")} data-testid="trust-bar">
      {tArr<string>("site.home.trust").map((item, index) => (
        <li key={item}>
          <span>
            <TrustIcon index={index} />
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

function BankExample() {
  const { t } = useI18n();
  return (
    <aside className="bank" aria-label={t("site.home.bank.label")}>
      <div>
        <h3>{t("site.home.bank.title")}</h3>
        <p>{t("site.home.bank.body")}</p>
      </div>
      <Link href="/check-advice" className="line">
        {t("site.home.bank.link")}
      </Link>
    </aside>
  );
}

function Community() {
  const { t } = useI18n();
  return (
    <section id="coverage" aria-label={t("site.home.community.label")} className="reuse">
      <div className="audphoto">
        {/* fixed artwork from the approved set */}
        <img src="/media/personal.webp" width={1080} height={515} alt="" loading="lazy" />
      </div>
      <div id="organizations">
        <div className="caption">{t("site.home.community.caption")}</div>
        <h2>{t("site.home.community.title")}</h2>
        <p>{t("site.home.community.body")}</p>
        <div className="choices">
          <Link href="/embed" className="pill ink">
            {t("site.home.community.widget")}
          </Link>
          <a href="/data/civicclaim-rules.v1.json" className="line">
            {t("site.home.community.rules")}
          </a>
          <a href="/schemas/civicclaim-rules.v1.schema.json" className="line">
            {t("site.home.community.schema")}
          </a>
        </div>
        <details>
          <summary>{t("site.home.community.more")}</summary>
          <p>
            {t("site.home.community.moreBodyPrefix")}
            <Link href="/tools#scanner" className="line">
              {t("site.home.community.scanner")}
            </Link>
            {t("site.home.community.moreBodyMiddle")}
            <Link href="/tools" className="line">
              {t("site.home.community.allTools")}
            </Link>
            {t("site.home.community.moreBodySuffix")}
          </p>
        </details>
      </div>
    </section>
  );
}

function Evidence() {
  const { t, tArr } = useI18n();
  const cards = tArr<{ title: string; body: string }>("site.home.data.cards");
  return (
    <section id="data" className="data" aria-label={t("site.home.data.label")}>
      <div className="data-title">
        <div className="caption">{t("site.home.data.label")}</div>
        <h2>
          {t("site.home.data.title.0")}
          <br />
          {t("site.home.data.title.1")}
        </h2>
        <p>{t("site.home.data.body")}</p>
        <a className="line" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          {t("site.home.data.source")}
        </a>
      </div>
      <div className="directory">
        {EVIDENCE_LINKS.map(({ href, key }) => (
          <Link key={href} href={href}>
            <h3>{cards[key]?.title}</h3>
            <p>{cards[key]?.body}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CivicFaq() {
  const { t, tArr } = useI18n();
  const items = tArr<{ q: string; a: string }>("site.home.faq.items");
  const report = t("site.home.faq.reportLink");
  return (
    <section id="faq" className="faq">
      <h2>{t("site.home.faq.title")}</h2>
      <div className="answers" data-testid="home-faq">
        {items.map((item) => {
          const [before, after] = item.a.split("{report}");
          return (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>
                {before}
                {after !== undefined && (
                  <>
                    <Link href="/contribute#report">{report}</Link>
                    {after}
                  </>
                )}
              </p>
            </details>
          );
        })}
      </div>
    </section>
  );
}

export function HomeSections({pensionReady, bankReady}: {pensionReady:boolean, bankReady:boolean}) {
  return (
    <div className="studio" data-testid="studio-home">
      <HeroStage />
      <TrustBar />
      {pensionReady ? <YearExample /> : <p id="example" className="p-8">Needs review. <a className="underline" href="/health">Check sources</a></p>}
      {bankReady ? <BankExample /> : <p className="p-8">Needs review. <a className="underline" href="/health">Check sources</a></p>}
      <FilmPlayer />
      <Community />
      <Evidence />
      <CivicFaq />
    </div>
  );
}
