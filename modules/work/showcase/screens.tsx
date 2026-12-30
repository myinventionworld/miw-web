import Image from "next/image";

import boowieAchievements from "../screens/boowie-achievements.webp";
import boowieAppearance from "../screens/boowie-appearance.webp";
import boowieBook from "../screens/boowie-book.webp";
import boowieContents from "../screens/boowie-contents.webp";
import boowieDictionary from "../screens/boowie-dictionary.webp";
import boowieMap from "../screens/boowie-map.webp";
import boowiePageTurn from "../screens/boowie-page-turn.webp";
import boowiePlayer from "../screens/boowie-player.webp";
import boowieQuote from "../screens/boowie-quote.webp";
import boowieReader from "../screens/boowie-reader.webp";
import boowieReading from "../screens/boowie-reading.webp";
import boowieSounds from "../screens/boowie-sounds.webp";
import boowieStats from "../screens/boowie-stats.webp";
import boowieStore from "../screens/boowie-store.webp";
import boowieYear from "../screens/boowie-year.webp";
import boowieYearDays from "../screens/boowie-year-days.webp";
import omnibusBooking from "../screens/omnibus-booking.webp";
import omnibusDesktop from "../screens/omnibus-desktop.webp";
import omnibusFlowStart from "../screens/omnibus-flow-start.webp";
import omnibusHomeMobile from "../screens/omnibus-home-mobile.webp";
import omnibusMobile from "../screens/omnibus-mobile.webp";
import omnibusMap from "../screens/omnibus-map.webp";
import omnibusResults from "../screens/omnibus-results.webp";
import omnibusRide from "../screens/omnibus-ride.webp";
import omnibusSeats from "../screens/omnibus-seats.webp";
import omnibusTicket from "../screens/omnibus-ticket.webp";
import plokhinaCatalog from "../screens/plokhina-catalog.webp";
import plokhinaHome from "../screens/plokhina-home.webp";
import plokhinaProduct from "../screens/plokhina-product.webp";
import plokhinaProductMobile from "../screens/plokhina-product-mobile.webp";
import wovieFilm from "../screens/wovie-film.webp";
import wovieFilmHero from "../screens/wovie-film-hero.webp";
import wovieHome from "../screens/wovie-home.webp";
import wovieSignup from "../screens/wovie-signup.webp";
import wovieTrailer from "../screens/wovie-trailer.webp";
import type { ProjectCase } from "../projects";
import { BrowserFrame, PhoneFrame, type Shot } from "./frames";
import { PhoneFan } from "./phone-fan";
import { PhoneShell } from "./phone-shell";
import { PhoneStory } from "./phone-story";
import { PhoneSwitch } from "./phone-switch";
import { Reveal } from "./reveal";
import { ScrollingWindow } from "./scrolling-window";
import { WindowStack } from "./window-stack";
import { type LoopVideo, WindowVideo } from "./window-video";
import { cn } from "@/shared/lib/cn";

/**
 * Real screenshots of the products, in the devices they run on.
 *
 * Large screens get the composition a product page would use: the desktop app
 * in a browser window with the phone version leaning on it, or a row of
 * phones. Small screens get only the phone shots, side by side or as a row you
 * swipe — a desktop screenshot shrunk to a phone's width is unreadable.
 *
 * Alt text comes from `projects:screens.*`, so each language describes the
 * picture in its own words.
 */

type Translate = (key: string) => string;

const SHOTS = {
  omnibusDesktop: omnibusDesktop,
  omnibusMobile: omnibusMobile,
  omnibusFlowStart: omnibusFlowStart,
  omnibusResults: omnibusResults,
  omnibusBooking: omnibusBooking,
  omnibusSeats: omnibusSeats,
  omnibusHomeMobile: omnibusHomeMobile,
  omnibusMap: omnibusMap,
  omnibusRide: omnibusRide,
  omnibusTicket: omnibusTicket,
  boowieStore: boowieStore,
  boowieBook: boowieBook,
  boowieReading: boowieReading,
  boowieReader: boowieReader,
  boowieAppearance: boowieAppearance,
  boowieContents: boowieContents,
  boowiePlayer: boowiePlayer,
  boowiePageTurn: boowiePageTurn,
  boowieSounds: boowieSounds,
  boowieDictionary: boowieDictionary,
  boowieQuote: boowieQuote,
  boowieStats: boowieStats,
  boowieMap: boowieMap,
  boowieAchievements: boowieAchievements,
  boowieYear: boowieYear,
  boowieYearDays: boowieYearDays,
  plokhinaHome: plokhinaHome,
  plokhinaCatalog: plokhinaCatalog,
  plokhinaProduct: plokhinaProduct,
  plokhinaProductMobile: plokhinaProductMobile,
  wovieHome: wovieHome,
  wovieFilm: wovieFilm,
  wovieFilmHero: wovieFilmHero,
  wovieTrailer: wovieTrailer,
  wovieSignup: wovieSignup,
} as const;

