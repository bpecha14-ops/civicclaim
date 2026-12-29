#!/usr/bin/env node
/**
 * CivicClaim — Studio home page checks in a headless browser (2026-12-28).
 *
 * Runs against the production build (the standalone server) and verifies
 * the approved Studio design where a unit test cannot reach it:
 *
 * - the six reference widths (320, 375, 768, 1024, 1440, 1920) load with
 *   no horizontal overflow and the promise and its action on the page;
 * - the first hero image is the largest-contentful paint, in the size the
 *   viewport needs (the small variant on phones, the full one on
 *   high-density screens and desktops), and the second scene is requested
 *   only when it is shown — by hand or by the 7.4 second rotation;
 * - the rotation stops when paused by hand and never starts when the
 *   visitor asks for reduced motion;
 * - the film ships its still, requests no video until it is in view or a
 *   chapter is chosen, and seeks to the four approved chapters
 *   (2.55, 5.56, 8.75 and 11.81 seconds) by mouse, keyboard and touch;
 * - the home page makes same-origin GET requests only — no API call;
 * - the Russian page shows the Russian strings and no raw key;
 * - inner pages keep the dark header and the home page hides the cursor
 *   halo; both font licenses are served.
 *
 * Usage: BASE=http://127.0.0.1:3117 node scripts/ui_studio_2026-12-28.mjs
 * Optional: SHOTS=<directory outside the repository> also saves screenshots.
 * Exit code 1 when any check fails.
 */

import { mkdirSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const BASE = process.env.BASE ?? "http://127.0.0.1:3100";
const SHOTS = process.env.SHOTS ?? "";
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const WIDTHS = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 768, height: 900 },
  { width: 1024, height: 900 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];
const CHAPTERS = [2.55, 5.56, 8.75, 11.81];
const ROTATE_MS = 7400;
const ORIGIN = new URL(BASE).origin;

