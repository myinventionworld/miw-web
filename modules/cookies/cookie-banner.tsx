"use client";

import { useTranslation } from "react-i18next";

import { useLocale } from "@/modules/i18n";
import { cn } from "@/shared/lib/cn";
import { useAside } from "./aside";
import { setConsent, useConsent } from "./consent";

import s from "./cookie-banner.module.css";

const ANSWER =
  "h-10 min-w-12 shrink-0 rounded-md px-3.5 font-semibold transition-colors duration-300";

export function CookieBanner() {
  const locale = useLocale();
  const { t } = useTranslation("common");
  const consent = useConsent();
  const aside = useAside();

  if (consent !== null) return null;

  return (
    <section
      aria-label={t("cookies.label")}
      className={cn(
        "theme-dark fixed inset-x-3 bottom-3 z-[100] flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#11131c] p-1.5 pl-4 text-small text-white sm:right-6 sm:bottom-6 sm:left-auto",
        s.dock,
        aside && s.stowed,
      )}
    >
      <p className="mr-auto leading-tight sm:mr-3">{t("cookies.question")}</p>
      <button
        type="button"
        onClick={() => setConsent("accepted", locale)}
        className={cn(ANSWER, "bg-white text-[#11131c] hover:bg-platinum")}
      >
        {t("cookies.accept")}
      </button>
      <button
        type="button"
        onClick={() => setConsent("declined", locale)}
        className={cn(ANSWER, "bg-white/10 hover:bg-white/20")}
      >
        {t("cookies.decline")}
      </button>
    </section>
  );
}