type ShotId = keyof typeof SHOTS;

const shot = (id: ShotId, t: Translate): Shot => ({
  src: SHOTS[id],
  alt: t(`projects:screens.${id}`),
});

/**
 * Which screenshots each project has. A project missing here shows none.
 * `windows` are further desktop screens: the carousel of a desktop-only
 * composition, and the row under the composition in a case study.
 */
const BY_PROJECT: Record<
  string,
  {
    desktop?: ShotId;
    phones: ShotId[];
    windows?: ShotId[];
    /** Shown under "How it is built" in place of the working demo; more
     *  than one take turns on the same phone. */
    built?: ShotId[];
    journey?: ShotId[];
    fan?: [ShotId, ShotId, ShotId];
    /** A full-length screenshot of the desktop page. When present, the main
     *  window scrolls through it as the visitor scrolls past (add the file to
     *  SHOTS and name it here). */
    fullPage?: ShotId;
    /** A scroll story for the Work page: one screen per step, its copy under
     *  `projects:<id>.story.<key>`. */
    story?: { shot: ShotId; key: string }[];
    /** `video` plays over the first shot, on the phone itself. */
    updates?: { shots: ShotId[]; key: string; video?: LoopVideo }[];
    /** The one update that needs the width of a window. Phones leave it out. */
    wideUpdate?: { shot: ShotId; key: string; video: LoopVideo };
    /** A silent screen recording laid over the main window's screenshot, in
     *  `public/screens/`. Its first frame should be that screenshot. */
    video?: LoopVideo;
  }
> = {
  omnibus: {
    // The still is the first frame of the recording: the home page, a ride
    // picked on the live map, its departures and a seat.
    desktop: "omnibusFlowStart",
    phones: ["omnibusSeats", "omnibusRide", "omnibusHomeMobile", "omnibusMobile"],
    windows: ["omnibusResults", "omnibusBooking"],
    video: { mp4: "/screens/omnibus-tour.mp4" },
    wideUpdate: { shot: "omnibusMap", key: "map", video: { mp4: "/screens/omnibus-map.mp4" } },
    updates: [
      { shots: ["omnibusRide"], key: "ride", video: { mp4: "/screens/omnibus-ride.mp4" } },
      { shots: ["omnibusSeats"], key: "seats", video: { mp4: "/screens/omnibus-seats.mp4" } },
      { shots: ["omnibusTicket"], key: "ticket", video: { mp4: "/screens/omnibus-ticket.mp4" } },
    ],
  },
  boowie: {
    phones: ["boowieReading", "boowieReader", "boowiePlayer"],
    journey: ["boowieStore", "boowieBook", "boowieReading"],
    fan: ["boowieAppearance", "boowieReader", "boowieContents"],
    built: ["boowieReader", "boowiePlayer"],
    story: [
      { shot: "boowieReader", key: "reader" },
      { shot: "boowiePageTurn", key: "pageTurn" },
      { shot: "boowieSounds", key: "sounds" },
      { shot: "boowiePlayer", key: "player" },
    ],
    updates: [
      { shots: ["boowiePageTurn"], key: "pageTurn" },
      { shots: ["boowieSounds"], key: "sounds" },
      { shots: ["boowieDictionary", "boowieQuote"], key: "select" },
      { shots: ["boowieMap", "boowieStats"], key: "map" },
      { shots: ["boowieAchievements"], key: "achievements" },
      { shots: ["boowieYear", "boowieYearDays"], key: "year" },
    ],
  },
  wovie: {
    // A film page, because that is where the backdrop turns into the trailer.
    // The still is the recording's first frame, so the fade into the video
    // shows nothing until the trailer itself comes in.
    desktop: "wovieFilmHero",
    phones: [],
    windows: ["wovieHome", "wovieTrailer", "wovieSignup"],
    video: { mp4: "/screens/wovie-hero.mp4" },
  },
  "jo-plokhina": {
    desktop: "plokhinaHome",
    phones: ["plokhinaProductMobile"],
    windows: ["plokhinaCatalog", "plokhinaProduct"],
  },
};

export function hasScreens(project: ProjectCase) {
  return project.slug in BY_PROJECT;
}

