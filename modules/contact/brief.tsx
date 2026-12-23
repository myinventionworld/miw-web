"use client";

import Link from "next/link";
import { createContext, type ReactNode, useContext, useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import { type Brief, readBrief, saveBrief } from "./brief-store";
import { type ConsoleTab, type EngagementId, TAB_ENGAGEMENTS } from "./options";

const BriefContext = createContext<{
  brief: Brief;
  setNeed: (need: EngagementId | null) => void;
  setScope: (scope: string) => void;
} | null>(null);

function useBrief() {
  const value = useContext(BriefContext);
  if (!value) throw new Error("useBrief needs a BriefProvider");
  return value;
}

export function BriefProvider({ children }: { children: ReactNode }) {
  const [brief, setBrief] = useState<Brief>({ need: null, scope: "" });

  useEffect(() => {
    const saved = readBrief();
    if (saved) setBrief(saved);
  }, []);

  const update = (patch: Partial<Brief>) =>
    setBrief((b) => {
      const next = { ...b, ...patch };
      saveBrief(next);
      return next;
    });

  return (
    <BriefContext value={{ brief, setNeed: (need) => update({ need }), setScope: (scope) => update({ scope }) }}>
      {children}
    </BriefContext>
  );
}

/** What one audience can ask for. The chosen row opens on the question we would ask first. */
export function NeedRows({ tab, startHref }: { tab: ConsoleTab; startHref: string }) {
  const { t } = useTranslation(["console", "common"]);
  const { brief, setNeed, setScope } = useBrief();
  const base = useId();

  return (
    <ul className="border-b border-line">
      {TAB_ENGAGEMENTS[tab].map((id) => {
        const open = brief.need === id;
        const panel = `${base}-${id}`;
        return (
          <li key={id} className="border-t border-line">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panel}
              data-need={id}
              onClick={() => setNeed(open ? null : id)}
              className={cn(
                "group flex w-full items-center justify-between gap-4 py-4 text-left text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.04em] text-white transition-opacity duration-300 md:py-5",
                brief.need && !open && "opacity-60 hover:opacity-100",
              )}
            >
              {t(`engagements.${id}.label`)}
              <span
                aria-hidden
                className={cn(
                  "relative size-6 shrink-0 rounded-full border border-current transition-colors duration-300",
                  open ? "text-comet" : "text-steel group-hover:text-white",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-[3px] rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    open ? "scale-100" : "scale-0",
                  )}
                />
              </span>
            </button>
            <div
              id={panel}
              inert={!open}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className={cn("-mx-1 overflow-hidden px-1", open ? "min-h-px" : "min-h-0")}>
                <label className="block pt-1">
                  <span className="block text-copy leading-relaxed text-zinc">{t(`engagements.${id}.prompt`)}</span>
                  <textarea
                    value={brief.scope}
                    onChange={(e) => setScope(e.target.value)}
                    rows={3}
                    maxLength={4000}
                    className="mt-3 block w-full resize-none rounded-lg border border-steel bg-void px-4 py-3 text-lead leading-relaxed text-white focus:border-comet focus:outline-2 focus:outline-comet"
                  />
                </label>
                <Link href={startHref} className="btn mt-4 mb-7">
                  {t("common:nav.bookCall")}
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
