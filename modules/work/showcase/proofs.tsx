"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";

function PlainWords() {
  const { t } = useTranslation("about");
  const [plain, setPlain] = useState(false);
  return (
    <div>
      <div className="grid min-h-[4.75rem] items-start text-copy leading-snug" aria-live="polite">
        {[
          { on: !plain, text: t("proof.jargon"), className: "font-mono text-small leading-relaxed text-zinc" },
          { on: plain, text: t("proof.plain"), className: "font-semibold text-white" },
        ].map((line) => (
          <p
            key={line.text}
            aria-hidden={!line.on}
            className={cn(
              "col-start-1 row-start-1 transition-[clip-path,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]",
              line.className,
              line.on ? "opacity-100 [clip-path:inset(0_0_0_0)]" : "opacity-0 [clip-path:inset(0_100%_0_0)]",
            )}
          >
            {line.text}
          </p>
        ))}
      </div>
      <button
        type="button"
        data-plain
        onClick={() => setPlain((v) => !v)}
        className="mt-2 text-body font-medium text-comet hover:underline"
      >
        {plain ? t("proof.jargonLabel") : t("proof.plainLabel")}
      </button>
    </div>
  );
}

/** What we promise. The first one can be tried on the spot. */
export function Proofs({ items }: { items: { label: string; body: string }[] }) {
  const [first, ...rest] = items;
  return (
    <>
      <div className="grid gap-6 border-t border-line py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16 md:py-14">
        <Pledge {...first} />
        <PlainWords />
      </div>
      <div className="grid gap-x-16 md:grid-cols-2">
        {rest.map((p) => (
          <div key={p.label} className="border-t border-line py-10 md:py-14">
            <Pledge {...p} />
          </div>
        ))}
      </div>
    </>
  );
}

function Pledge({ label, body }: { label: string; body: string }) {
  return (
    <div>
      <h3 className="text-[clamp(1.9rem,4.6vw,3.4rem)] leading-[1.04] font-bold tracking-[-0.045em] text-white">{label}</h3>
      <p className="mt-3 text-copy leading-relaxed text-zinc">{body}</p>
    </div>
  );
}
