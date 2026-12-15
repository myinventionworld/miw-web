"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { rememberLocale } from "@/modules/cookies";
import { i18nConfig, LOCALE_NAMES, swapLocale, useLocale, type Locale } from "@/modules/i18n";
import { cn } from "@/shared/lib/cn";
import { HEADER } from "./header-frame";

export function LocaleMenu({ className }: { className?: string }) {
  const active = useLocale();
  const pathname = usePathname();
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={cn("relative flex", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        aria-label={`${t("nav.language")}: ${LOCALE_NAMES[active as Locale]}`}
        className={cn(
          HEADER.control,
          "w-auto px-2 text-label font-semibold tracking-[0.04em] uppercase",
          open && "border-white/30 text-white",
        )}
      >
        {active}
      </button>

      {open && (
        <nav
          id={panel}
          aria-label={t("nav.language")}
          className="absolute top-full right-0 z-10 mt-2 w-44 rounded-md border border-white/12 bg-void p-1"
        >
          {i18nConfig.locales.map((locale) => (
            <Link
              key={locale}
              href={swapLocale(pathname, locale as Locale)}
              hrefLang={locale}
              lang={locale}
              aria-current={locale === active ? "true" : undefined}
              onClick={() => {
                rememberLocale(locale);
                setOpen(false);
              }}
              className={cn(
                "flex items-center justify-between rounded px-2.5 py-2 text-small transition-colors hover:bg-white/6",
                locale === active ? "text-white" : "text-zinc hover:text-white",
              )}
            >
              {LOCALE_NAMES[locale as Locale]}
              <span aria-hidden className="text-label tracking-[0.04em] text-steel uppercase">
                {locale}
              </span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
