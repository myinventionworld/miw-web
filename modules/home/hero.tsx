"use client";

import { type RefObject, useRef } from "react";
import type { MotionValue } from "motion/react";
import { useTranslation } from "react-i18next";

import type { Section } from "@/shared/lib/landing";
import { Stage } from "./stage";
import { useBodyScreen } from "./use-body-screen";

/** The stations as pins along Earth's upper limb, left to right, in degrees from the top. */
const PINS: { to: Section; angle: number }[] = [
  { to: "backend", angle: -35 },
  { to: "commerce", angle: -12 },
  { to: "labs", angle: 12 },
  { to: "transmission", angle: 35 },
];

const LIFT = 1.065;
const GAP = 16;

function Pins({
  onFly,
  avoid,
}: {
  onFly: (to: Section) => void;
  avoid: RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation(["common", "stations"]);
  const layer = useRef<HTMLDivElement>(null);

  useBodyScreen("backend", layer, (s, el) => {
    const floor = (avoid.current?.getBoundingClientRect().bottom ?? 0) + GAP;
    for (const [i, pin] of PINS.entries()) {
      const node = el.children[i] as HTMLElement | undefined;
      if (!node) continue;
      const a = (pin.angle * Math.PI) / 180;
      const x = s.x + Math.sin(a) * s.r * LIFT;
      const y = s.y - Math.cos(a) * s.r * LIFT;
      node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      const hidden = y - node.offsetHeight < floor;
      node.style.opacity = hidden ? "0" : "";
      node.style.pointerEvents = hidden ? "none" : "";
    }
  });

  return (
    <div
      ref={layer}
      className="absolute inset-0 hidden sm:block"
      style={{ visibility: "hidden" }}
    >
      {PINS.map(({ to }) => (
        <button
          key={to}
          type="button"
          onClick={() => onFly(to)}
          className="group pointer-events-auto absolute top-0 left-0 flex -translate-x-1/2 -translate-y-[calc(100%-5px)] flex-col items-center text-center"
        >
          <span className="text-lift text-small font-semibold whitespace-nowrap text-white">
            {to === "transmission" ? t("nav.contact") : t(`stations:${to}.nav`)}
          </span>
          <span className="text-lift mt-0.5 text-meta whitespace-nowrap text-zinc transition-colors group-hover:text-white">
            {t(`home.pins.${to}`)}
          </span>
          <span aria-hidden className="mt-2 h-5 w-px bg-white/30 transition-colors group-hover:bg-white/70" />
          <span
            aria-hidden
            className="grid size-2.5 place-items-center rounded-full border border-white/70 transition-colors group-hover:border-white"
          >
            <span className="size-1 rounded-full bg-white" />
          </span>
        </button>
      ))}
    </div>
  );
}

export function Hero({
  progress,
  onStart,
  onFly,
}: {
  progress: MotionValue<number>;
  onStart: () => void;
  onFly: (to: Section) => void;
}) {
  const { t } = useTranslation("common");
  const content = useRef<HTMLDivElement>(null);

  return (
    <Stage
      progress={progress}
      window={[0, 0, 0.016, 0.036]}
      enter={false}
      lift={40}
    >
      <div
        ref={content}
        className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-[calc(56px+min(12vh,112px))] text-center deck-short:pt-[calc(56px+6vh)] sm:px-6 md:px-8"
      >
        <h1 className="text-lift text-[clamp(2.2rem,min(5.2vw,9.5vh),4.9rem)] leading-[0.98] font-bold tracking-[-0.055em] text-white">
          {t("home.titleTop")} <br className="sm:hidden" />
          {t("home.titleBottom")}
        </h1>
        <p className="text-lift mt-6 max-w-2xl text-copy-lg leading-relaxed text-zinc deck-short:mt-4">
          {t("home.lede")}
        </p>
        <div className="pointer-events-auto mt-9 flex flex-wrap items-center justify-center gap-3 deck-short:mt-6">
          <button
            type="button"
            onClick={() => onFly("transmission")}
            className="btn"
          >
            {t("home.ctaContact")}
          </button>
          <button
            type="button"
            onClick={onStart}
            className="btn btn-ghost bg-void/70"
          >
            {t("home.ctaFlight")}
          </button>
        </div>
      </div>
      <Pins onFly={onFly} avoid={content} />
    </Stage>
  );
}
