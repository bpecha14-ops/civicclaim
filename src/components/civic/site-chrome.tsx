import { Toaster } from "@/components/ui/toaster";
import { I18nProvider } from "@/lib/i18n/context";
import { AmbientBackground } from "@/components/civic/ambient-background";
import { InteractionFX } from "@/components/cursor/interaction-fx";
import { SiteHeader } from "@/components/civic/site-header";
import { SiteFooter } from "@/components/civic/site-footer";
import { AiGuide } from "@/components/recovery/ai-guide";
import { LazyAiAssistant } from "@/components/recovery/lazy-mounts";
import { orgJsonLd } from "@/lib/organization-jsonld";

/**
 * The public site chrome — header, footer, living backdrop, the AI guide
 * and the toaster. It is shared by the `(site)` route group and by the
 * root 404 page, so every page that is part of the public site looks the
 * same, while standalone routes such as `/widget` render from the bare
 * root layout with none of this mounted.
 *
 * The site sends no pageview or action telemetry: nothing here reports
 * a visit anywhere, and no request is made on load.
 */

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      {/* Escape `<` so no `</script>` sequence can ever break out of the tag. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* Living backdrop — shared by every page (aria-hidden). */}
      <AmbientBackground />
      {/* Cursor glow + panel tilt engine (pointer-only, aria-hidden). */}
      <InteractionFX />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader />
        <main id="content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </div>
      {/* ARIA — the constrained AI guide, available from any page. */}
      <AiGuide />
      <LazyAiAssistant />
      <Toaster />
    </I18nProvider>
  );
}
