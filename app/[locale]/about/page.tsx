import Link from "next/link";
import { locale as currentLocale } from "next/root-params";

import { BriefProvider, NeedRows } from "@/modules/contact";
import { EclipseHero, HeaderTone, Moonrise, PageTone } from "@/modules/layout";
import { PageLayout } from "@/modules/layout/server";
import { JsonLd, breadcrumbs, teamMembers } from "@/modules/seo";
import { TeamHorizon, type TeamMember, TEAM } from "@/modules/team";
import { ProductPlanets, Proofs } from "@/modules/work";
import { initTranslations, alternates, localeHref } from "@/modules/i18n";

/** `about:what.items` and `about:values.items` — a label and one sentence. */
interface Point {
  label: string;
  body: string;
}

export async function generateMetadata(props: PageProps<"/[locale]/about">) {
  const { locale } = await props.params;
  const { t } = await initTranslations(locale, ["about"]);

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates(locale, "/about"),
  };
}

/** One frame for every section, so the edges line up down the page. */
const FRAME = "mx-auto max-w-6xl px-4 sm:px-6 md:px-8";

/**
 * Who the team is, as one eclipse: the cover's ink body grows until it is the
 * page, the team and the products pass in the dark, and a blue moon rises with
 * the question we would ask first.
 */
export default async function AboutPage() {
  const locale = await currentLocale();
  const { t, i18n } = await initTranslations(locale, [
    "about",
    "projects",
    "stations",
    "common",
  ]);

  // One list for the team block and the cover. A line someone has not written
  // yet is left out, never shown as a placeholder.
  const people: TeamMember[] = TEAM.map((p) => {
    const lineKey = `team.lines.${p.id}`;
    const line = i18n.exists(lineKey, { ns: "about" }) ? t(lineKey) : "";
    return {
      id: p.id,
      name: p.name,
      role: t(`team.roles.${p.id}`),
      line: line || undefined,
      photo: p.photo,
      orbit: p.orbit,
    };
  });

  const what = t("what.items", { returnObjects: true }) as Point[];
  const values = t("values.items", { returnObjects: true }) as Point[];
  const start = localeHref(locale, "/#transmission");
  const work = localeHref(locale, "/work");

  return (
    <PageLayout active="about" bleed>
      <JsonLd
        graph={[
          breadcrumbs([
            { name: "MIW Labs", href: localeHref(locale, "/") },
            { name: t("common:nav.about"), href: localeHref(locale, "/about") },
          ]),
          ...teamMembers(Object.fromEntries(people.map((p) => [p.id, p.role]))),
        ]}
      />
      <HeaderTone />
      <EclipseHero
        people={people}
        eyebrow={t("eyebrow")}
        title={t("title")}
        lede={t("lede")}
        actions={
          <>
            <Link href={start} className="btn">
              {t("cta.action")}
            </Link>
            <Link href={work} className="btn btn-ghost">
              {t("work.action")}
            </Link>
          </>
        }
      />

      <PageTone tone="dark">
        <TeamHorizon people={people} title={t("team.title")} lede={t("team.lede")} hint={t("proof.dialHint")} />
        <ProductPlanets title={t("work.title")} workHref={work} />
        <section className="bg-void">
          <div className={`${FRAME} py-24 md:py-36`}>
            <h2 className="mb-10 text-copy-lg font-semibold text-zinc">{t("values.title")}</h2>
            <Proofs items={values} />
          </div>
        </section>
      </PageTone>

      <div className="bg-[#05070f]">
        <PageTone tone="blue">
          <Moonrise>
            <section className={`${FRAME} pt-32 pb-24 md:pt-44 md:pb-36`}>
              <h2 className="mx-auto max-w-4xl text-center text-[clamp(2.4rem,6.4vw,5.5rem)] leading-[0.98] font-bold tracking-[-0.055em] text-balance text-white">
                {t("cta.title")}
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-center text-[1.1875rem] leading-relaxed text-zinc">
                {t("cta.body")}
              </p>
              <BriefProvider>
                <div className="mt-16 grid gap-14 md:mt-24 md:grid-cols-2 md:gap-16">
                  {(["business", "startup"] as const).map((tab, i) => (
                    <div key={tab}>
                      <h3 className="mb-4 text-copy font-semibold text-zinc">{what[i].label}</h3>
                      <NeedRows tab={tab} startHref={start} />
                    </div>
                  ))}
                </div>
              </BriefProvider>
            </section>
          </Moonrise>
        </PageTone>
      </div>
    </PageLayout>
  );
}
