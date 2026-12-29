"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MenuIcon, ScaleMark, CatalogIcon } from "@/components/studio/icons";
import { LanguageSwitcher } from "@/components/recovery/language-switcher";
import { useI18n } from "@/lib/i18n/context";

/**
 * CivicClaim global header, in the Studio design: the brand, the eight
 * site links, the language switcher and one outline action (browse the
 * programs). The primary call to action lives on the home page, not
 * here. On the home page the bar is white, as in the approved concept;
 * on every other page it keeps the dark surface those pages are
 * designed against.
 */

const Assistant = dynamic(() => import("../recovery/ai-assistant").then(m => m.AiAssistant), {ssr:false});

export function SiteHeader() {
  const [chat, setChat] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { t, tArr } = useI18n();
  const navLabels = tArr<string>("site.header.nav");

  const NAV = [
    { href: "/coverage#programs", label: navLabels[0] ?? "Programs" },
    { href: "/coverage", label: navLabels[1] ?? "Coverage" },
    { href: "/method", label: navLabels[2] ?? "Method" },
    { href: "/data", label: navLabels[3] ?? "Data" },
    { href: "/health", label: navLabels[4] ?? "Health" },
    { href: "/embed", label: navLabels[5] ?? "Embed" },
    { href: "/audit", label: navLabels[6] ?? "Audit" },
    { href: "/about", label: navLabels[7] ?? "About" },
  ];
  const light = pathname === "/";
  const sections = tArr<string>("site.header.sections");
  const items = light ? ["example","how","data","faq"].map((id,i)=>({href:"#"+id,label:sections[i]})) : NAV;
  const browse = t("site.header.cta");

  return (
    <>
    <header className={`site-header no-print${light ? "" : " site-header--dark"}`} data-testid="site-header">
      <a className="skip-link" href="#content">
        {t("site.header.skip")}
      </a>
      <div className="site-header__bar">
        <Link href="/" className="brand" aria-label={t("site.header.home")}>
          <ScaleMark />
          CivicClaim
        </Link>

        <nav className="site-nav" aria-label={t("site.header.navLabel")}>
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="text-sm transition-colors"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="site-header__tools">
          <LanguageSwitcher />
          <Link href="/coverage#programs" className="browse" aria-label={browse} data-testid="header-browse">
            <CatalogIcon />
            {browse}
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button type="button" className="menu-trigger" aria-label={t("site.header.menu")}>
                <MenuIcon />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className={`site-menu w-72 border-cf-line ${light ? "bg-white text-zinc-900" : "site-menu--dark bg-cf-base/95 text-zinc-100"} backdrop-blur-md`}
            >
              <SheetTitle className="sr-only">{t("site.header.menu")}</SheetTitle>
              <nav className="mt-2 flex flex-col gap-1" aria-label={t("site.header.mobileNavLabel")}>
                {NAV.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                ))}
              </nav>
              {pathname !== "/check-advice" && <button type="button" className="mt-4 w-full rounded-lg border p-3 text-left font-bold" onClick={()=>{setOpen(false);setChat(true)}}>ARIA · {t("assistant.openChat")}</button>}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
    {chat && <Assistant onDismiss={()=>setChat(false)} />}
    </>
  );
}
