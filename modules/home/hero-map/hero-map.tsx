import Image from "next/image";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";

import clouds from "./clouds.webp";
import land from "./land.webp";
import s from "./hero-map.module.css";

const MAP = { w: 390, h: 330, r: 340, orbit: 358 };
const CENTER_Y = 452;
const limb = (x: number) => CENTER_Y - Math.sqrt(MAP.orbit ** 2 - (x - MAP.w / 2) ** 2);

const PINS = [
  { to: "backend", x: 48, high: false },
  { to: "commerce", x: 145, high: true },
  { to: "labs", x: 245, high: true },
  { to: "transmission", x: 342, high: false },
] as const;

const PRODUCTS = [
  { id: "omnibus", x: 96, r: 5 },
  { id: "boowie", x: 195, r: 6.5 },
  { id: "wovie", x: 294, r: 4 },
];

/** In the gaps between the labels, so no star reads as punctuation. */
const STARS = [
  [28, 52, 0.8], [66, 14, 1.1], [198, 92, 0.7], [304, 16, 0.9],
  [338, 44, 1.2], [374, 20, 0.7], [292, 104, 0.8],
];

const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/**
 * The opening picture on a phone: Earth under the headline, a pin per part of
 * the page. Two flat pictures drawn from the flight's own maps turn at their
 * own pace, so there is no WebGL here. This markup is also in the page, hidden,
 * for a visitor who gets the flight, so the pictures are lazy and only a
 * phone preloads the big one.
 */
export function HeroMap({ className }: { className?: string }) {
  const { t } = useTranslation(["common", "stations"]);

  return (
    <div className={cn("relative w-full overflow-x-clip", className)} style={{ aspectRatio: `${MAP.w} / ${MAP.h}` }}>
      <link
        rel="preload"
        as="image"
        href={land.src}
        media="(width < 48rem) and (pointer: coarse)"
        fetchPriority="high"
      />
      <div aria-hidden className="absolute inset-x-0 -top-16 bottom-0 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0" style={{ aspectRatio: `${MAP.w} / ${MAP.h}` }}>
          <div
            className={cn("cover-moon", s.earth)}
            style={{
              left: percent(MAP.w / 2 - MAP.r, MAP.w),
              top: percent(CENTER_Y - MAP.r, MAP.h),
              width: percent(MAP.r * 2, MAP.w),
            }}
          >
            <Image src={land} alt="" loading="lazy" fetchPriority="high" className={s.land} />
            <Image src={clouds} alt="" loading="lazy" className={s.clouds} />
            <span className={s.air} />
          </div>
          <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} className="absolute inset-0 size-full">
            {STARS.map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r} fill="var(--color-platinum)" opacity={0.7} />
            ))}
            <path
              d={`M0 ${limb(0)} A${MAP.orbit} ${MAP.orbit} 0 0 1 ${MAP.w} ${limb(MAP.w)}`}
              pathLength={1}
              className="cover-orbit"
              style={{ animationDelay: "0.3s" }}
              fill="none"
              stroke="var(--color-white)"
              strokeOpacity={0.55}
              strokeWidth={1.1}
            />
            {PRODUCTS.map((p, i) => (
              <circle
                key={p.id}
                className={cn("cover-planet", `cover-${p.id}`)}
                cx={p.x}
                cy={limb(p.x)}
                r={p.r}
                style={{ animationDelay: `${1.2 + i * 0.15}s` }}
              />
            ))}
          </svg>
        </div>
      </div>
      {PINS.map(({ to, x, high }, i) => (
        <a
          key={to}
          href={`#${to}`}
          className="cover-planet group absolute flex w-[25%] -translate-x-1/2 -translate-y-[calc(100%-5px)] flex-col items-center text-center"
          style={{
            left: percent(x, MAP.w),
            top: percent(limb(x), MAP.h),
            animationDelay: `${0.9 + i * 0.12}s`,
          }}
        >
          <span className="px-1 text-meta leading-tight font-semibold text-white">
            {to === "transmission" ? t("nav.contact") : t(`stations:${to}.nav`)}
          </span>
          <span className="mt-0.5 px-1 text-label leading-tight text-balance text-zinc">
            {t(`home.pins.${to}`).replaceAll(" · ", "\u00a0· ")}
          </span>
          <span aria-hidden className={cn("mt-1.5 w-px bg-white/40", high ? "h-10" : "h-4")} />
          <span
            aria-hidden
            className="size-2.5 rounded-full border-[1.5px] border-white bg-void"
          />
        </a>
      ))}
    </div>
  );
}
