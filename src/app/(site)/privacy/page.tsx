import type { Metadata } from "next";

/**
 * /privacy — plain and specific. No vague comfort: exactly what is
 * collected, what is not, and where to inspect it.
 */

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "No accounts, no analytics, no tracking cookies; answers are computed in the browser. Exactly what leaves it and what does not.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
        Privacy.
      </h1>
      <p className="mt-4 leading-relaxed text-zinc-400">
        The short version: there are no accounts, no login and no
        newsletter. Your wizard answers are computed in your browser and
        never leave it. This page is the long version.
      </p>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="text-lg font-semibold text-zinc-50">
            What we never collect
          </h2>
          <ul className="panel-black mt-4 space-y-2 rounded-2xl p-5 text-sm text-zinc-300">
            {[
              "No accounts, no login, no newsletter signup on the citizen layer.",
              "No wizard answers, ever: the eligibility engine runs in your browser; state lives in memory and is wiped on reload.",
              "No cookies, and no analytics of any kind — see the section below.",
              "No personal data in the open-data downloads.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cf-teal"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-50">
            The AI guide (ARIA)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            ARIA is an optional chat, separate from the matching engine, the
            widget and the public eligibility checker, which use no AI model
            at all. The chat runs only when you open it and press Send. The
            panel tells you before you send: the text you type, together with
            the latest messages of that conversation, is transmitted to the
            external AI provider configured for CivicClaim — an
            OpenAI-compatible endpoint, or a fallback provider in preview
            environments — to generate a reply. Do not type names, file
            numbers, account details or other personal data into the chat.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            CivicClaim&apos;s own code does not write the conversation to a
            database or a log. While a reply is generated the message text is
            held in the server&apos;s memory, together with a short-lived
            in-memory count of requests per network address that limits the
            chat to twelve requests a minute. What the provider retains is
            governed by the provider&apos;s own terms and configuration, not by
            CivicClaim. The eligibility check never sends anything: its
            answers stay in your browser and are never read by the chat. The
            only text placed into the chat for you is a fixed question about
            the section you are reading. Any machine-translated content is
            labeled as such in the interface.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-50">
            No analytics, no counters
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            The site has no analytics. Pages do not report a view, and the
            checker, the scanner, the calculator, the search and the
            downloads do not report that they were used — not even as an
            anonymous count. There are no tracking scripts, no cookies, no
            fingerprinting and no session recording. You can inspect every
            request your browser makes with its developer tools: after a
            page has loaded, the site makes none until you act, and the
            only ones it then makes are listed on this page.
          </p>
          <ul className="panel-black mt-4 space-y-2 rounded-2xl p-5 text-sm text-zinc-300">
            {[
              "World Library search: the countries you select are sent to build the checklist. The name you type stays in your browser.",
              "Eligibility check, purchase scanner and refund calculator: everything runs in your browser; no answers, files or counts are sent.",
              "Open-data downloads (JSON, CSV, schema, rule pack): plain file requests with nothing attached.",
              "AI guide: only when you choose to send a message — see the section above.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cf-teal"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-50">
            The &ldquo;Report an error&rdquo; form
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            The report form opens a draft in your own email client — what
            you send, and whether you include an email address, is your
            choice. Reports sent by email or GitHub issues are kept only
            until the error is fixed and published in the changelog; we do
            not add reporters to any list.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-zinc-50">
            Organizations
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            There is no signup or lead form. An organization that asks for
            optional support does so through the public repository issues
            or the report address above, and that correspondence is kept
            for the duration of the conversation. Nothing about how you
            use the checker is sold, shared or used for outreach — see the
            terms.
          </p>
        </section>
      </div>
    </div>
  );
}