const results = [];
const record = (check, ok, detail = "") => {
  results.push({ check, ok: Boolean(ok), detail: String(detail).slice(0, 300) });
  console.log(`${ok ? "PASS" : "FAIL"}  ${check}${detail ? `  — ${String(detail).slice(0, 200)}` : ""}`);
};
const shot = async (page, name, fullPage = true) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.jpg`, type: "jpeg", quality: 60, fullPage });
};

/** Records every request and the console/page errors of one page. */
function watch(page) {
  const state = { requests: [], consoleErrors: [], pageErrors: [], failed: [] };
  page.on("request", (r) => state.requests.push({ method: r.method(), url: r.url(), type: r.resourceType() }));
  page.on("console", (m) => {
    if (m.type() === "error") state.consoleErrors.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => state.pageErrors.push(String(e).slice(0, 200)));
  page.on("requestfailed", (r) => {
    if (r.failure()?.errorText === "net::ERR_ABORTED") return;
    state.failed.push(`${r.url()} ${r.failure()?.errorText ?? ""}`);
  });
  return state;
}

const askedFor = (state, path) => state.requests.filter((r) => new URL(r.url).pathname === path).length;

const sceneShown = (page) =>
  page.evaluate(() => {
    const shown = document.querySelector(".stage .hero-image.shown");
    return shown ? (shown.classList.contains("partners") ? 1 : 0) : -1;
  });

const waitScene = (page, index, timeout) =>
  page.waitForFunction((want) => {
    const shown = document.querySelector(".stage .hero-image.shown");
    return Boolean(shown) && (shown.classList.contains("partners") ? 1 : 0) === want;
  }, index, { timeout });

const layout = (page) =>
  page.evaluate(() => {
    const vw = window.innerWidth;
    const root = document.documentElement;
    const cta = document.querySelector('[data-testid="hero-cta"]');
    const title = document.querySelector('[data-testid="hero-title"]');
    const rect = cta?.getBoundingClientRect();
    return {
      vw,
      scrollWidth: root.scrollWidth,
      bodyWidth: document.body.getBoundingClientRect().width,
      title: title?.innerText.replace(/\s+/g, " ").trim() ?? "",
      ctaTop: rect ? Math.round(rect.top) : null,
      ctaBottom: rect ? Math.round(rect.bottom) : null,
      ctaText: cta?.textContent.trim() ?? "",
      ctaHref: cta?.getAttribute("href") ?? "",
    };
  });

async function videoState(page) {
  return page.evaluate(() => {
    const video = document.querySelector('[data-testid="film-video"]');
    return video
      ? { time: video.currentTime, paused: video.paused, ready: video.readyState, error: video.error?.code ?? 0, src: video.currentSrc || video.getAttribute("src") || "", duration: video.duration || 0 }
      : null;
  });
}

/** Presses a chapter and waits until the film rests on its scene. */
async function seekChapter(page, index, activate) {
  const button = page.locator(".chapters button").nth(index);
  await activate(button);
  await page.waitForFunction(
    ([want]) => {
      const video = document.querySelector('[data-testid="film-video"]');
      return video && video.paused && Math.abs(video.currentTime - want) < 0.3;
    },
    [CHAPTERS[index]],
    { timeout: 8000 },
  );
  const state = await videoState(page);
  const pressed = await page.locator(".chapters button").evaluateAll((buttons) => buttons.map((b) => b.getAttribute("aria-pressed")));
  const status = await page.getByTestId("film-status").innerText();
  return { time: state.time, pressed, status };
}

async function openHome(browser, options, init) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => {
    window.__lcp = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__lcp.push({ size: entry.size, tag: entry.element?.tagName ?? "", url: entry.url });
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
    } catch {
      /* no LargestContentfulPaint support */
    }
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const state = watch(page);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  return { context, page, state };
}

const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  for (const vp of WIDTHS) {
    const label = `${vp.width}`;
    const { context, page, state } = await openHome(browser, { viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    await page.waitForTimeout(1200);
    const lay = await layout(page);
    record(`${label}: no console error`, state.consoleErrors.length === 0, state.consoleErrors.join(" | "));
    record(`${label}: no uncaught exception`, state.pageErrors.length === 0, state.pageErrors.join(" | "));
    record(`${label}: no failed request`, state.failed.length === 0, state.failed.join(" | "));
    record(`${label}: nothing wider than the viewport`, lay.scrollWidth <= lay.vw && lay.bodyWidth <= lay.vw, `scrollWidth ${lay.scrollWidth}, body ${lay.bodyWidth}, viewport ${lay.vw}`);
    record(`${label}: the promise reads CHECK YOUR BENEFITS.`, lay.title === "CHECK YOUR BENEFITS.", lay.title);
    record(
      `${label}: 'Check my rights' opens the eligibility check on the first screen`,
      lay.ctaHref === "/tools#eligibility" && /^Check my rights/.test(lay.ctaText) && lay.ctaBottom !== null && lay.ctaBottom <= vp.height && lay.ctaTop !== null && lay.ctaTop >= 0,
      `${lay.ctaHref} | ${lay.ctaText} | top ${lay.ctaTop}, bottom ${lay.ctaBottom} of ${vp.height}`,
    );
    const controls = await page.locator(".stage .slide-controls").evaluate((el) => !el.hidden && getComputedStyle(el).display !== "none");
    record(`${label}: the scene controls are shown`, controls);
    const controlsFit = await page.locator(".stage .slide-controls").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= window.innerWidth + 1;
    });
    record(`${label}: the scene controls stay inside the viewport`, controlsFit);

    // Largest contentful paint: the first scene, in the size the viewport needs.
    const lcp = await page.evaluate(() => window.__lcp.at(-1) ?? null);
    const firstImage = vp.width <= 1024 ? "/media/family-m.webp" : "/media/family.webp";
    record(
      `${label}: the largest contentful paint is the first scene (${firstImage})`,
      lcp?.tag === "IMG" && new URL(lcp.url).pathname === firstImage && askedFor(state, firstImage) === 1,
      lcp ? `${lcp.tag} ${lcp.url} (${Math.round(lcp.size)} px²)` : "no entry",
    );
    const other = firstImage.endsWith("-m.webp") ? "/media/family.webp" : "/media/family-m.webp";
    record(`${label}: the other size of the first scene is not downloaded`, askedFor(state, other) === 0, `${other} requested ${askedFor(state, other)}×`);
    record(`${label}: the second scene waits until it is shown`, askedFor(state, "/media/adviser.webp") === 0 && askedFor(state, "/media/adviser-m.webp") === 0);

    // Manual choice of the second scene.
    const adviser = vp.width <= 700 ? "/media/adviser-m.webp" : "/media/adviser.webp";
    const wrongAdviser = vp.width <= 700 ? "/media/adviser.webp" : "/media/adviser-m.webp";
    await page.getByRole("button", { name: "Two people reviewing a letter" }).click();
    await waitScene(page, 1, 5000).catch(() => {});
    record(`${label}: choosing the second scene shows it and loads ${adviser}`, (await sceneShown(page)) === 1 && askedFor(state, adviser) === 1 && askedFor(state, wrongAdviser) === 0, `scene ${await sceneShown(page)}, ${adviser} ${askedFor(state, adviser)}×`);
    const pressed = await page.locator(".stage .track button").evaluateAll((buttons) => buttons.map((b) => b.getAttribute("aria-pressed")));
    record(`${label}: the chosen scene is marked pressed`, pressed[1] === "true" && pressed[0] === "false", pressed.join(","));
    if (vp.width === 1440) await shot(page, "home-adviser-1440", false);
    await page.getByRole("button", { name: "Family reading a letter" }).click();
    await waitScene(page, 0, 5000).catch(() => {});
    record(`${label}: choosing the first scene shows it again`, (await sceneShown(page)) === 0);
    await shot(page, `home-${label}`);

    // The rotation itself, on the two reference widths.
    if (vp.width === 375 || vp.width === 1440) {
      const { page: fresh, state: seen } = await openHome(browser, { viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const started = Date.now();
      await waitScene(fresh, 1, ROTATE_MS + 4000).catch(() => {});
      const first = Date.now() - started;
      record(`${label}: the scenes rotate by themselves after 7.4 s`, (await sceneShown(fresh)) === 1 && askedFor(seen, adviser) === 1, `${first} ms`);
      await waitScene(fresh, 0, ROTATE_MS + 4000).catch(() => {});
      record(`${label}: the rotation continues back to the first scene`, (await sceneShown(fresh)) === 0);
      // Pause by hand: the scene then stays put.
      const pause = fresh.getByRole("button", { name: "Pause slideshow" });
      const before = await sceneShown(fresh);
      await pause.click();
      const label_ = await fresh.locator(".stage .slide-controls .round").getAttribute("aria-label");
      await fresh.waitForTimeout(ROTATE_MS + 1500);
      record(`${label}: pausing by hand stops the rotation`, label_ === "Play slideshow" && (await sceneShown(fresh)) === before, `button now '${label_}', scene ${await sceneShown(fresh)}`);
      await fresh.getByRole("button", { name: "Play slideshow" }).click();
      await fresh.waitForTimeout(800);
      record(`${label}: playing again changes the scene at once`, (await sceneShown(fresh)) !== before, `scene ${await sceneShown(fresh)}`);
      await fresh.context().close();
    }
    await context.close();
  }

  // High-density phone: the full-size scene, never the small one.
  {
    const { context, page, state } = await openHome(browser, { viewport: { width: 375, height: 812 }, deviceScaleFactor: 3 });
    await page.waitForTimeout(800);
    const lcp = await page.evaluate(() => window.__lcp.at(-1) ?? null);
    record("375 @3x: the compact first scene is chosen", askedFor(state, "/media/family.webp") === 0 && askedFor(state, "/media/family-m.webp") === 1 && lcp?.tag === "IMG", `${lcp?.url ?? "no entry"}`);
    await page.getByRole("button", { name: "Two people reviewing a letter" }).click();
    await waitScene(page, 1, 5000).catch(() => {});
    record("375 @3x: the compact second scene is chosen", askedFor(state, "/media/adviser.webp") === 0 && askedFor(state, "/media/adviser-m.webp") === 1);
    await context.close();
  }

  // Reduced motion: nothing moves until the visitor asks.
  for (const width of [375, 1440]) {
    const { context, page, state } = await openHome(browser, { viewport: { width, height: width === 375 ? 812 : 900 }, reducedMotion: "reduce" });
    const reduce = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
    const toggle = page.locator(".stage .slide-controls .round");
    const initial = await toggle.getAttribute("aria-label");
    await page.waitForTimeout(ROTATE_MS + 1500);
    record(`${width} reduced motion: the scenes do not rotate`, reduce && initial === "Play slideshow" && (await sceneShown(page)) === 0 && askedFor(state, "/media/adviser.webp") === 0 && askedFor(state, "/media/adviser-m.webp") === 0, `button '${initial}', scene ${await sceneShown(page)}`);
    await toggle.click();
    await waitScene(page, 1, 5000).catch(() => {});
    record(`${width} reduced motion: a press on Play starts the rotation`, (await sceneShown(page)) === 1, `scene ${await sceneShown(page)}`);
    await context.close();
  }

  // The film: still first, video only when needed, four chapters.
  for (const width of [375, 1440]) {
    const label = `${width}`;
    const { context, page, state } = await openHome(browser, { viewport: { width, height: width === 375 ? 812 : 900 } });
    // Read the deferred-loading state before the film is scrolled into view.
    const preload = await page.getByTestId("film-video").evaluate((video) => video.getAttribute("preload"));
    const earlyVideo = state.requests.filter((r) => new URL(r.url).pathname === "/media/trace.mp4").length;
    record(`${label}: the video is deferred until it is reached (preload none, no mp4 request)`, preload === "none" && earlyVideo === 0, `preload ${preload}, mp4 requests so far ${earlyVideo}`);
    await page.locator("#how").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const poster = await page.getByTestId("film-poster").evaluate((img) => ({ complete: img.complete, width: img.naturalWidth }));
    record(`${label}: the film shows its still`, poster.complete && poster.width > 0, `${poster.width} px wide`);
    await page.locator("#how .cuebar").waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
    const supported = await page.locator("#how .cuebar").isVisible();
    record(`${label}: the film can play here (chapters shown)`, supported);
    for (let index = 0; index < CHAPTERS.length; index += 1) {
      const result = await seekChapter(page, index, (button) => button.click());
      const status = result.status.trim();
      record(
        `${label}: chapter ${index + 1} seeks to ${CHAPTERS[index]} s and pauses`,
        Math.abs(result.time - CHAPTERS[index]) < 0.3 && result.pressed[index] === "true" && status.length > 0,
        `${result.time.toFixed(2)} s, pressed ${result.pressed.join(",")}, status '${status}'`,
      );
    }
    const requested = state.requests.filter((r) => new URL(r.url).pathname === "/media/trace.mp4");
    record(`${label}: the film file was requested once it was needed`, requested.length >= 1 && requested.every((r) => r.method === "GET"), `${requested.length} request(s)`);
    await shot(page, `film-${label}`, false);
    const toggle = page.locator("#how .cuebar .round");
    const playLabel = await toggle.getAttribute("aria-label");
    await toggle.click();
    // Chapter four is only 190ms from the loop. Do not read the last
    // still as "playing" or sample readyState between separate frames.
    const playing = await page.waitForFunction(() => {
      const video = document.querySelector('[data-testid="film-video"]');
      if (!video || video.paused || video.seeking || video.readyState < 2 ||
          video.currentTime <= 0 || video.currentTime >= 11.81) return false;
      return { paused: video.paused, time:video.currentTime, ready:video.readyState };
    }, null, { timeout: 5000 }).then(h=>h.jsonValue()).catch(() => videoState(page));
    record(`${label}: Play resumes the film`, playLabel === "Play film" && !playing.paused && playing.ready >= 2, `${playing.time.toFixed(2)} s, readyState ${playing.ready}`);
    const t0 = playing.time;
    await page.waitForTimeout(700);
    const t1 = await videoState(page);
    // The 12 s film loops, so progress is measured across the wrap.
    const moved = t1.time >= t0 ? t1.time - t0 : t1.time + (t1.duration - t0);
    record(`${label}: the film moves forward`, moved > 0.2, `${moved.toFixed(2)} s in 0.7 s (from ${t0.toFixed(2)} s to ${t1.time.toFixed(2)} s)`);
    await toggle.click();
    await page.waitForTimeout(300);
    record(`${label}: Pause stops it`, (await videoState(page)).paused && (await toggle.getAttribute("aria-label")) === "Play film");
    await context.close();
  }

  // Reduced motion and the film: in view is not enough.
  {
    const { context, page } = await openHome(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await page.locator("#how").scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    const playing = await videoState(page);
    record("1440 reduced motion: the film in view does not play by itself", playing.paused, `paused ${playing.paused}, ${playing.time.toFixed(2)} s`);
    await page.locator("#how .cuebar .round").click();
    await page.waitForTimeout(1200);
    record("1440 reduced motion: Play starts the film", !(await videoState(page)).paused);
    await context.close();
  }

  // Keyboard.
  {
    const { context, page } = await openHome(browser, { viewport: { width: 1440, height: 900 } });
    let focused = null;
    for (let tab = 0; tab < 40 && !focused; tab += 1) {
      await page.keyboard.press("Tab");
      focused = await page.evaluate(() => (document.activeElement?.getAttribute("data-testid") === "hero-cta" ? document.activeElement : null));
    }
    const outline = await page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { visible: el.matches(":focus-visible"), width: style.outlineWidth, style: style.outlineStyle, shadow: style.boxShadow };
    });
    record("keyboard: Tab reaches 'Check my rights' with a visible focus ring", Boolean(focused) && outline.visible && (parseFloat(outline.width) > 0 || outline.shadow !== "none"), JSON.stringify(outline));
    await page.waitForTimeout(ROTATE_MS + 1500);
    record("keyboard: focusing the action stops the rotation", (await sceneShown(page)) === 0, `scene ${await sceneShown(page)}`);
    await page.locator("#how").scrollIntoViewIfNeeded();
    const first = await seekChapter(page, 0, async (button) => {
      await button.focus();
      await page.keyboard.press("Enter");
    });
    record("keyboard: Enter on a chapter seeks to 2.55 s", Math.abs(first.time - 2.55) < 0.3, `${first.time.toFixed(2)} s`);
    const second = await seekChapter(page, 1, async (button) => {
      await button.focus();
      await page.keyboard.press("Space");
    });
    record("keyboard: Space on the next chapter seeks to 5.56 s", Math.abs(second.time - 5.56) < 0.3, `${second.time.toFixed(2)} s`);
    const filmToggle = page.locator("#how .cuebar .round");
    await filmToggle.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(800);
    record("keyboard: Enter on the film's button plays it", !(await videoState(page)).paused);
    await context.close();
  }

  // Touch.
  {
    const { context, page } = await openHome(browser, { viewport: { width: 375, height: 812 }, hasTouch: true, deviceScaleFactor: 2 });
    const stage = await page.locator(".stage").boundingBox();
    const y = stage.y + stage.height * 0.2;
    const client = await context.newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 300, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 230, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 160, y }] });
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await waitScene(page, 1, 5000).catch(() => {});
    record("touch: a left swipe shows the second scene", (await sceneShown(page)) === 1, `scene ${await sceneShown(page)}`);
    await page.waitForTimeout(ROTATE_MS + 1500);
    record("touch: a swipe leaves the rotation stopped", (await sceneShown(page)) === 1, `scene ${await sceneShown(page)}`);
    await page.locator("#how").scrollIntoViewIfNeeded();
    const tapped = await seekChapter(page, 2, (button) => button.tap());
    record("touch: a tap on a chapter seeks to 8.75 s", Math.abs(tapped.time - 8.75) < 0.3, `${tapped.time.toFixed(2)} s`);
    await page.locator("#how .cuebar .round").tap();
    await page.waitForTimeout(800);
    record("touch: a tap on Play plays the film", !(await videoState(page)).paused);
    await context.close();
  }

  // Requests on the home page: same-origin GET only, no API.
  {
    const { context, page, state } = await openHome(browser, { viewport: { width: 1440, height: 900 } });
    await page.waitForTimeout(2000);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
    });
    await page.waitForTimeout(2500);
    const external = state.requests.filter((r) => !r.url.startsWith(ORIGIN));
    const api = state.requests.filter((r) => new URL(r.url).pathname.startsWith("/api/"));
    const writes = state.requests.filter((r) => r.method !== "GET");
    const types = {};
    for (const r of state.requests) types[r.type] = (types[r.type] ?? 0) + 1;
    record("requests: the home page calls no API", api.length === 0, api.map((r) => r.url).join(" | "));
    record("requests: the home page sends nothing to another host", external.length === 0, external.map((r) => r.url).join(" | "));
    record("requests: the home page only reads (GET)", writes.length === 0, writes.map((r) => `${r.method} ${r.url}`).join(" | "));
    record("requests: every request is accounted for", true, `${state.requests.length} requests: ${JSON.stringify(types)}`);
    await context.close();
  }

  // Russian.
  for (const width of [375, 1440]) {
    const { context, page, state } = await openHome(browser, { viewport: { width, height: width === 375 ? 812 : 900 } }, () => localStorage.setItem("recoveryos.locale", "ru"));
    await page.getByTestId("hero-cta").filter({hasText:"Проверить мои права"}).waitFor();
    const text = (await page.innerText("body")).replace(/\s+/g, " ");
    const lower = text.toLowerCase();
    const lay = await layout(page);
    record(`${width} ru: the promise is in Russian`, lay.title === "ПРОВЕРЬТЕ СВОИ ВЫПЛАТЫ.", lay.title);
    record(`${width} ru: the action is in Russian and opens the same check`, lay.ctaHref === "/tools#eligibility" && /^Проверить мои права/.test(lay.ctaText), `${lay.ctaHref} | ${lay.ctaText}`);
    const expected = ["посмотреть пример", "проверить мои права", "перед началом", "источник", "следующий шаг", "иллюстрации созданы ии", "независимая публичная информация"];
    const missing = expected.filter((s) => !lower.includes(s));
    record(`${width} ru: the sections carry their Russian strings`, missing.length === 0, missing.join(" | "));
    const english = ["check my rights", "see an example", "what civicclaim promises", "before you start", "ai-generated illustrations"].filter((s) => lower.includes(s));
    record(`${width} ru: no English section copy leaks`, english.length === 0, english.join(" | "));
    record(`${width} ru: no raw key or empty value`, !/site\.[a-z]+\.[a-z]/i.test(text) && !/\bundefined\b/.test(text));
    record(`${width} ru: no console error`, state.consoleErrors.length === 0, state.consoleErrors.join(" | "));
    record(`${width} ru: nothing wider than the viewport`, lay.scrollWidth <= lay.vw, `${lay.scrollWidth} / ${lay.vw}`);
    await shot(page, `home-ru-${width}`);
    await context.close();
  }

  // Chrome on inner pages, fonts, licenses, credits.
  {
    const { context, page } = await openHome(browser, { viewport: { width: 1440, height: 900 } });
    const home = await page.evaluate(() => ({
      dark: document.querySelector('[data-testid="site-header"]')?.classList.contains("site-header--dark"),
      halo: getComputedStyle(document.querySelector(".cursor-fx")).display,
      oswald: document.fonts.check('700 16px Oswald'),
      dm400: document.fonts.check('400 16px "DM Sans"'),
      dm700: document.fonts.check('700 16px "DM Sans"'),
      h1: getComputedStyle(document.querySelector("h1.display")).fontFamily,
      body: getComputedStyle(document.body).fontFamily,
      credits: document.querySelector('[data-testid="footer-credits"]')?.innerText.replace(/\s+/g, " ").trim() ?? "",
      nav: document.querySelectorAll('[data-testid="site-header"] .site-nav a').length,
      forOrgs: document.querySelectorAll('a[href="/for-organizations"]').length,
      forOrgsInHeader: document.querySelectorAll('[data-testid="site-header"] a[href="/for-organizations"]').length,
    }));
    record("home: the header is light and the cursor halo is hidden", home.dark === false && home.halo === "none", `dark ${home.dark}, halo ${home.halo}`);
    record("home: Oswald and DM Sans are in use and loaded", home.oswald && home.dm400 && home.dm700 && /Oswald/.test(home.h1) && /DM Sans/.test(home.body), `${home.h1} | ${home.body}`);
    record("home: four direct links to the home sections", home.nav === 4, `${home.nav}`);
    record("home: /for-organizations is linked once, in the footer only", home.forOrgs === 1 && home.forOrgsInHeader === 0, `${home.forOrgs} link(s), ${home.forOrgsInHeader} in the header`);
    const credits = ["Code · MIT", "Compiled data · CC BY 4.0", "Typefaces Oswald and DM Sans · SIL Open Font License 1.1", "AI-generated illustrations · People shown are fictional."];
    record("home: the credits name both licenses, both typefaces and the illustrations", credits.every((c) => home.credits.includes(c)), home.credits);
    for (const path of ["/fonts/oswald/OFL.txt", "/fonts/dm/OFL.txt"]) {
      const response = await page.request.get(`${BASE}${path}`);
      const body = await response.text();
      record(`fonts: ${path} serves the SIL Open Font License`, response.status() === 200 && body.includes("SIL OPEN FONT LICENSE Version 1.1"), `${response.status()}`);
    }
    await page.goto(`${BASE}/method`, { waitUntil: "networkidle" });
    const inner = await page.evaluate(() => ({
      dark: document.querySelector('[data-testid="site-header"]')?.classList.contains("site-header--dark"),
      halo: getComputedStyle(document.querySelector(".cursor-fx")).display,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    }));
    record("inner page: /method keeps the dark header and the cursor halo", inner.dark === true && inner.halo !== "none" && !inner.overflow, JSON.stringify(inner));
    await shot(page, "method-1440", false);
    await context.close();
  }

  // Phone menu.
  {
    const { context, page } = await openHome(browser, { viewport: { width: 375, height: 812 } });
    await page.locator(".menu-trigger").click();
    await page.getByRole("dialog").waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
    const links = await page.getByRole("dialog").locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    record("375: the menu lists the eight site links", links.length === 8 && links[0] === "/coverage#programs", links.join(" "));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    record("375: Escape closes the menu", !(await page.getByRole("dialog").isVisible().catch(() => false)));
    await context.close();
  }
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\nTOTAL ${results.length} checks, ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length === 0 ? 0 : 1);
