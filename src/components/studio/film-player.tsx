"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { PauseIcon, PlayIcon } from "@/components/studio/icons";

/**
 * FilmPlayer — the twelve-second film that traces a rule, in four
 * chapters.
 *
 * Ported from the approved Studio concept (site/main.js). The still is
 * in the HTML; the video file is requested only once the film is about
 * to play or a chapter is chosen. It plays by itself only when in view,
 * muted, and never when the visitor asks for less motion or less data —
 * then an explicit press on Play is required. A chapter press pauses
 * the film and seeks to that scene; the Play button resumes or pauses.
 */

/** Where each chapter's scene begins, in seconds; also the data-time values. */
export const CHAPTER_TIMES = [2.55, 5.56, 8.75, 11.81] as const;

type Connection = {
  saveData?: boolean;
  addEventListener?: (type: string, fn: () => void) => void;
  removeEventListener?: (type: string, fn: () => void) => void;
};

type Notice = { kind: "chapter"; index: number } | { kind: "unavailable" } | null;

export function FilmPlayer() {
  const { t, tArr } = useI18n();
  const chapters = tArr<string>("site.home.film.chapters");
  const messages = tArr<string>("site.home.film.messages");
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const engine = useRef<{ chapter: (index: number) => void; toggle: () => void } | null>(null);
  const [supported, setSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    const film = sectionRef.current;
    const video = videoRef.current;
    if (!film || !video) return;
    if (!video.canPlayType("video/mp4")) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const conserve = () => motion.matches || Boolean(connection?.saveData);
    let visible = false;
    let manual = false;
    let allow = false;
    let blocked = false;
    let failed = false;
    let prepared = false;
    let pending: number | null = null;
    let attempt = 0;

    video.muted = true;
    setSupported(true);

    const permitted = () => visible && !manual && !failed && !document.hidden && !blocked && (!conserve() || allow);
    const pause = () => {
      attempt++;
      video.pause();
      setPlaying(false);
    };
    const init = () => {
      if (prepared) return;
      prepared = true;
      video.preload = "auto";
      video.src = video.dataset.src ?? "";
      video.load();
    };
    const run = () => {
      if (!permitted()) return;
      init();
      const now = ++attempt;
      const request = video.play();
      request?.catch(() => {
        if (now !== attempt || failed) return;
        blocked = true;
        setPlaying(false);
      });
    };
    const sync = () => {
      if (!permitted()) pause();
      else if (video.paused) run();
    };
    const seek = () => {
      if (pending === null || video.readyState < 1) return;
      const seconds = pending;
      pending = null;
      video.currentTime = seconds;
    };
    const onSeeked = () => {
      if (!failed && video.readyState >= 2) setLoaded(true);
    };
    const onLoadedData = () => {
      if (manual && video.currentTime > 0 && !failed) setLoaded(true);
    };
    const onPlaying = () => {
      if (!permitted()) {
        pause();
        return;
      }
      setLoaded(true);
      setPlaying(true);
    };
    const onTimeUpdate = () => {
      if (pending === null && !video.seeking) setSelected(Math.min(CHAPTER_TIMES.length - 1, Math.floor(video.currentTime / 3)));
    };
    const onError = () => {
      failed = true;
      pause();
      setLoaded(false);
      setSupported(false);
      setNotice({ kind: "unavailable" });
    };
    const onPause = () => setPlaying(false);
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("error", onError);

    engine.current = {
      chapter(index) {
        manual = true;
        pause();
        pending = CHAPTER_TIMES[index] ?? 0;
        setSelected(index);
        init();
        seek();
        setNotice({ kind: "chapter", index });
      },
      toggle() {
        if (!video.paused) {
          manual = true;
          pause();
          return;
        }
        visible = true;
        manual = false;
        allow = true;
        blocked = false;
        run();
      },
    };

    let observer: IntersectionObserver | null = null;
    let onScroll: (() => void) | null = null;
    // A function keeps the type of `window` intact in the fallback branch.
    const supportsObserver = () => "IntersectionObserver" in window;
    if (supportsObserver()) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          visible = Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.12);
          sync();
        },
        { threshold: [0, 0.12] },
      );
      observer.observe(film);
    } else {
      onScroll = () => {
        const r = film.getBoundingClientRect();
        visible = r.top < window.innerHeight && r.bottom > 0;
        sync();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
    const onPreferenceChange = () => {
      allow = false;
      sync();
    };
    const onPageHide = () => pause();
    if (motion.addEventListener) motion.addEventListener("change", onPreferenceChange);
    else motion.addListener?.(onPreferenceChange);
    connection?.addEventListener?.("change", onPreferenceChange);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", sync);

    return () => {
      observer?.disconnect();
      if (onScroll) window.removeEventListener("scroll", onScroll);
      if (motion.removeEventListener) motion.removeEventListener("change", onPreferenceChange);
      else motion.removeListener?.(onPreferenceChange);
      connection?.removeEventListener?.("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", sync);
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("error", onError);
      video.pause();
      engine.current = null;
    };
    // The player reads everything through refs; labels come from render.
  }, []);

  return (
    <section ref={sectionRef} className={`film${loaded ? " loaded" : ""}`} id="how" aria-label={t("site.home.film.label")}>
      <div className="frames" aria-hidden="true">
        {/* the film's still, a fixed-size artwork */}
        <img alt="" loading="lazy" width={1344} height={588} src="/media/trace.webp" data-testid="film-poster" />
        <video ref={videoRef} id="trace" muted playsInline loop preload="none" data-src="/media/trace.mp4" width={1344} height={588} data-testid="film-video" />
      </div>
      <div className="film-copy">
        <h2 className="display">
          {t("site.home.film.title.0")}
          <br />
          {t("site.home.film.title.1")}
          <span>.</span>
        </h2>
        <p>{t("site.home.film.body")}</p>
        <Link href="/method" className="pill light">
          {t("site.home.film.link")}
        </Link>
      </div>
      <div className="cuebar" hidden={!supported}>
        <div className="chapters" role="group" aria-label={t("site.home.film.chaptersLabel")}>
          {chapters.map((label, index) => (
            <button
              key={label}
              type="button"
              data-time={CHAPTER_TIMES[index]}
              aria-pressed={selected === index}
              onClick={() => engine.current?.chapter(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="round"
          aria-label={playing ? t("site.home.film.pause") : t("site.home.film.play")}
          aria-controls="trace"
          onClick={() => engine.current?.toggle()}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      <span className="sr-only" role="status" data-testid="film-status">
        {notice?.kind === "chapter" ? messages[notice.index] ?? "" : notice?.kind === "unavailable" ? t("site.home.film.unavailable") : ""}
      </span>
    </section>
  );
}
