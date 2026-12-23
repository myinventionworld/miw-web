"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

export type Tone = "dark" | "blue";

export function PageTone({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <div data-band={tone} className={tone === "dark" ? "theme-dark" : "tone-blue"}>
      {children}
    </div>
  );
}

/** Dresses the header in the tone of the `data-band` that is under it. */
export function HeaderTone() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const read = () => {
      raf = 0;
      let tone = "";
      document.querySelectorAll<HTMLElement>("[data-band]").forEach((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        if (top <= 28 && bottom > 28) tone = el.dataset.band ?? "";
      });
      if (tone) root.dataset.tone = tone;
      else delete root.dataset.tone;
    };
    const queue = () => {
      raf ||= requestAnimationFrame(() => {
        raf = requestAnimationFrame(read);
      });
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      delete root.dataset.tone;
    };
  }, []);
  return null;
}

/** A band whose top edge is a planet's limb, flattening as it fills the screen. */
export function Moonrise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const clipPath = useTransform(scrollYProgress, (v) =>
    v >= 1 ? "none" : `ellipse(${(62 * 32 ** (v ** 1.6)).toFixed(2)}vw 100% at 50% 100%)`,
  );
  return (
    <motion.div ref={ref} style={{ clipPath }} className="bg-void motion-reduce:[clip-path:none]!">
      {children}
    </motion.div>
  );
}
