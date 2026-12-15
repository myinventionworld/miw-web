import Link from "next/link";
import { ViewTransition } from "react";
import { localeHref } from "@/modules/i18n";
import { cn } from "@/shared/lib/cn";
import { CROSSFADE } from "@/shared/lib/landing";
import { Logo } from "@/shared/ui/logo";
import { Glide } from "./glide";
import { HEADER } from "./header-frame";
import { LocaleMenu } from "./locale-menu";
import { NAV, START_HREF, type NavId, type NavLabel } from "./nav";
import { TakeoffLink } from "./takeoff-link";

export interface SiteHeaderText {
  nav: Record<NavLabel, string>;
  start: string;
  startShort: string;
  logoAria: string;
}

export function siteHeaderText(t: (key: string) => string): SiteHeaderText {
  return {
    nav: {
      services: t("nav.services"),
      products: t("nav.products"),
      team: t("nav.team"),
      contact: t("nav.contact"),
      work: t("nav.work"),
      aboutUs: t("nav.aboutUs"),
    },
    start: t("nav.bookCall"),
    startShort: t("nav.contact"),
    logoAria: t("brand.deckAria"),
  };
}

export function SiteHeader({
  locale,
  text,
  active,
  onHome = false,
}: {
  locale: string;
  text: SiteHeaderText;
  active?: NavId;
  onHome?: boolean;
}) {
  const href = (to: string) =>
    onHome && to.startsWith("/#") ? to.slice(1) : localeHref(locale, to);
  const flies = (to: string) => !onHome && (to === "/" || to.startsWith("/#"));
  const go = (
    to: string,
    props: Omit<React.ComponentProps<typeof Link>, "href"> & { "data-glide"?: string },
  ) =>
    flies(to) ? (
      <TakeoffLink href={href(to)} back={to === "/"} {...props} />
    ) : (
      <Link href={href(to)} transitionTypes={[CROSSFADE]} {...props} />
    );
  const item = (entry: (typeof NAV)[number]) =>
    go(entry.href, {
      key: entry.id,
      "data-glide": entry.id,
      "aria-current": active === entry.id ? "page" : undefined,
      className: cn(HEADER.item, active === entry.id ? HEADER.current : HEADER.idle),
      children: text.nav[entry.label],
    });

  return (
    <ViewTransition name="site-header" share="site-header" default="none">
      <header className={cn("sticky top-0 z-40", HEADER.bar)}>
        <div className={HEADER.row}>
          {go("/", { className: HEADER.logo, "aria-label": text.logoAria, children: <Logo /> })}

          <nav className={HEADER.nav}>
            <Glide current={active} className="flex items-stretch">
              {NAV.filter((e) => e.flight).map(item)}
            </Glide>
          </nav>

          <div className={HEADER.end}>
            <Glide current={active} className="flex items-stretch gap-1">
              {NAV.filter((e) => !e.flight).map(item)}
            </Glide>
            <span aria-hidden className={HEADER.divider} />
            <LocaleMenu className="hidden sm:flex" />
            {go(START_HREF, {
              className: HEADER.cta,
              children: (
                <>
                  <span className="hidden sm:inline">{text.start}</span>
                  <span className="sm:hidden">{text.startShort}</span>
                </>
              ),
            })}
          </div>
        </div>
      </header>
    </ViewTransition>
  );
}
