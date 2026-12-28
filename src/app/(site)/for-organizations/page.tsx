import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL } from "@/lib/site";

/**
 * /for-organizations — a quiet secondary page. The checker, the widget
 * and the open data are free for everyone; an organization can ask for
 * optional support, ongoing maintenance and a history of rule updates.
 * A support request is separate from access: there is no tier, price,
 * lead form or order process here, and the only contact path is the
 * project's existing public issue tracker.
 */

export const metadata: Metadata = {
  title: "For organizations",
  description:
    "CivicClaim’s checker is always free. Organizations can request support, ongoing maintenance and a history of rule updates.",
  alternates: { canonical: "/for-organizations" },
};

const ISSUE_URL = `${REPO_URL}/issues/new`;

const USE_TODAY = [
  {
    title: "Embeddable widget",
    href: "/embed",
    note: "A static list of verified programs by jurisdiction that any site can frame. It sets no cookies, sends nothing about the visitor and makes no request after it loads.",
  },
  {
    title: "Open data",
    href: "/data",
    note: "The Public Directory Index and the versioned rule pack as CSV and JSON, with a JSON Schema, under CC BY 4.0. No key, no registration.",
  },
  {
    title: "Source health",
    href: "/health",
    note: "The last real outcome of every official link the catalog cites, refreshed weekly — so an integration can see at a glance which sources answered.",
  },
  {
    title: "Corrections and audit",
    href: "/audit#corrections",
    note: "Every correction made to a published figure, with the reason and the date, next to the cross-model audit of benefit facts.",
  },
  {
    title: "Verification method",
    href: "/method",
    note: "How a rule is checked against its official source, how long a check stays valid and what happens when a figure changes.",
  },
];

export default function ForOrganizations() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
        For organizations
      </h1>
      <p className="mt-5 leading-relaxed text-zinc-300" data-testid="org-free-sentence">
        CivicClaim’s checker is always free. Organizations can request support,
        ongoing maintenance and a history of rule updates.
      </p>
      <p className="mt-4 leading-relaxed text-zinc-400">
        CivicClaim is an independent, free public service. Libraries, legal-aid
        clinics, newsrooms, public bodies and companies can run the checker,
        embed the widget and reuse the open data at no cost — no request,
        contract or key is needed for any of it, and there is no paid tier.
      </p>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-zinc-50">What you can use today</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {USE_TODAY.map((item) => (
            <div key={item.href} className="panel-black rounded-xl p-5">
              <h3 className="text-sm font-semibold text-zinc-100">
                <Link href={item.href} className="text-cf-cyan underline decoration-dotted underline-offset-4">
                  {item.title}
                </Link>
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12" data-testid="org-support">
        <h2 className="text-xl font-bold text-zinc-50">Optional support</h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          An organization that wants help with the data, the widget or a
          specific jurisdiction can request support, ongoing maintenance and a
          history of rule updates. A support request is optional and separate
          from access: nothing on the site, in the widget or in the data
          depends on it, and there is no tier, price or service level to
          choose. Requests are made through the project’s public issue tracker
          and answered in the open, where anyone can read them.
        </p>
        <div className="mt-5 flex flex-wrap gap-4 text-sm">
          <a
            href={ISSUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg border border-zinc-700 px-4 py-2 text-zinc-200 transition-colors hover:border-cf-cyan hover:text-cf-cyan"
            data-testid="org-support-request"
          >
            Open a support request in the public issue tracker
          </a>
          <Link
            href="/data#changelog"
            className="inline-flex items-center rounded-lg border border-zinc-700 px-4 py-2 text-zinc-200 transition-colors hover:border-cf-cyan hover:text-cf-cyan"
            data-testid="org-rule-history"
          >
            See the history of rule updates
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-zinc-50">Licenses and attribution</h2>
        <ul className="panel-black mt-5 space-y-2 rounded-2xl p-5 text-sm text-zinc-300">
          <li className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cf-teal" />
            <span>
              Code — MIT License (see LICENSE in the{" "}
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="text-cf-cyan underline decoration-dotted underline-offset-4">
                public repository
              </a>
              ).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cf-teal" />
            <span>
              Data compilation and metadata — CC BY 4.0 (see DATA_LICENSE in the
              repository): attribution to CivicClaim with a link to the source
              package. Official texts remain under their sources’ terms, and
              program rules belong to the responsible agencies.
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
