"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { CivicModules } from "./civic-modules";
import { InView } from "./in-view";

/**
 * The toolkit page body: every interactive form of CivicClaim, all free.
 *
 * The three citizen modules (search → wizard → claim assistant) mount
 * immediately — they are the reason visitors come here. The free
 * importer tools below are code-split and mount when scrolled near, so
 * the page stays responsive no matter how far it stretches.
 */

function ChunkPlaceholder({ minHeight }: { minHeight: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden bg-cf-deep/70"
      style={{ minHeight }}
    >
      <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-transparent via-amber-400/[0.03] to-transparent" />
    </div>
  );
}

const Scanner = dynamic(() => import("./scanner").then((m) => ({ default: m.Scanner })), {
  ssr: false,
  loading: () => <ChunkPlaceholder minHeight={760} />,
});

const SettlementsBrowser = dynamic(
  () => import("./settlements-browser").then((m) => ({ default: m.SettlementsBrowser })),
  { ssr: false, loading: () => <ChunkPlaceholder minHeight={640} /> },
);

const TariffCalculator = dynamic(
  () => import("./tariff-calculator").then((m) => ({ default: m.TariffCalculator })),
  { ssr: false, loading: () => <ChunkPlaceholder minHeight={620} /> },
);

export function ToolsPage() {
  // A #hash on /tools names a section that can still be a short
  // placeholder at first paint. When the real section mounts, the page
  // grows and the browser's own scroll ends above the target, so a link
  // such as /tools#ieepa showed the settlements instead. Until the
  // sections have settled, the target is scrolled back into view; the
  // first touch, wheel or key press ends the correction so it never
  // fights the visitor.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const started = Date.now();
    let stopped = false;
    const stop = () => {
      stopped = true;
    };
    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    for (const name of events) window.addEventListener(name, stop, { passive: true });
    const keep = () => {
      if (stopped || Date.now() - started > 4000) {
        observer.disconnect();
        return;
      }
      const el = document.getElementById(id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (rect.top < margin - 4 || rect.top > window.innerHeight * 0.5) {
        el.scrollIntoView({ block: "start" });
      }
    };
    const observer = new ResizeObserver(keep);
    observer.observe(document.body);
    const timer = window.setTimeout(keep, 50);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      for (const name of events) window.removeEventListener(name, stop);
    };
  }, []);

  return (
    <>
      {/* Citizen layer — mounts immediately */}
      <CivicModules />

      {/* Free importer tools — mount on approach; the placeholder keeps
          the anchor target so #hash links work */}
      <InView minHeight={760} id="scanner">
        <Scanner />
      </InView>
      <InView minHeight={640} id="settlements">
        <SettlementsBrowser />
      </InView>
      <InView minHeight={620} id="ieepa">
        <TariffCalculator />
      </InView>
    </>
  );
}
