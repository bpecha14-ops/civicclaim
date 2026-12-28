/**
 * The optional AI guide is honest about what it is and what it sends.
 *
 * The deterministic side of CivicClaim — matching, the widget, the public
 * eligibility checker — uses no language model. The optional chat (ARIA)
 * is separate: it exists, it says before you send that typed text goes to
 * the configured external provider, and nothing is ever placed into it or
 * sent from it on a visitor's behalf. No test here sends a chat message.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { en } from "@/lib/i18n/dictionaries/en";
import { dictionaries } from "@/lib/i18n/dictionaries";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const assistant = read("src/components/recovery/ai-assistant.tsx");
const guide = read("src/components/recovery/ai-guide.tsx");
const wizard = read("src/components/recovery/eligibility-wizard.tsx");
const route = read("src/app/api/ai-chat/route.ts");
const privacy = read("src/app/(site)/privacy/page.tsx");
const audit = read("src/app/(site)/audit/page.tsx");
const envExample = read(".env.example");
const readme = read("README.md");

describe("one name for the assistant, everywhere", () => {
  it("the UI and the privacy policy call it ARIA; no earlier name is left", () => {
    for (const [name, text] of Object.entries({ assistant, guide, privacy, audit })) {
      expect(text.includes("Goldie"), name).toBe(false);
    }
    expect(privacy).toContain("The AI guide (ARIA)");
    expect(guide).toContain('t("guide.askARIA")');
    expect(guide).not.toContain("guide.askGoldie");
    expect(assistant).toContain('t("assistant.chatDialog")');
  });
});

describe("the chat says what it sends before anything is sent", () => {
  it("a disclosure sits above the input and the Send button in every language", () => {
    const disclosureAt = assistant.indexOf('t("assistant.disclosure")');
    const inputAt = assistant.indexOf("<Textarea");
    const sendAt = assistant.indexOf('aria-label={t("assistant.send")}');
    expect(disclosureAt).toBeGreaterThan(-1);
    expect(disclosureAt).toBeLessThan(inputAt);
    expect(disclosureAt).toBeLessThan(sendAt);
    // the header no longer promises a retention the project cannot verify
    expect(assistant).not.toMatch(/zero retention|zero-data-retention/i);
    expect(assistant).toContain('t("assistant.privacyTag")');
  });

  it("the disclosure names the external provider, the Send action and the exclusion of the eligibility check", () => {
    const enText = en.assistant.disclosure;
    const ruText = (dictionaries.ru as typeof en).assistant.disclosure;
    expect(enText).toMatch(/Pressing Send transmits the text you type/);
    expect(enText).toMatch(/configured external AI provider/);
    expect(enText).toMatch(/Answers from the eligibility check are never sent\./);
    expect(enText).toMatch(/Do not enter names, file numbers or other personal data\./);
    expect(ruText).toMatch(/«Отправить»/);
    expect(ruText).toMatch(/ИИ-провайдеру/);
    expect(ruText).toMatch(/Ответы проверки права никогда не отправляются\./);
    for (const tag of [en.assistant.privacyTag, (dictionaries.ru as typeof en).assistant.privacyTag]) {
      expect(tag.length).toBeGreaterThan(20);
    }
  });
});

describe("nothing is placed into the chat or sent on a visitor's behalf", () => {
  it("the only open-chat event carries a section id and a fixed dictionary question", () => {
    const dispatches = [...guide.matchAll(/dispatchEvent\(/g)];
    expect(dispatches).toHaveLength(1);
    expect(guide).toMatch(/new CustomEvent\("recoveryos:open-chat",\s*\{\s*detail:\s*\{\s*section: activeId \?\? undefined,\s*question: section \? t\(`guide\.ask\.\$\{section\.id\}`\) : undefined,/);
    // the guide never reads an answer, never stores anything and never calls the network
    expect(guide).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|localStorage\.(get|set)Item|sessionStorage/);
    for (const file of ["src/components/recovery/ai-assistant.tsx", "src/components/recovery/ai-guide.tsx", "src/components/recovery/eligibility-wizard.tsx"]) {
      expect([...read(file).matchAll(/recoveryos:open-chat/g)].length, file).toBe(file.endsWith("ai-guide.tsx") ? 1 : file.endsWith("ai-assistant.tsx") ? 2 : 0);
    }
  });

  it("opening the chat prefills a question and never sends it", () => {
    const handler = assistant.slice(assistant.indexOf("function onOpen"), assistant.indexOf('window.addEventListener("recoveryos:open-chat", onOpen);'));
    expect(handler).toContain("if (detail?.question) setInput(detail.question)");
    expect(handler).not.toMatch(/send\(|fetch\(/);
    // the request is made only from the send action, with the typed conversation
    expect([...assistant.matchAll(/fetch\("\/api\/ai-chat"/g)]).toHaveLength(1);
    expect(assistant).toMatch(/messages: next\.slice\(-12\),\s*section: sectionRef\.current \?\? undefined,\s*locale,/);
    const bodyStart = assistant.indexOf("body: JSON.stringify({");
    const body = assistant.slice(bodyStart, assistant.indexOf("locale,", bodyStart) + "locale,".length);
    expect(body).not.toMatch(/answers|profile|localStorage|sessionStorage|wizard/i);
  });

  it("the eligibility wizard never opens, addresses or embeds the chat", () => {
    for (const token of ["open-chat", "ai-chat", "AiAssistant", "AiGuide", "ARIA"]) {
      expect(wizard.includes(token), token).toBe(false);
    }
    expect(wizard).not.toMatch(/fetch\(/);
  });

  it("the server route accepts only role and content, keeps only timestamps for rate limiting and logs only a failure's type", () => {
    const schema = route.slice(route.indexOf("const MessageSchema"), route.indexOf("});", route.indexOf("const MessageSchema")));
    expect(schema).toMatch(/role: z\.enum\(\["user", "assistant"\]\)/);
    expect(schema).toMatch(/content: z\.string\(\)\.trim\(\)\.min\(1\)\.max\(4000\)/);
    expect(schema.match(/^\s*(role|content):/gm)).toHaveLength(2);
    expect(route).toMatch(/const hits = new Map<string, number\[\]>\(\)/);
    expect(route).toMatch(/console\.error\("ai-chat failed:", err instanceof Error \? err\.name : "Error"\)/);
    expect(route).not.toMatch(/console\.(log|error|warn)\([^)]*\b(req|body|messages|content)\b/);
    expect(route).not.toMatch(/prisma|writeFile|appendFile/);
  });
});

describe("the public wording matches what the code does", () => {
  it("the audit page narrows the no-LLM claim to the deterministic tools", () => {
    expect(audit).not.toMatch(/makes no LLM call anywhere|itself makes no LLM call/);
    expect(audit).toMatch(/matching engine, its widget and the public\s+eligibility checker use no language model/);
    expect(audit).toMatch(/optional AI guide \(ARIA\) is separate/);
  });

  it("no provider retention or training guarantee is made anywhere", () => {
    for (const [name, text] of Object.entries({ privacy, route, envExample, readme, assistant, audit })) {
      expect(text, name).not.toMatch(/zero-data-retention|zero retention|zero data retention/i);
      expect(text, name).not.toMatch(/not used for training/i);
    }
    expect(privacy).toMatch(/What the provider retains is\s+governed by the provider&apos;s own terms and configuration, not by\s+CivicClaim/);
    expect(privacy).toMatch(/CivicClaim&apos;s own code does not write the conversation to a\s+database or a log/);
    expect(privacy).toMatch(/twelve requests a minute/);
    expect(route).toMatch(/12 requests per minute per IP/);
  });
});
