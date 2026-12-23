"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import { LocaleLink } from "@/modules/i18n";
import { cn } from "@/shared/lib/cn";
import type { ProjectCase } from "../projects";
import { projectPreviews } from "./screens";
import s from "./product-buttons.module.css";

const paint = (project: ProjectCase) => ({ "--c": project.color, "--k": project.ink }) as CSSProperties;

/**
 * "Open" and "Case study" as an object from the product's own world: a bus
 * ticket, a book with a bookmark, a cinema ticket, a price tag.
 */
export function ProductTicket({
  project,
  solo = false,
  className,
}: {
  project: ProjectCase;
  /** Only "Open", for the case study itself. */
  solo?: boolean;
  className?: string;
}) {
  const { t } = useTranslation(["projects", "common"]);
  const caseHref = `/work/${project.slug}`;

  return (
    <div className={cn(s.ticketBox, className)} style={paint(project)}>
      <div className={s.ticket} data-shape={project.slug} data-solo={solo || undefined}>
        {project.liveUrl ? (
          <>
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={s.main}>
              <span className={s.face}>
                {t("common:project.openNamed", { name: project.name })}
                <small>{t(`${project.id}.openHint`)}</small>
              </span>
            </a>
            {!solo && (
              <LocaleLink href={caseHref} className={s.stub}>
                <span className={s.face}>
                  <span>
                    {t("common:project.caseStudy")}
                    <span className="sr-only">: {project.name}</span>
                  </span>
                </span>
              </LocaleLink>
            )}
          </>
        ) : (
          <LocaleLink href={caseHref} className={s.main}>
            <span className={s.face}>
              <span>
                {t("common:project.caseStudy")}
                <span className="sr-only">: {project.name}</span>
              </span>
              <small>{t(`${project.id}.caseHint`)}</small>
            </span>
          </LocaleLink>
        )}
      </div>
    </div>
  );
}

/** The same two links as big lines that fill with the product's colour and show its screen. */
export function ProductLines({ project, className }: { project: ProjectCase; className?: string }) {
  const { t } = useTranslation(["projects", "common"]);
  const previews = projectPreviews(project);
  const picture = (src: (typeof previews)[number] | undefined) =>
    src && (
      <span aria-hidden className={s.preview}>
        <Image src={src} alt="" sizes="256px" />
      </span>
    );

  return (
    <div className={cn(s.lineBox, className)} style={paint(project)}>
      <div className={s.lines}>
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={s.line} data-lead>
            {t("common:project.openNamed", { name: project.name })}
            <small>{t(`environment.${project.environment}`)}</small>
            {picture(previews[0])}
          </a>
        )}
        <LocaleLink href={`/work/${project.slug}`} className={s.line} data-lead={project.liveUrl ? undefined : true}>
          <span>
            {t("common:project.caseStudy")}
            <span className="sr-only">: {project.name}</span>
          </span>
          <small>{t(`${project.id}.caseHint`)}</small>
          {picture(previews[1])}
        </LocaleLink>
      </div>
    </div>
  );
}