/** Two small pictures for the product's buttons: what "Open" opens, and what the case study shows. */
export function projectPreviews(project: ProjectCase) {
  const set = BY_PROJECT[project.slug];
  if (!set) return [];
  const [first, second] = [set.desktop, ...set.phones, ...(set.windows ?? [])].filter((id) => id !== undefined);
  return [first, second].map((id) => SHOTS[id]);
}

/** The big window of a composition: scrolling when there is a full-page
 *  shot, playing when there is a recording. */
function MainWindow({
  shot,
  full,
  host,
  video,
}: {
  shot: Shot;
  full?: Shot;
  host: string;
  video?: LoopVideo;
}) {
  if (full)
    return <ScrollingWindow src={full.src} alt={full.alt} host={host} />;
  return (
    <BrowserFrame
      shot={shot}
      host={host}
      overlay={video ? <WindowVideo video={video} /> : undefined}
    />
  );
}

/** Phones in a row on large screens, a swipeable strip on small ones. */
function PhoneRow({ shots }: { shots: Shot[] }) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pt-2 pb-12 sm:-mx-6 sm:px-6 md:mx-0 md:justify-center md:gap-8 md:overflow-visible md:px-0">
      {shots.map((s, i) => (
        <Reveal
          key={s.alt}
          delay={i * 0.08}
          className="w-[62%] max-w-[260px] shrink-0 snap-center md:w-[30%]"
        >
          <PhoneFrame shot={s} />
        </Reveal>
      ))}
    </div>
  );
}

/** Browser windows you swipe through: desktop-only projects on a phone. */
function WindowRow({ shots, host }: { shots: Shot[]; host: string }) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-2 pb-12 sm:-mx-6 sm:px-6">
      {shots.map((s) => (
        <BrowserFrame
          key={s.alt}
          shot={s}
          host={host}
          className="w-[86%] shrink-0 snap-center"
        />
      ))}
    </div>
  );
}

/**
 * One project's screenshots. With a desktop shot and a phone shot: the
 * browser window with the phone leaning on its corner (large screens), the
 * phone alone (small). With desktop shots only: the other windows on a
 * carousel under the first (large), a row of windows to swipe (small).
 */
export function ProductShots({
  project,
  t,
  gallery = false,
  story = false,
}: {
  project: ProjectCase;
  t: Translate;
  /** Work page: tell the product as a scroll story on large screens when it
   *  has one. */
  story?: boolean;
  /** Case studies: on large screens, the windows that do not fit the
   *  composition follow it as a row. Small screens swipe through all of
   *  them anyway. */
  gallery?: boolean;
}) {
  const set = BY_PROJECT[project.slug];
  if (!set) return null;
  const phones = set.phones.map((id) => shot(id, t));

  if (!set.desktop && story && set.story) {
    const steps = set.story.map((s) => ({
      ...shot(s.shot, t),
      title: t(`projects:${project.id}.story.${s.key}.title`),
      body: t(`projects:${project.id}.story.${s.key}.body`),
    }));
    return (
      <>
        <div className="hidden md:block">
          <PhoneStory steps={steps} />
        </div>
        <div className="md:hidden">
          <PhoneRow shots={steps} />
        </div>
      </>
    );
  }

  if (!set.desktop && gallery && set.journey) {
    const [left, center, right] = set.fan ?? [];
    return (
      <>
        <PhoneRow shots={set.journey.map((id) => shot(id, t))} />
        {left && center && right && (
          <div className="mt-6 md:mt-16">
            <PhoneFan
              left={shot(left, t)}
              center={shot(center, t)}
              right={shot(right, t)}
            />
          </div>
        )}
      </>
    );
  }

  if (!set.desktop) return <PhoneRow shots={phones} />;

  const desktop = shot(set.desktop, t);
  const fullPage = set.fullPage ? shot(set.fullPage, t) : undefined;

  if (phones.length === 0) {
    const windows = (set.windows ?? []).map((id) => shot(id, t));
    return (
      <>
        <div className="hidden md:block">
          <WindowStack
            main={desktop}
            full={fullPage}
            stack={windows}
            host={project.host}
            video={set.video}
          />
        </div>
        <div className="md:hidden">
          <WindowRow shots={[desktop, ...windows]} host={project.host} />
        </div>
      </>
    );
  }

  // A case study plays some of these screens further down, under "What's
  // new", so here the window leans on another phone and the swipe row leaves
  // them out. The Work page has no such section and leads with them.
  const later = gallery ? (set.updates ?? []).flatMap((u) => u.shots) : [];
  const others = set.phones.filter((id) => !later.includes(id)).map((id) => shot(id, t));
  const lead = others[0] ?? phones[0];
  const windows = gallery ? (set.windows ?? []).map((id) => shot(id, t)) : [];

  return (
    <>
      <div className="relative mx-auto hidden max-w-[980px] pb-[6%] text-left md:block">
        <Reveal className="w-[86%]">
          <MainWindow
            shot={desktop}
            full={fullPage}
            host={project.host}
            video={set.video}
          />
        </Reveal>
        <Reveal
          from="right"
          delay={0.15}
          className="absolute right-0 bottom-0 w-[23%]"
        >
          <PhoneFrame shot={lead} />
        </Reveal>
      </div>
      {windows.length > 0 && (
        <div className="mt-16 hidden items-start gap-8 md:grid md:grid-cols-2">
          {windows.map((w, i) => (
            <Reveal key={w.alt} delay={i * 0.08}>
              <BrowserFrame shot={w} host={project.host} />
            </Reveal>
          ))}
        </div>
      )}
      <div className="md:hidden">
        {gallery && others.length > 1 ? (
          <PhoneRow shots={others} />
        ) : (
          <PhoneFrame shot={lead} className="mx-auto w-[64%] max-w-[260px]" />
        )}
      </div>
    </>
  );
}

