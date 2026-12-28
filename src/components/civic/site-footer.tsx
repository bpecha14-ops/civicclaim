"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { REPO_URL } from "@/lib/site";
import { ScaleMark } from "@/components/studio/icons";

/**
 * CivicClaim global footer, in the Studio design: the brand and what the
 * service is (and is not), four groups of links, and the credits — the
 * code license, the data license, the typeface licenses and the notice
 * that the illustrations are AI-generated and show fictional people.
 * Every link the footer has carried is still here, including the single
 * quiet link to /for-organizations.
 */

const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;
const DATA_LICENSE_URL = `${REPO_URL}/blob/main/DATA_LICENSE`;
const OSWALD_OFL_URL = "/fonts/oswald/OFL.txt";
const DM_OFL_URL = "/fonts/dm/OFL.txt";

export function SiteFooter() {
  const { locale, t } = useI18n();

  return (
    <footer className="site-footer no-print" data-testid="site-footer">
      <div className="site-footer__grid">
        <div className="site-footer__about">
          <Link href="/" className="brand" aria-label={t("site.header.home")}>
            <ScaleMark />
            CivicClaim
          </Link>
          <p>{t("site.footer.statement")}</p>
          {locale !== "en" && <p className="font-mono text-[11px]">{t("site.footer.translatedNote")}</p>}
        </div>

        <nav aria-label={t("site.footer.columns.checks")}>
          <b>{t("site.footer.columns.checks")}</b>
          <Link href="/tools#eligibility" data-testid="footer-check-rights">
            {t("site.footer.checkRights")}
          </Link>
          <Link href="/check-advice" data-testid="footer-check-advice">
            {t("site.footer.checkAdvice")}
          </Link>
          <Link href="/tools">{t("site.footer.allTools")}</Link>
        </nav>

        <nav aria-label={t("site.footer.columns.openTools")}>
          <b>{t("site.footer.columns.openTools")}</b>
          <Link href="/embed">{t("site.footer.embed")}</Link>
          <Link href="/widget">{t("site.footer.widget")}</Link>
          <Link href="/#organizations">{t("site.footer.otherResources")}</Link>
          <Link href="/contribute">{t("site.footer.contribute")}</Link>
          <Link href="/for-organizations" data-testid="footer-for-organizations">
            {t("site.footer.organizations")}
          </Link>
        </nav>

        <nav aria-label={t("site.footer.columns.review")}>
          <b>{t("site.footer.columns.review")}</b>
          <Link href="/method">{t("site.footer.method")}</Link>
          <Link href="/data">{t("site.footer.data")}</Link>
          <Link href="/health">{t("site.footer.health")}</Link>
          <Link href="/audit">{t("site.footer.audit")}</Link>
          <Link
            href="/contribute#report"
            className="inline-flex items-center gap-1.5"
          >
            {t("site.footer.report")}
          </Link>
        </nav>

        <nav aria-label={t("site.footer.columns.about")}>
          <b>{t("site.footer.columns.about")}</b>
          <Link href="/about">{t("site.footer.about")}</Link>
          <Link href="/coverage">{t("site.footer.coverage")}</Link>
          <Link href="/impact">{t("site.footer.impact")}</Link>
          <Link href="/privacy">{t("site.footer.privacy")}</Link>
          <Link href="/terms">{t("site.footer.terms")}</Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="font-mono text-xs">
            github.com/bpecha14-ops/recovery-os
          </a>
        </nav>
      </div>

      <div className="site-footer__credits" data-testid="footer-credits">
        <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
          {t("site.footer.credits.code")}
        </a>
        <a href={DATA_LICENSE_URL} target="_blank" rel="noopener noreferrer">
          {t("site.footer.credits.data")}
        </a>
        <span>
          {t("site.footer.credits.typefaces")} (
          <a href={OSWALD_OFL_URL}>Oswald</a>, <a href={DM_OFL_URL}>DM Sans</a>)
        </span>
        <span>{t("site.footer.credits.illustrations")}</span>
      </div>
    </footer>
  );
}
