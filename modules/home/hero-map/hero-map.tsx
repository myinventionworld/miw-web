import Image, { type StaticImageData } from "next/image";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";

import clouds from "./clouds.webp";
import landWide from "./land-wide.webp";
import land from "./land.webp";
import s from "./hero-map.module.css";

const TARGETS = ["backend", "commerce", "labs", "transmission"] as const;
const PRODUCTS = ["omnibus", "boowie", "wovie"] as const;

interface Shape {
  w: number;
  h: number;
  /** Where Earth's centre sits, below the picture. */
  cy: number;
  r: number;
  orbit: number;
  land: StaticImageData;
  preload: string;
  pins: number[];
  products: { x: number; r: number }[];
  /** `x, y, r`, in the gaps between the labels, so no star reads as punctuation. */
  stars: [number, number, number][];
}

const SHAPES = {
  phone: {
    w: 390,
    h: 330,
    cy: 452,
    r: 340,
    orbit: 358,
    land,
    preload: "(width < 48rem) and (pointer: coarse)",
    pins: [48, 145, 245, 342],
    products: [{ x: 96, r: 5 }, { x: 195, r: 6.5 }, { x: 294, r: 4 }],
    stars: [
      [28, 52, 0.8], [66, 14, 1.1], [198, 92, 0.7], [304, 16, 0.9],
      [338, 44, 1.2], [374, 20, 0.7], [292, 104, 0.8],
    ],
  },
  wide: {
    w: 1024,
    h: 440,
    cy: 810,
    r: 640,
    orbit: 664,
    land: landWide,
    preload: "(width >= 48rem) and (pointer: coarse)",
    pins: [165, 385, 639, 859],
    products: [{ x: 275, r: 7 }, { x: 512, r: 9 }, { x: 749, r: 6 }],
    stars: [
      [40, 60, 1.4], [88, 190, 1], [212, 40, 1.2], [276, 150, 1], [512, 60, 1.3],
      [760, 30, 1], [806, 118, 1.4], [968, 74, 1.2], [992, 210, 1],
    ],
  },
} satisfies Record<string, Shape>;

const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/**
 * The opening picture of the flat home: Earth under the headline, a pin per
 * part of the page. Two flat pictures drawn from the flight's own maps turn at
 * their own pace, so there is no WebGL here. This markup is also in the page,
 * hidden, for a visitor who gets the flight, so the pictures are lazy and only
 * a touch screen preloads the big one.
 */
export function HeroMap({ shape, className }: { shape: keyof typeof SHAPES; className?: string }) {
  const { t } = useTranslation(["common", "stations"]);
  const map: Shape = SHAPES[shape];
  const wide = shape === "wide";
  const aspectRatio = `${map.w} / ${map.h}`;
  const limb = (x: number) => map.cy - Math.sqrt(map.orbit ** 2 - (x - map.w / 2) ** 2);

  return (
    <div
      className={cn("relative w-full overflow-x-clip", wide && "max-h-[max(46svh,32vw)]", className)}
      style={{ aspectRatio }}
    >
      <link rel="preload" as="image" href={map.land.src} media={map.preload} fetchPriority="high" />
      <div aria-hidden className="absolute inset-x-0 -top-16 bottom-0 overflow-hidden">
        <div className="absolute inset-x-0 top-16" style={{ aspectRatio }}>
          <div
            className={cn("cover-moon", s.earth)}
            style={{
              left: percent(map.w / 2 - map.r, map.w),
              top: percent(map.cy - map.r, map.h),
              width: percent(map.r * 2, map.w),
            }}
          >
            <Image src={map.land} alt="" loading="lazy" fetchPriority="high" className={s.land} />
            <Image src={clouds} alt="" loading="lazy" className={s.clouds} />
            <span className={s.air} />
          </div>
          <svg viewBox={`0 0 ${map.w} ${map.h}`} className="absolute inset-0 size-full">
            {map.stars.map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r} fill="var(--color-platinum)" opacity={0.7} />
            ))}
            <path
              d={`M0 ${limb(0)} A${map.orbit} ${map.orbit} 0 0 1 ${map.w} ${limb(map.w)}`}
              pathLength={1}
              className="cover-orbit"
              style={{ animationDelay: "0.3s" }}
              fill="none"
              stroke="var(--color-white)"
              strokeOpacity={0.55}
              strokeWidth={wide ? 1.3 : 1.1}
            />
            {map.products.map(({ x, r }, i) => (
              <circle
                key={x}
                className={cn("cover-planet", `cover-${PRODUCTS[i]}`)}
                cx={x}
                cy={limb(x)}
                r={r}
                style={{ animationDelay: `${1.2 + i * 0.15}s` }}
              />
            ))}
          </svg>
        </div>
      </div>
      <div className="absolute inset-x-0 top-0" style={{ aspectRatio }}>
        {TARGETS.map((to, i) => (
          <a
            key={to}
            href={`#${to}`}
            className={cn(
              "cover-planet group absolute flex w-[25%] -translate-x-1/2 -translate-y-[calc(100%-5px)] flex-col items-center text-center",
              wide && i % 3 === 0 && "max-w-34",
            )}
            style={{
              left: percent(map.pins[i], map.w),
              top: percent(limb(map.pins[i]), map.h),
              animationDelay: `${0.9 + i * 0.12}s`,
            }}
          >
            <span className="px-1 text-meta leading-tight font-semibold text-white md:text-small">
              {to === "transmission" ? t("nav.contact") : t(`stations:${to}.nav`)}
            </span>
            <span className="mt-0.5 px-1 text-label leading-tight text-balance text-zinc md:text-meta">
              {t(`home.pins.${to}`).replaceAll(" · ", "\u00a0· ")}
            </span>
            <span
              aria-hidden
              className={cn("mt-1.5 w-px bg-white/40", !wide && i % 3 !== 0 ? "h-10" : "h-4 md:h-6")}
            />
            <span aria-hidden className="size-2.5 rounded-full border-[1.5px] border-white bg-void" />
          </a>
        ))}
      </div>
    </div>
  );
}