/**
 * The opening picture of the Work page and the phone home: two products at
 * once. Large screens: Omnibus in a browser, Boowie's player on a phone
 * leaning on it. Small screens: the two phone shots side by side.
 */
export function HeroShots({
  t,
  omnibusHost,
}: {
  t: Translate;
  omnibusHost: string;
}) {
  const desktop = shot("omnibusDesktop", t);
  const player = shot("boowiePlayer", t);
  const mobile = shot("omnibusHomeMobile", t);

  return (
    <>
      <div className="relative mx-auto hidden max-w-[1040px] pb-[7%] text-left md:block">
        <Reveal className="w-[84%]">
          <BrowserFrame shot={desktop} host={omnibusHost} />
        </Reveal>
        <Reveal
          from="right"
          delay={0.15}
          className="absolute right-[2%] bottom-0 w-[22%]"
        >
          <PhoneFrame shot={player} />
        </Reveal>
      </div>
      <div className="flex items-end justify-center gap-4 md:hidden">
        <PhoneFrame shot={mobile} className="w-[46%] max-w-[220px]" />
        <PhoneFrame shot={player} className="w-[46%] max-w-[220px]" />
      </div>
    </>
  );
}

/**
 * The station card on the 3D home: the product's screenshots sized for a
 * panel that has to fit a 13" screen next to the planet. A browser window with
 * the phone leaning on it, or a row of phones at a fixed height.
 */
