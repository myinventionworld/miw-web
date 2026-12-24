"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CONTACT_EMAIL } from "@/modules/contact";
import { LocaleLink } from "@/modules/i18n";
import { cn } from "@/shared/lib/cn";
import { LocaleSwitch } from "./locale-switch";

function CopyEmail() {
  const { t } = useTranslation("common");
  const [copied, setCopied] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={t("footer.copyEmail")}
        title={copied ? t("footer.copied") : t("footer.copyEmail")}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          } catch {
            setCopied(false);
          }
        }}
        className="flex size-8 shrink-0 items-center justify-center rounded-md text-zinc transition-colors hover:bg-white/8 hover:text-white"
      >
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="size-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
        >
          {copied ? (
            <path
              d="M4.5 10.5l3.5 3.5 7.5-8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <rect x="7" y="7" width="9.5" height="9.5" rx="2" />
              <path
                d="M13 4.5V4a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 4v6.5A1.5 1.5 0 0 0 5 12h.5"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? t("footer.copied") : ""}
      </span>
    </>
  );
}

/** The page has just asked for the project, so the footer only adds what is not on it: the address, the terms, the language. */
export function BigFooter({ className }: { className?: string }) {
  const { t } = useTranslation("common");

  return (
    <footer className={cn("theme-light", className)}>
      <div className="border-t border-line bg-carbon">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:px-8 md:py-12">
          <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
            <LocaleLink
              href="/"
              aria-label={t("brand.logoAria")}
              className="inline-flex text-[1.75rem] leading-none font-bold tracking-[-0.035em] text-white"
            >
              M<span className="text-comet">I</span>W
            </LocaleLink>
            <div>
              <div className="flex items-center gap-1">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-lead font-medium break-all text-comet underline-offset-4 hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
                <CopyEmail />
              </div>
              <p className="text-meta text-zinc">{t("footer.replyIn")}</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5 text-meta text-zinc">
            <p suppressHydrationWarning>
              © {new Date().getFullYear()} {t("brand.tagline")}
            </p>
            <div className="flex items-center gap-x-5">
              <nav aria-label={t("footer.legal")}>
                <LocaleLink href="/terms" className="-my-2 rounded-md py-2 transition-colors hover:text-white">
                  {t("footer.terms")}
                </LocaleLink>
              </nav>
              <LocaleSwitch />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
