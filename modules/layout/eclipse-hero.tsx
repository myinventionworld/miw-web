"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { Cover, type CoverPerson } from "@/modules/team";
import { cn } from "@/shared/lib/cn";
import s from "./eclipse-hero.module.css";

const HEADER_PX = 56;

const GRID = "md:grid md:grid-cols-[max(2rem,4%)_minmax(0,1fr)_46%]";
const PICTURE =
  "aspect-[3/2] min-h-0 w-full border-b border-line md:col-start-3 md:row-start-1 md:aspect-auto md:h-full md:border-0";
const ACTIONS = "mt-9 flex flex-wrap items-center gap-3";
const WORDS =
  "px-4 pt-12 pb-12 sm:px-6 md:col-start-2 md:row-start-1 md:self-center md:px-0 md:py-12 md:pr-8";

const STATES = [
  ["data-hover", ":hover"],
  ["data-active", ":active"],
  ["data-focus", ":focus-visible"],
] as const;

/**
 * The cover, held on screen while its ink body grows out of the corner until it
 * is the page. The words are drawn twice, ink on paper and paper on ink. The
 * buttons too: the paper pair stays the real one, the ink pair repeats its state.
 */
export function EclipseHero({
  people,
  eyebrow,
  title,
  lede,
  actions,
}: {
  people: CoverPerson[];
  eyebrow: string;
  title: string;
  lede: string;
  actions: ReactNode;
}) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wordsBox = useRef<HTMLDivElement>(null);
  const actionsBox = useRef<HTMLDivElement>(null);
  const twinsBox = useRef<HTMLDivElement>(null);
  const box = useRef({ start: 0, span: 1, width: 1, reach: 0 });
  const [covered, setCovered] = useState(false);
  const { scrollY } = useScroll();

  // A stage taller than the screen scrolls to its last line before it is held.
  useEffect(() => {
    const el = stage.current;
    const words = wordsBox.current;
    const outer = section.current;
    if (!el || !words || !outer) return;
    const measure = () => {
      const last = words.offsetTop + words.offsetHeight;
      const pin = Math.min(HEADER_PX, document.documentElement.clientHeight - last);
      el.style.setProperty("--pin", `${pin}px`);
      const { width, height } = el.getBoundingClientRect();
      box.current = {
        start: outer.getBoundingClientRect().top + window.scrollY - pin,
        span: Math.max(1, outer.offsetHeight - height),
        width,
        reach: Math.hypot(width, height) * 1.02,
      };
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(words);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const real = actionsBox.current;
    const twins = twinsBox.current;
    if (!real || !twins) return;
    let frame = 0;
    const repeat = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        [...real.children].forEach((button, i) => {
          for (const [name, state] of STATES) twins.children[i]?.toggleAttribute(name, button.matches(state));
        });
      });
    };
    const stop = new AbortController();
    for (const type of ["pointerover", "pointerout", "pointerdown", "focusin", "focusout"])
      real.addEventListener(type, repeat, { signal: stop.signal });
    for (const type of ["pointerup", "pointercancel", "dragend"])
      window.addEventListener(type, repeat, { signal: stop.signal });
    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  const grown = useTransform(scrollY, (y) => {
    if (reduce) return 0;
    const { start, span } = box.current;
    return Math.min(1, Math.max(0, (y - start) / (span * 0.9))) ** 1.5;
  });
  const clipPath = useTransform(
    grown,
    (g) => `circle(calc(var(--body) * ${(1 - g).toFixed(4)} + ${(box.current.reach * g).toFixed(1)}px) at 100% 0)`,
  );
  const backgroundColor = useTransform(grown, [0, 0.5], ["#111214", "#05070f"]);

  useMotionValueEvent(grown, "change", (g) => {
    const { width, reach } = box.current;
    if (section.current) section.current.dataset.band = g * reach > width * 0.72 ? "dark" : "";
    setCovered(g > 0.98);
  });

  const words = (Title: "h1" | "p") => (
    <>
      <p className="text-small font-medium text-zinc">{eyebrow}</p>
      <Title className="mt-5 text-[clamp(2.5rem,12vw,3.5rem)] leading-[0.98] font-bold tracking-[-0.055em] text-white md:text-[clamp(2.75rem,5.6vw,7rem)]">
        {title}
      </Title>
      <p className="mt-6 max-w-xl text-copy-lg leading-relaxed text-zinc md:mt-8 md:text-[1.1875rem]">{lede}</p>
    </>
  );

  return (
    <section ref={section} className="relative h-[calc(190lvh-3.5rem)] motion-reduce:h-auto">
      <div ref={stage} className={cn(s.stage, GRID, "sticky overflow-clip motion-reduce:static")}>
        <div className={cn(PICTURE, covered && "invisible")}>
          <Cover people={people} />
        </div>
        <div ref={wordsBox} className={WORDS}>
          {words("h1")}
          <div ref={actionsBox} className={ACTIONS}>
            {actions}
          </div>
        </div>

        <motion.div
          aria-hidden
          className={cn(GRID, "theme-dark pointer-events-none absolute inset-0 motion-reduce:hidden")}
          style={{ clipPath, backgroundColor }}
        >
          <div className={cn(PICTURE, "border-transparent")} />
          <div className={WORDS}>
            {words("p")}
            <div ref={twinsBox} inert className={cn(s.twins, ACTIONS)}>
              {actions}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
