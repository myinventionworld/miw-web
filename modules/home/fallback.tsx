"use client";

import { ViewTransition } from "react";
import { useTranslation } from "react-i18next";
import {
  TeamLine,
  TeamOrbit,
  type TeamMember,
  TEAM,
} from "@/modules/team";
import { LocaleLink } from "@/modules/i18n";
import {
  BigFooter,
  HeaderTone,
  SiteHeader,
  navForSection,
  siteHeaderText,
} from "@/modules/layout";
import { QuestionForm } from "@/modules/contact";

import {
  CommerceBand,
  ProductsBand,
  StartupsBand,
} from "./flat-stations";
import { HeroMap } from "./hero-map";
import { STATIONS } from "./stations";
import { useSectionInView } from "./use-section-in-view";
import { PAGE_TRANSITION } from "@/shared/lib/landing";

/**
 * The flat deck. Served to two audiences that want the same thing: browsers
 * without a GPU behind WebGL, and touch devices, where the scroll-pinned
 * camera has no wheel gesture to read and the station card fills the screen
 * anyway.
 *
 * Same content model as the flight deck — every string here is read from the
 * same locale files, so the two versions of the page cannot drift into
 * disagreeing about what the team does.
 *
 * Laid out like the light pages: white and grey bands instead of cards, one
 * big statement per section, and each product shown in the device it runs on.
 * It opens on the same night sky and the same Earth as the flight, drawn as
 * pictures.
 */
const SECTIONS = [...STATIONS.map((s) => s.id), "transmission"];

export function Fallback({ className }: { className?: string }) {
  const { t, i18n } = useTranslation([
    "common",
    "stations",
    "projects",
    "console",
    "about",
  ]);

  const people: TeamMember[] = TEAM.map((p) => {
    const lineKey = `about:team.lines.${p.id}`;
    return {
      id: p.id,
      name: p.name,
      role: t(`about:team.roles.${p.id}`),
      line: i18n.exists(lineKey) ? t(lineKey) || undefined : undefined,
      photo: p.photo,
      orbit: p.orbit,
    };
  });

  const section = useSectionInView(SECTIONS);

  return (
    <ViewTransition {...PAGE_TRANSITION.light} default="none">
      <div className={className}>
        <main className="theme-light min-h-screen bg-void">
          <HeaderTone />
          <SiteHeader
            locale={i18n.language}
            onHome
            active={navForSection(section)}
            text={siteHeaderText(t)}
          />

          <div data-sky className="theme-dark relative flex min-h-[calc(100svh-3.5rem)] flex-col bg-void">
            <span aria-hidden data-band="dark" className="absolute inset-x-0 -top-14 bottom-0" />
            <div className="sky-stars relative md:flex md:grow md:items-center">
              <section className="mx-auto max-w-3xl px-5 pt-12 pb-[clamp(1rem,(27rem-100vw)*0.95,6.5rem)] text-center sm:px-8 md:py-14">
                <h1 className="bg-void text-[clamp(2.4rem,10vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.05em] text-white md:text-[clamp(3.4rem,7vw,4.9rem)]">
                  {t("home.titleTop")} {t("home.titleBottom")}
                </h1>
                <p className="mt-5 bg-void text-copy-lg leading-relaxed text-zinc md:mx-auto md:max-w-2xl">
                  {t("home.lede")}
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <a href="#transmission" className="btn max-sm:pr-5">
                    {t("home.ctaContact")}
                  </a>
                  <LocaleLink href="/work" className="btn btn-ghost bg-void">
                    {t("home.ctaWork")}
                  </LocaleLink>
                </div>
              </section>
            </div>
            <HeroMap shape="phone" className="mt-auto md:hidden" />
            <HeroMap shape="wide" className="hidden md:block" />
          </div>

          <StartupsBand />
          <CommerceBand />
          <ProductsBand />

          <section>
            <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 md:max-w-5xl md:py-24">
              <p className="text-small font-semibold text-zinc">
                {t("stations:team.nav")}
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,8vw,2.6rem)] leading-[1.06] font-bold tracking-[-0.04em] text-white md:max-w-3xl md:text-[clamp(2.4rem,4vw,3.2rem)]">
                {t("stations:team.headline")}
              </h2>
              <p className="mt-4 text-copy leading-relaxed text-zinc md:max-w-2xl">
                {t("stations:team.lede")}
              </p>
              <div className="mt-12">
                <TeamOrbit
                  embedded
                  people={people}
                  title={t("about:team.title")}
                  hintPointer={t("about:team.hint")}
                  hintTouch={t("about:team.hintTouch")}
                />
              </div>
              <LocaleLink
                href="/about"
                className="mt-6 inline-block text-lead font-medium text-comet hover:underline"
              >
                {t("console:team.link")}
              </LocaleLink>
            </div>
          </section>

          <QuestionForm
            id="transmission"
            aside={
              <div className="theme-dark">
                <TeamLine line={t("console:team.line")} link={t("console:team.link")} />
              </div>
            }
          />
        </main>

        <BigFooter />
      </div>
    </ViewTransition>
  );
}
