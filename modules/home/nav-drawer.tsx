"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { LocaleLink } from "@/modules/i18n";
import type { NavId } from "@/modules/layout";
import { TEAM, facePhoto, initials } from "@/modules/team";
import {
  PROJECTS,
  ProjectThumb,
  hasScreens,
  type ProjectCase,
} from "@/modules/work";
import type { Section } from "@/shared/lib/landing";

import type { ProgramPoint } from "./stations";

const BUTTON = "btn btn-sm btn-ghost";

function Shell({
  id,
  line,
  actions,
  children,
}: {
  id: NavId;
  line: string;
  actions: ReactNode;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      id={`drawer-${id}`}
      initial={reduce ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0 } }
          : { opacity: 0, y: -12 }
      }
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="drawer absolute inset-x-0 top-full hidden lg:block"
      style={{ background: "rgb(7 10 24)" }}
    >
      <div className="px-8 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <p className="max-w-xl text-heading font-semibold tracking-[-0.03em] text-white">
            {line}
          </p>
          <div className="flex flex-wrap gap-2">{actions}</div>
        </div>
        {children}
      </div>
    </motion.div>
  );
}

function ProjectCard({
  project,
  onDismiss,
}: {
  project: ProjectCase;
  onDismiss: () => void;
}) {
  const { t } = useTranslation(["projects", "common"]);

  return (
    <LocaleLink
      href={`/work/${project.slug}`}
      onClick={onDismiss}
      className="group block"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-white/[0.08] bg-black transition-colors group-hover:border-white/30">
        {hasScreens(project) ? (
          <ProjectThumb project={project} t={(key: string) => t(key)} />
        ) : (
          <span
            aria-hidden
            className="flex size-full items-end p-4 text-heading leading-none font-bold tracking-[-0.04em]"
            style={{ background: project.color, color: project.ink }}
          >
            {project.name}
          </span>
        )}
      </div>
      <p className="mt-3 flex items-baseline justify-between gap-3">
        <span className="text-copy font-semibold tracking-[-0.01em] text-white">
          {project.name}
        </span>
        <span className="text-meta text-zinc">
          {t(`environment.${project.environment}`)}
        </span>
      </p>
      <p className="mt-1.5 text-small leading-relaxed text-platinum/80">
        {t(`${project.id}.short`)}
      </p>
    </LocaleLink>
  );
}

function Services({ onFly }: { onFly: (to: Section) => void }) {
  const { t } = useTranslation(["common", "stations", "about"]);
  const [, startups] = t("about:what.items", { returnObjects: true }) as ProgramPoint[];
  const program = t("stations:commerce.program", {
    returnObjects: true,
  }) as ProgramPoint[];

  return (
    <Shell
      id="services"
      line={t("nav.drawer.services")}
      actions={(["backend", "commerce"] as const).map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onFly(id)}
          className={BUTTON}
        >
          {t(`stations:${id}.nav`)}
        </button>
      ))}
    >
      <div className="grid grid-cols-4 gap-x-7">
        <div>
          <p className="text-small font-semibold text-zinc">{startups.label}</p>
          <p className="mt-3 border-t border-white/[0.08] py-3 text-body leading-relaxed text-white">{startups.body}</p>
        </div>
        <div className="col-span-3">
          <p className="text-small font-semibold text-zinc">
            {t("stations:commerce.nav")}
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-x-7">
            {program.map((p) => (
              <div key={p.label} className="border-t border-white/[0.08] py-3">
                <dt className="text-body font-semibold text-white">
                  {p.label}
                </dt>
                <dd className="mt-1 text-small leading-relaxed text-platinum/80">
                  {p.body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Shell>
  );
}

function Work({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useTranslation(["common", "projects"]);

  return (
    <Shell
      id="work"
      line={t("projects:index.title")}
      actions={
        <LocaleLink href="/work" onClick={onDismiss} className={BUTTON}>
          {t("footer.allWork")}
        </LocaleLink>
      }
    >
      <div className="grid grid-cols-4 gap-x-7">
        {PROJECTS.map((p) => (
          <ProjectCard key={p.slug} project={p} onDismiss={onDismiss} />
        ))}
      </div>
    </Shell>
  );
}

function About({ onDismiss }: { onDismiss: () => void }) {
  const { t } = useTranslation(["common", "stations", "about"]);

  return (
    <Shell
      id="about"
      line={t("nav.drawer.team")}
      actions={
        <LocaleLink href="/about" onClick={onDismiss} className={BUTTON}>
          {t("stations:team.link")}
        </LocaleLink>
      }
    >
      <ul className="grid grid-cols-4 gap-x-7 gap-y-5">
        {TEAM.map((person) => (
          <li
            key={person.id}
            className="flex items-center gap-3.5 border-t border-white/[0.08] pt-4"
          >
            {person.photo ? (
              <Image
                src={facePhoto(person.photo)}
                alt=""
                width={88}
                height={88}
                sizes="44px"
                className="size-11 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-small font-semibold text-platinum"
              >
                {initials(person.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-body font-semibold text-white">
                {person.name}
              </p>
              <p className="mt-0.5 text-meta leading-snug text-zinc">
                {t(`about:team.roles.${person.id}`)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

export function NavDrawer({
  id,
  onFly,
  onDismiss,
}: {
  id: NavId;
  onFly: (to: Section) => void;
  onDismiss: () => void;
}) {
  if (id === "services")
    return <Services onFly={onFly} />;
  if (id === "work") return <Work onDismiss={onDismiss} />;
  return <About onDismiss={onDismiss} />;
}
