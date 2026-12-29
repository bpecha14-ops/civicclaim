"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { PauseIcon, PlayIcon } from "@/components/studio/icons";

/**
 * HeroStage — the two cinematic scenes behind "Check your benefits."
 *
 * Ported from the approved Studio concept (site/main.js). The first
 * image is the LCP candidate and ships in the HTML with a mobile
 * srcset; the second is requested only when it is first shown, in the
 * size the viewport needs. Rotation runs only while the stage is in
 * view, the tab is visible and the visitor has not asked for less
 * motion or data; choosing a scene by hand stops it for good.
 */

const SCENES = [
  { file: "family", width: 1923, height: 818 },
  { file: "adviser", width: 1923, height: 818 },
] as const;

/** The prototype's cadence: one scene every 7.4 seconds. */
const ROTATE_MS = 7400;

type Connection = {
  saveData?: boolean;
  addEventListener?: (type: string, fn: () => void) => void;
  removeEventListener?: (type: string, fn: () => void) => void;
};

export function HeroStage() {
  const { t, tArr } = useI18n();
  const names = tArr<string>("site.home.hero.slideNames");
  const sectionRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  // Playback state the timers read and write; only the selected scene
  // and the toggle's icon are rendered from React state.
  const live = useRef({ photo: 0, stopped: false, seen: false, timeout: null as ReturnType<typeof setTimeout> | null, generation: 0 });
  const engine = useRef<{ show: (index: number, manually: boolean) => void; toggle: () => void } | null>(null);
  const [photo, setPhoto] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const controls = controlsRef.current;
    if (!section || !controls) return;
    const images = () => imageRefs.current.filter((img): img is HTMLImageElement => img !== null);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const conserve = () => motion.matches || Boolean(connection?.saveData);
    const s = live.current;
    s.stopped = conserve();
    setReady(true);

    const clearTimer = () => {
      if (s.timeout) clearTimeout(s.timeout);
      s.timeout = null;
    };
    const setTimer = () => {
      clearTimer();
      setPlaying(!s.stopped);
      if (!s.seen || s.stopped || document.hidden) return;
      s.timeout = setTimeout(() => show((s.photo + 1) % SCENES.length, false), ROTATE_MS);
    };
    async function show(index: number, manually: boolean) {
      if (manually) {
        s.stopped = true;
        setPlaying(false);
      }
      const key = ++s.generation;
      clearTimer();
      const img = images()[index];
      if (!img) return;
      if (!img.hasAttribute("src")) {
        const compact = window.innerWidth <= 700;
        img.src = `/media/${SCENES[index].file}${compact ? "-m" : ""}.webp`;
      }
      try {
        if (img.decode) await img.decode();
      } catch {
        if (key === s.generation) {
          s.stopped = true;
          setTimer();
        }
        return;
      }
      if (key !== s.generation || (!manually && (s.stopped || !s.seen || document.hidden))) return;
      s.photo = index;
      setPhoto(index);
      setTimer();
    }
    const toggle = () => {
      s.stopped = !s.stopped;
      s.generation++;
      if (!s.stopped) {
        setPlaying(true);
        show((s.photo + 1) % SCENES.length, false);
      } else {
        setTimer();
      }
    };
    engine.current = { show, toggle };

    let observer: IntersectionObserver | null = null;
    let onScroll: (() => void) | null = null;
    // A function keeps the type of `window` intact in the fallback branch.
    const supportsObserver = () => "IntersectionObserver" in window;
    if (supportsObserver()) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          s.seen = Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.12);
          setTimer();
        },
        { threshold: [0, 0.12] },
      );
      observer.observe(section);
    } else {
      onScroll = () => {
        const r = section.getBoundingClientRect();
        s.seen = r.top < window.innerHeight && r.bottom > 0;
        setTimer();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Keyboard focus on the actions (not the scene controls) pauses the rotation.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && !controls.contains(target) && target.matches(":focus-visible")) {
        s.stopped = true;
        s.generation++;
        setTimer();
      }
    };
    let touchStart: [number, number] | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchStart = event.touches.length === 1 ? [event.touches[0].clientX, event.touches[0].clientY] : null;
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (!touchStart) return;
      const dx = event.changedTouches[0].clientX - touchStart[0];
      const dy = event.changedTouches[0].clientY - touchStart[1];
      if (Math.abs(dx) > 65 && Math.abs(dy) < Math.abs(dx) / 2) {
        show((s.photo + (dx < 0 ? 1 : SCENES.length - 1)) % SCENES.length, true);
      }
      touchStart = null;
    };
    const onMotionChange = () => {
      if (conserve()) {
        s.stopped = true;
        s.generation++;
        setTimer();
      }
    };
    const onPageHide = () => clearTimer();

    section.addEventListener("focusin", onFocusIn);
    section.addEventListener("touchstart", onTouchStart, { passive: true });
    section.addEventListener("touchend", onTouchEnd, { passive: true });
    if (motion.addEventListener) motion.addEventListener("change", onMotionChange);
    else motion.addListener?.(onMotionChange);
    connection?.addEventListener?.("change", onMotionChange);
    document.addEventListener("visibilitychange", setTimer);
    window.addEventListener("pageshow", setTimer);
    window.addEventListener("pagehide", onPageHide);
    setTimer();

    return () => {
      clearTimer();
      observer?.disconnect();
      if (onScroll) window.removeEventListener("scroll", onScroll);
      section.removeEventListener("focusin", onFocusIn);
      section.removeEventListener("touchstart", onTouchStart);
      section.removeEventListener("touchend", onTouchEnd);
      if (motion.removeEventListener) motion.removeEventListener("change", onMotionChange);
      else motion.removeListener?.(onMotionChange);
      connection?.removeEventListener?.("change", onMotionChange);
      document.removeEventListener("visibilitychange", setTimer);
      window.removeEventListener("pageshow", setTimer);
      window.removeEventListener("pagehide", onPageHide);
      engine.current = null;
    };
    // The engine reads everything through refs; labels come from render.
  }, []);

  const caption = t("site.home.hero.caption");
  const title = tArr<string>("site.home.hero.title");

  return (
    <section ref={sectionRef} className="stage" data-playing={playing} id="opening" aria-label={t("site.home.hero.label")} aria-roledescription="slideshow">
      <div className="images" aria-hidden="true">
        <picture>
          <source media="(max-width: 700px), (max-width: 1024px) and (max-resolution: 1dppx)" srcSet="/media/family-m.webp" />
        <img
          ref={(el) => {
            imageRefs.current[0] = el;
          }}
          className={`hero-image${photo === 0 ? " shown" : ""}`}
          src="/media/family.webp"
          fetchPriority="high"
          width={SCENES[0].width}
          height={SCENES[0].height}
          alt=""
        />
        </picture>
        {/* requested on first show, in the size the viewport needs */}
        <img
          ref={(el) => {
            imageRefs.current[1] = el;
          }}
          className={`hero-image partners${photo === 1 ? " shown" : ""}`}
          data-file="adviser"
          width={SCENES[1].width}
          height={SCENES[1].height}
          alt=""
        />
      </div>
      <div className="intro">
        <div className="caption">{caption}</div>
        <h1 className="display" data-testid="hero-title">
          {title[0]}
          <br />
          {title[1]}
          <span>.</span>
        </h1>
        <p>{t("site.home.hero.subtitle")}</p>
        <div className="cta">
          <Link href="/tools#eligibility" className="pill light" data-testid="hero-cta">
            {t("site.home.hero.ctaPrimary")} <span aria-hidden="true">→</span>
          </Link>
          <a href="#example" className="pill outline">
            {t("site.home.hero.ctaSecondary")}
          </a>
        </div>
      </div>
      <div ref={controlsRef} className="slide-controls" hidden={!ready}>
        <span className="scene-count" aria-hidden="true">0{photo+1} <span>/ 02</span></span>
        <div className="track" role="group" aria-label={t("site.home.hero.slidesLabel")}>
          {SCENES.map((scene, index) => (
            <button
              key={scene.file}
              type="button"
              aria-label={names[index] ?? scene.file}
              aria-pressed={photo === index}
              onClick={() => engine.current?.show(index, true)}
            />
          ))}
        </div>
        <button
          type="button"
          className="round"
          aria-label={playing ? t("site.home.hero.pause") : t("site.home.hero.play")}
          onClick={() => engine.current?.toggle()}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </section>
  );
}
