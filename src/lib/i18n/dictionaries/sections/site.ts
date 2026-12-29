/**
 * CivicClaim "site" strings — global header, footer and the home page.
 * English is the source of truth; other locales fall back per-key
 * (machine translations are labeled in the footer).
 *
 * The home page follows the approved Studio concept: one personal
 * mission (check your benefits), a fictional example whose numbers come
 * from the shared reference values, the film that traces a rule, the
 * free community tools as a secondary offer, and the material anyone can
 * inspect. Importer tools stay available and are linked secondarily.
 */
const siteDict = {
  header: {
    sections: ["Try an example", "How it works", "Sources", "FAQ"],
    nav: ["Programs", "Coverage", "Method", "Data", "Health", "Embed", "Audit", "About"],
    /** the header's single outline action; the primary check lives in the hero */
    cta: "Browse programs",
    menu: "Open menu",
    home: "CivicClaim — home",
    skip: "Skip to main content",
    navLabel: "Main navigation",
    mobileNavLabel: "Mobile navigation",
  },
  footer: {
    statement: "Independent public information. CivicClaim does not provide legal advice or decide claims.",
    translatedNote:
      "Machine-translated interface — English is the source language.",
    columns: {
      checks: "Checks",
      openTools: "Open tools",
      review: "Review",
      about: "About",
    },
    checkRights: "Check my rights",
    allTools: "All tools",
    otherResources: "Other resources",
    privacy: "Privacy",
    terms: "Terms",
    report: "Report an error",
    method: "Method",
    data: "Open data",
    impact: "Impact",
    contribute: "Contribute",
    organizations: "For organizations",
    health: "Source health",
    embed: "Rule pack & widget",
    widget: "Embeddable widget",
    audit: "Archived audit",
    coverage: "Coverage",
    about: "About CivicClaim",
    checkAdvice: "Check advice",
    infoNote:
      "Information about rights, not legal advice. Every figure links to its official source and verification date.",
    credits: {
      code: "Code · MIT",
      data: "Compiled data · CC BY 4.0",
      illustrations: "AI-generated illustrations · People shown are fictional.",
      typefaces: "Typefaces Oswald and DM Sans · SIL Open Font License 1.1",
    },
  },
  home: {
    hero: {
      label: "Free benefits check",
      caption: "Free independent service · No account needed",
      /** two lines of the display headline; the closing point is the accent */
      title: ["Check your", "benefits"],
      subtitle:
        "Find out which benefits, pensions, refunds and unclaimed money you may be entitled to. See the official source and what to do next.",
      ctaPrimary: "Check my rights",
      ctaSecondary: "See an example",
      slidesLabel: "Choose an image",
      slideNames: ["Family reading a letter", "Two people reviewing a letter"],
      pause: "Pause slideshow",
      play: "Play slideshow",
    },
    trustLabel: "What CivicClaim promises",
    trust: [
      "Free to use",
      "No account needed",
      "In-browser checks",
      "No source — no result",
    ],
    example: {
      label: "Fictional example",
      caption: "Fictional example · England",
      title: ["Same income.", "Different year."],
      lead1:
        "Sam, 70, lives alone in England. A letter says his weekly income of £230 is too high for Pension Credit. The letter uses a figure from the previous tax year.",
      lead2:
        "Switch the year. Sam’s income stays the same. Does the comparison still point in the same direction?",
      link: "Check both examples",
      weekly: "Weekly amounts",
      yearLabel: "Tax year",
      income: "Sam’s income",
      rate: "Single rate",
      above: "above",
      below: "below",
      equal: "equal to",
      /** {year} is the tax-year label, {relation} one of above/below/equal */
      guarantee: "the {year} standard minimum guarantee",
      noScript: "For {year} the figure was {rate}. The same income was {gap} {relation} it.",
      note: "This compares weekly income with one published figure. It cannot tell Sam whether he qualifies or how much he could receive.",
      compare: "Compare both years on GOV.UK",
      /** {date} is the day the published page was read */
      checked: "Rule checked {date}",
      current: "Current GOV.UK guidance",
    },
    bank: {
      label: "Canadian balance example",
      title: "What if the amount is unknown?",
      body: "For an old Canadian bank balance, the amount changes how long the Bank of Canada holds it after transfer. Try “Unknown” to see both possibilities. No account number needed.",
      link: "Try the Canadian example",
    },
    film: {
      label: "How the checks work",
      title: ["Trace the", "rule"],
      body: "Follow a rule from its official source to the next step. The dates and records in this film are illustrations.",
      link: "Read our method",
      chaptersLabel: "Choose a scene to pause on",
      chapters: ["Source", "Record", "Date", "Next step"],
      messages: [
        "Start with the official source.",
        "Compare it with your own records.",
        "Check when the rule applies.",
        "Review the steps for applying.",
      ],
      play: "Play film",
      pause: "Pause film",
      unavailable: "Video unavailable. You can still read our method.",
    },
    community: {
      label: "Free community resources",
      caption: "Open tools for everyone",
      title: "Help someone check.",
      body: "Walk through a fictional case with someone, embed the free program finder or reuse the public rules with attribution.",
      widget: "Get the widget",
      rules: "Rule pack",
      schema: "Schema",
      more: "Other free tools",
      moreBodyPrefix: "Importers can also use the ",
      scanner: "purchase scanner",
      moreBodyMiddle: " or find the tariff calculator in ",
      allTools: "all tools",
      moreBodySuffix: ". Check any estimate with the responsible authority.",
    },
    data: {
      label: "Open to review",
      title: ["Look behind", "the answer."],
      body: "Read the rules, check the sources or help correct a record. You can inspect the same material that powers the public tools.",
      source: "View the source code on GitHub",
      cards: [
        {
          title: "Source health",
          body: "See which links respond. A working link cannot confirm whether a rule is right.",
        },
        {
          title: "Audit & corrections",
          body: "Read the corrections to the December 2026 comparison. Its internal checks do not establish external accuracy.",
        },
        {
          title: "Rule pack & widget",
          body: "Explore the data schema, download rules or embed the program list.",
        },
        {
          title: "Report a problem",
          body: "Flag a rule, date or amount. Include a public source and leave out personal details.",
        },
      ],
    },
    faq: {
      title: "Before you start",
      items: [
        {
          q: "Is the check free?",
          a: "Yes. CivicClaim is an independent, free public good: you can use it without an account, and CivicClaim charges no fee or commission.",
        },
        {
          q: "Where do my answers go?",
          a: "The questionnaire compares your answers with rules in your browser. It does not upload your answers. An official application opens on a different website with its own privacy policy.",
        },
        {
          q: "Does AI decide which programs to show?",
          a: "No. The checker applies published rules without a language model. A separate optional chat may send messages to an external provider. Do not share personal details there.",
        },
        {
          q: "What if a rule has changed?",
          /** {report} becomes the link to the error report */
          a: "Check the official source and its effective date. You can {report} without sharing your circumstances. Only the responsible authority can decide a claim.",
        },
      ],
      reportLink: "report an error",
    },
  },
  wizardExtras: {
    introTitle: "Check what you're owed",
    neverAsk: "What we never ask",
    neverAskItems: [
      "Your name",
      "Email or phone",
      "ID numbers",
      "Income documents",
    ],
    offline: "Works offline after the page loads — answers never leave this browser.",
    start: "Start",
    print: "Print / save as PDF",
    copy: "Copy summary",
    copied: "Copied",
    legalNote: "Information, not legal advice.",
    legalHelp: "Complex case? Find free local legal help →",
    negatives:
      "Based on your answers you don't match {count} programs — see why",
    prefill: "Answer a few questions about yourself — only what the rules need.",
    checkAdvice: "Check advice you received",
    checkAdviceHint:
      "Compare a rate you were quoted with the published ones — fictional example, client-side only.",
  },
};

export default siteDict;
