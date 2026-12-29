/**
 * The Studio home page, pinned.
 *
 * Commit 4 replaced the home page with the approved Studio design. These
 * tests pin what must not drift afterwards:
 *
 * - the published fonts, illustrations and film are exactly the approved
 *   files, checked by SHA-256, and nothing private is published next to
 *   them (no film masters, originals, review notes, prompts or archives);
 * - both SIL Open Font License notices ship, separately, next to their
 *   fonts, and the footer links them and discloses the AI illustrations;
 * - the film is not loaded until it is needed and seeks to the four
 *   approved chapters;
 * - the first hero image is the largest-contentful paint candidate and the
 *   second scene is loaded only when it is shown;
 * - the example is computed by the repository's own comparison logic, not
 *   by a number typed into the page;
 * - the FAQ structured data carries no untranslated placeholder.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHAPTER_TIMES } from "@/components/studio/film-player";
import site from "@/lib/i18n/dictionaries/sections/site";
import { ru } from "@/lib/i18n/dictionaries/ru";

const root = process.cwd();
const read = (file: string): string => readFileSync(join(root, file), "utf8");
const sha256 = (file: string): string => createHash("sha256").update(readFileSync(join(root, file))).digest("hex");

function list(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(join(root, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) list(rel, out);
    else out.push(rel);
  }
  return out;
}

// The approved Studio files and the hashes they were reviewed under.
const APPROVED: Record<string, string> = {
  "public/fonts/oswald/Oswald_700Bold.ttf": "21843a0ccca2e97030da1330961646510ed6e9b8bb39620974c1195b9803034a",
  "public/fonts/oswald/OFL.txt": "0fd731a904b729a4e02eaf5e8ebd06783edd9abe400e8882760160230675b652",
  "public/fonts/dm/DMSans_400Regular.ttf": "20ccb90498d8ca511bb0be31a74eccd5f29fbe1161852ef72781b703929e98ec",
  "public/fonts/dm/DMSans_700Bold.ttf": "3764a2ce62fa95596c3315c1a0ca379e7cf827ed397c97fc036925b9b20b74dc",
  "public/fonts/dm/OFL.txt": "9af36190332437f5ecd09974de43c1f7c77a310a996cdd8ceb25628b458840e1",
  "public/media/family.webp": "27005351d6faa94d03613b8ba72521d9b91fdbc79749b0321ce499ac9cdabab8",
  "public/media/family-m.webp": "4873e9fc68df9dbc0ed523153fb5ccbd4683ec577e14139d7c8000c73fefeb78",
  "public/media/adviser.webp": "7971e771f91d82b42320b944c378087279a01d94a5e9e830e82091692fe127aa",
  "public/media/adviser-m.webp": "89c4cbf6afb3027ebd62439a3c01da175dcf63cb63f45e2d1c8b5d5c74fcb3b3",
  "public/media/personal.webp": "9bd812d8c5df210706d0db5817501d7ff109b98c1d1fdeda948a7427299bbfc5",
  "public/media/trace.webp": "a5f8d9cbb3c0ebf8bb873ede5c6f823f8aefe611317f244d40837af908b067a2",
  "public/media/trace.mp4": "33ba619b461039560615e58df39a4878f56545e9899c145aa6c67512b330fba6",
};

describe("the published Studio assets are the approved files", () => {
  it.each(Object.entries(APPROVED))("%s is byte-identical to the reviewed file", (file, hash) => {
    expect(sha256(file)).toBe(hash);
  });

  it("publishes exactly the approved fonts, illustrations and film", () => {
    expect(list("public/media").sort()).toEqual(
      Object.keys(APPROVED)
        .filter((f) => f.startsWith("public/media/"))
        .sort(),
    );
    expect(list("public/fonts").sort()).toEqual(
      Object.keys(APPROVED)
        .filter((f) => f.startsWith("public/fonts/"))
        .sort(),
    );
  });

  it("publishes no private working material", () => {
    const published = list("public");
    const forbidden = published.filter(
      (f) =>
        /(^|\/)(film|originals|review|prompts?|kit|studio-kit|qa)(\/|$)/i.test(f) ||
        /\.(zip|7z|tar|gz|log|psd|blend|mov|mp3|wav)$/i.test(f) ||
        /(^|\/)(prompt|EVIDENCE|CHANGES|MEDIA)[^/]*$/i.test(f),
    );
    expect(forbidden).toEqual([]);
  });
});

describe("both font licenses ship next to their fonts", () => {
  it("each notice is the SIL Open Font License 1.1 for its own typeface", () => {
    const oswald = read("public/fonts/oswald/OFL.txt");
    const dm = read("public/fonts/dm/OFL.txt");
    for (const notice of [oswald, dm]) {
      expect(notice).toContain("SIL OPEN FONT LICENSE Version 1.1");
    }
    expect(oswald).toContain("The Oswald Project Authors");
    expect(dm).toContain("The DM Sans Project Authors");
    // Two separate notices: the licenses are not merged or relabeled.
    expect(oswald).not.toBe(dm);
  });

  it("the stylesheet loads only these files, with a visible fallback while they arrive", () => {
    const css = read("src/app/studio.css");
    expect(css.match(/@font-face\s*\{/g)?.length).toBe(3);
    expect(css.match(/font-display:\s*swap;/g)?.length).toBe(3);
    const urls = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]).filter((u) => u.endsWith(".ttf"));
    expect(urls.sort()).toEqual(
      ["/fonts/oswald/Oswald_700Bold.ttf", "/fonts/dm/DMSans_400Regular.ttf", "/fonts/dm/DMSans_700Bold.ttf"].sort(),
    );
    expect(read("src/app/site-css.ts")).toContain('import "./studio.css";');
  });

  it("the footer links both notices and discloses the AI illustrations", () => {
    const footer = read("src/components/civic/site-footer.tsx");
    expect(footer).toContain('"/fonts/oswald/OFL.txt"');
    expect(footer).toContain('"/fonts/dm/OFL.txt"');
    expect(site.footer.credits.typefaces).toBe("Typefaces Oswald and DM Sans · SIL Open Font License 1.1");
    expect(site.footer.credits.illustrations).toBe("AI-generated illustrations · People shown are fictional.");
    expect(ru.site?.footer.credits.illustrations).toBe("Иллюстрации созданы ИИ · Люди на них вымышлены.");
  });
});

describe("the film is deferred and has the four approved chapters", () => {
  const player = read("src/components/studio/film-player.tsx");

  it("seeks to 2.55, 5.56, 8.75 and 11.81 seconds", () => {
    expect([...CHAPTER_TIMES]).toEqual([2.55, 5.56, 8.75, 11.81]);
    expect(player).toContain('data-testid="film-video"');
    expect(player).toContain('data-testid="film-poster"');
  });

  it("ships a poster and starts no download by itself", () => {
    const video = player.match(/<video[\s\S]*?\/>/)?.[0] ?? "";
    expect(video).toContain('preload="none"');
    expect(video).toContain('data-src="/media/trace.mp4"');
    expect(video).toContain("muted");
    expect(video).toContain("playsInline");
    // No `src` attribute of its own: `data-src` is read only when playing.
    expect(video).not.toMatch(/(?<![-\w])src=|autoPlay/i);
    expect(player).toContain('src="/media/trace.webp"');
    // The film's address appears only as the deferred `data-src`.
    expect(player).not.toMatch(/(?<![-\w])src="\/media\/trace\.mp4"/);
  });

  it("obeys the reduced-motion and data-saver preferences", () => {
    expect(player).toContain("prefers-reduced-motion");
    expect(player).toMatch(/connection\?\.saveData/);
  });
});

describe("the first hero image is the largest-contentful paint candidate", () => {
  const hero = read("src/components/studio/hero-stage.tsx");

  it("the first scene is in the markup with a mobile variant; the second waits", () => {
    const first = hero.match(/<img[\s\S]*?\/>/)?.[0] ?? "";
    expect(first).toContain('src="/media/family.webp"');
    expect(hero).toContain('<source media="(max-width: 700px), (max-width: 1024px) and (max-resolution: 1dppx)" srcSet="/media/family-m.webp"');
    expect(hero).not.toContain("devicePixelRatio");
    expect(first).toContain('fetchPriority="high"');
    expect(hero).toContain('data-file="adviser"');
    // Only the first scene has a static source.
    expect(hero.match(/src="\/media\//g)?.length).toBe(1);
    expect(hero).not.toMatch(/loading="lazy"/);
  });

  it("rotates every 7.4 seconds unless paused, and stops for reduced motion", () => {
    expect(hero).toContain("const ROTATE_MS = 7400;");
    expect(hero).toContain("prefers-reduced-motion");
    expect(hero).toContain("touchstart");
    expect(hero).toContain("focusin");
  });
});

describe("the example is computed, not typed in", () => {
  const example = read("src/components/studio/year-example.tsx");

  it("uses the repository's comparison logic and reference values", () => {
    expect(example).toContain('from "@/lib/check-advice"');
    expect(example).toContain('from "@/lib/reference-values"');
    expect(example).toMatch(/\brateRow\(/);
    expect(example).toMatch(/\bPENSION_CREDIT\b/);
    expect(example).toMatch(/\bFICTIONAL\.weeklyIncome\b/);
  });

  it("carries no hard-coded rate", () => {
    expect(example).not.toMatch(/2\d\d\.\d\d/);
    expect(example).not.toMatch(/£\s?\d/);
  });
});

describe("the FAQ structured data mirrors the visible questions", () => {
  it("writes the error-report link out as its text", () => {
    const page = read("src/app/(site)/page.tsx");
    expect(page).toContain('.replace("{report}", en.site.home.faq.reportLink)');
    const rendered = site.home.faq.items.map((item) => item.a.replace("{report}", site.home.faq.reportLink));
    expect(rendered.join("\n")).not.toContain("{report}");
    expect(rendered.some((a) => a.includes(site.home.faq.reportLink))).toBe(true);
  });
});
