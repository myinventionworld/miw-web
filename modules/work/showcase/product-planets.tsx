"use client";

import { AnimatePresence, motion, type MotionValue, useTransform } from "motion/react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import { dialOffset, useDial } from "@/shared/lib/use-dial";
import { PROJECTS, type ProjectCase } from "../projects";
import { ProductLines } from "./product-buttons";
import { ProductScene } from "./product-scene";
import s from "./product-planets.module.css";

const PRODUCTS = PROJECTS.filter((p) => !p.client);

const SWAP = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.6, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.25, ease: "easeIn" } },
} as const;

function Planet({ project, i, pos, selected }: { project: ProjectCase; i: number; pos: MotionValue<number>; selected: boolean }) {
  const transform = useTransform(pos, (p) => {
    const off = dialOffset(i, p, PRODUCTS.length);
    return `rotate(calc(var(--spin) * ${off.toFixed(4)})) scale(${1 - 0.12 * Math.min(1, Math.abs(off))})`;
  });
  const opacity = useTransform(pos, (p) => Math.min(1, Math.max(0, (1.45 - Math.abs(dialOffset(i, p, PRODUCTS.length))) / 0.25)));
  const visibility = useTransform(opacity, (o) => (o === 0 ? "hidden" : "visible"));

  return (
    <motion.div data-scene={project.slug} aria-hidden={!selected} className={s.item} style={{ transform, opacity, visibility }}>
      <div className={s.disc} style={{ background: project.color }} />
      <div className="theme-light absolute inset-x-[4%] inset-y-[9%] bg-transparent! md:inset-x-0">
        <ProductScene project={project} playing={selected} />
      </div>
    </motion.div>
  );
}

/** Three products, three planets on one wide orbit. */
export function ProductPlanets({ title }: { title: string }) {
  const { t } = useTranslation("projects");
  const dial = useDial(PRODUCTS.length, () => Math.max(220, window.innerWidth * 0.4));
  const product = PRODUCTS[dial.index];

  return (
    <section aria-labelledby="built-title" className="overflow-clip bg-space-800 pt-16 pb-24 md:pt-20 md:pb-32">
      <h2
        id="built-title"
        className="px-4 text-center text-[clamp(2rem,4.6vw,3.4rem)] leading-[1.04] font-bold tracking-[-0.045em] text-white"
      >
        {title}
      </h2>

      <div {...dial.bind} role="group" aria-labelledby="built-title" data-dial="products">
        <div className={cn(s.dial, "relative mt-12 h-[88vw] md:mt-14 md:h-[min(36rem,50vw)]")}>
          {PRODUCTS.map((p, i) => (
            <Planet key={p.slug} project={p} i={i} pos={dial.pos} selected={i === dial.index} />
          ))}
        </div>

        <div className="relative z-10 mt-12 flex flex-wrap items-baseline justify-center gap-x-6 gap-y-1 px-4 md:mt-14 md:gap-x-12">
          {PRODUCTS.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              data-dial-item
              data-product={p.slug}
              aria-pressed={i === dial.index}
              onClick={() => dial.select(i)}
              className={cn(
                "py-1 text-[clamp(1.9rem,6vw,5rem)] leading-none font-bold tracking-[-0.05em] transition-colors duration-700",
                i === dial.index ? "text-white" : "text-steel hover:text-zinc",
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="mx-auto mt-6 min-h-44 max-w-2xl px-4 text-center md:min-h-28">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={product.slug} {...SWAP}>
            <p className="text-meta font-medium text-zinc">{t(`environment.${product.environment}`)}</p>
            <p className="mt-3 text-copy leading-relaxed text-zinc">{t(`${product.id}.pitch`)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={product.slug} {...SWAP}>
          <ProductLines project={product} className="mx-auto mt-6 max-w-xl px-4" />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
