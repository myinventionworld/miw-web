"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** A silent screen recording of the product, in `public/screens/`. */
export interface LoopVideo {
  mp4: string;
}

const clips = new Map<string, Promise<string>>();

/**
 * Workers static assets answer a range request with the whole file, and Safari
 * does not play a video served that way. Read into memory, it plays everywhere.
 */
function clip(url: string) {
  const known = clips.get(url);
  if (known) return known;
  const loading = fetch(url)
    .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(`${res.status} ${url}`))))
    .then((blob) => URL.createObjectURL(blob));
  loading.catch(() => clips.delete(url));
  clips.set(url, loading);
  return loading;
}

/**
 * The window plays what the product itself plays. It loads nothing until the
 * window is on screen, starts a moment after the windows have settled, fades
 * in only once frames are actually coming, and pauses when scrolled away.
 *
 * The clip is not looped in place: it runs from the still the screenshot
 * shows (its own first frame) to its end, then fades back to the screenshot
 * and starts again, so the loop is a soft change rather than a cut.
 *
 * With reduced motion there is no video, only the screenshot. The element
 * stays in the page (it never loads or plays): the server cannot know the
 * preference, and dropping the element on the client was a hydration error
 * that made React render the page again from scratch.
 */
export function WindowVideo({ video, playing = true }: { video: LoopVideo; playing?: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [shown, setShown] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    if (!playing) {
      v.pause();
      started.current = false;
      const id = window.setTimeout(() => {
        if (v.readyState > 0) v.currentTime = 0;
      }, 1000);
      return () => window.clearTimeout(id);
    }
    if (!inView) {
      v.pause();
      return;
    }
    let wanted = true;
    const wait = started.current ? 0 : 1600;
    const id = window.setTimeout(async () => {
      try {
        const src = await clip(video.mp4);
        if (!wanted) return;
        if (v.src !== src) v.src = src;
        started.current = true;
        await v.play();
      } catch {
        // The screenshot stays.
      }
    }, wait);
    return () => {
      wanted = false;
      window.clearTimeout(id);
    };
  }, [inView, playing, reduce, video.mp4]);

  useEffect(() => {
    if (shown || !playing) return;
    const v = ref.current;
    if (!v || !v.ended) return;
    const id = window.setTimeout(() => {
      v.currentTime = 0;
      if (inView) v.play().catch(() => {});
    }, 2600);
    return () => window.clearTimeout(id);
  }, [shown, inView, playing]);

  return (
    <video
      ref={ref}
      muted
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      onPlaying={() => setShown(true)}
      onEnded={() => setShown(false)}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-1000 ease-out"
      style={{ opacity: shown && playing ? 1 : 0 }}
    />
  );
}