export function DockShots({
  project,
  t,
}: {
  project: ProjectCase;
  t: Translate;
}) {
  const set = BY_PROJECT[project.slug];
  if (!set) return null;
  const phones = set.phones.map((id) => shot(id, t));

  if (set.desktop) {
    const desktop = shot(set.desktop, t);
    const phone = phones[0];
    return (
      <div className={cn("relative", phone && "pb-[6%]")}>
        <div
          className={cn(
            "overflow-hidden rounded-lg border border-white/15 bg-black",
            phone && "w-[84%]",
          )}
        >
          <div
            className="flex h-7 items-center gap-1.5 border-b border-white/12 bg-white/5 px-3"
            aria-hidden
          >
            <span className="size-2 rounded-full bg-white/22" />
            <span className="size-2 rounded-full bg-white/22" />
            <span className="size-2 rounded-full bg-white/22" />
            <span className="ml-2 truncate text-label text-zinc">
              {project.host}
            </span>
          </div>
          <Image
            src={desktop.src}
            alt={desktop.alt}
            sizes="460px"
            className="block h-auto w-full"
          />
        </div>
        {phone && (
          <div className="absolute right-0 bottom-0 w-[22%] overflow-hidden rounded-[16px] border-[3px] border-[#1c1c20] bg-black">
            <Image
              src={phone.src}
              alt={phone.alt}
              sizes="120px"
              className="block h-auto w-full"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex justify-center gap-3">
      {phones.map((p) => (
        <div
          key={p.alt}
          className="overflow-hidden rounded-[18px] border-[3px] border-[#1c1c20] bg-black"
        >
          <Image
            src={p.src}
            alt={p.alt}
            sizes="130px"
            className="block h-[230px] w-auto deck-short:h-[170px]"
          />
        </div>
      ))}
    </div>
  );
}

export function hasUpdates(project: ProjectCase) {
  return Boolean(BY_PROJECT[project.slug]?.updates?.length);
}

export function UpdateShots({
  project,
  t,
}: {
  project: ProjectCase;
  t: Translate;
}) {
  const { updates: items, wideUpdate: wide } = BY_PROJECT[project.slug] ?? {};
  if (!items?.length) return null;
  const copy = (key: string) => (
    <>
      <h3 className="text-copy leading-snug font-semibold text-white">
        {t(`projects:${project.id}.updates.${key}.title`)}
      </h3>
      <p className="mt-2 text-body leading-relaxed text-zinc">
        {t(`projects:${project.id}.updates.${key}.body`)}
      </p>
    </>
  );
  return (
    <>
      {wide && (
        <Reveal className="mb-20 hidden md:block">
          <figure>
            <BrowserFrame
              shot={shot(wide.shot, t)}
              host={project.host}
              overlay={<WindowVideo video={wide.video} />}
            />
            <figcaption className="mt-6 max-w-2xl">{copy(wide.key)}</figcaption>
          </figure>
        </Reveal>
      )}
      <div className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pt-2 pb-6 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-16 md:overflow-visible md:px-0 lg:grid-cols-3">
      {items.map((u, i) => {
        const shots = u.shots.map((id) => shot(id, t));
        return (
          <Reveal
            key={u.key}
            delay={(i % 3) * 0.08}
            className="w-[70%] max-w-[300px] shrink-0 snap-center md:w-auto md:max-w-none"
          >
            <figure>
              {shots.length > 1 ? (
                <PhoneSwitch
                  shots={shots}
                  interval={3000 + i * 350}
                  className="mx-auto w-full max-w-[250px]"
                />
              ) : (
                <PhoneFrame
                  shot={shots[0]}
                  className="mx-auto w-full max-w-[250px]"
                  overlay={u.video && <WindowVideo video={u.video} />}
                />
              )}
              <figcaption className="mt-6 md:mx-auto md:max-w-[300px]">{copy(u.key)}</figcaption>
            </figure>
          </Reveal>
        );
      })}
      </div>
    </>
  );
}

export function hasBuiltShot(project: ProjectCase) {
  return Boolean(BY_PROJECT[project.slug]?.built?.length);
}

/** The screen that shows the mechanism a case study's "How it is built" is
 *  about: Boowie's same book read and then listened, one place for both. */
export function BuiltShot({
  project,
  t,
}: {
  project: ProjectCase;
  t: Translate;
}) {
  const ids = BY_PROJECT[project.slug]?.built;
  if (!ids?.length) return null;
  if (ids.length > 1) {
    return (
      <PhoneSwitch
        shots={ids.map((id) => shot(id, t))}
        className="mx-auto w-[64%] max-w-[300px]"
      />
    );
  }
  return (
    <PhoneFrame
      shot={shot(ids[0], t)}
      className="mx-auto w-[64%] max-w-[300px]"
    />
  );
}

/** A station on the 3D home: the product's desktop screen in a browser window. */
export function StationWindow({
  project,
  t,
  className,
}: {
  project: ProjectCase;
  t: Translate;
  className?: string;
}) {
  const id = BY_PROJECT[project.slug]?.desktop;
  if (!id) return null;
  return (
    <BrowserFrame
      shot={shot(id, t)}
      host={project.host}
      className={className}
    />
  );
}

/** A station on the 3D home: one of the product's phone screens, by its place in the list. */
export function StationPhone({
  project,
  t,
  index = 0,
  className,
}: {
  project: ProjectCase;
  t: Translate;
  index?: number;
  className?: string;
}) {
  const id = BY_PROJECT[project.slug]?.phones[index];
  if (!id) return null;
  return (
    <PhoneFrame
      shot={shot(id, t)}
      className={className}
    />
  );
}

/** A product's picture for a menu card: its desktop screen, or a phone screen on black. */
export function ProjectThumb({
  project,
  t,
}: {
  project: ProjectCase;
  t: Translate;
}) {
  const set = BY_PROJECT[project.slug];
  const id = set?.desktop ?? set?.phones[0];
  if (!set || !id) return null;
  const s = shot(id, t);
  return set.desktop ? (
    <Image
      src={s.src}
      alt={s.alt}
      fill
      sizes="(min-width: 1024px) 880px, 90vw"
      className="object-cover object-top"
    />
  ) : (
    <PhoneShell className="absolute top-[6%] left-1/2 aspect-[9/19] h-[88%] -translate-x-1/2">
      <Image
        src={s.src}
        alt={s.alt}
        sizes="(min-width: 768px) 260px, 60vw"
        quality={90}
        className="block h-auto w-full"
      />
    </PhoneShell>
  );
}
