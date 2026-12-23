"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import { PROJECTS } from "../projects";

const PRODUCTS = PROJECTS.filter((p) => !p.client);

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

function OpenThem() {
  const { t } = useTranslation("common");
  return (
    <ul>
      {PRODUCTS.filter((p) => p.liveUrl).map((p) => (
        <li key={p.slug}>
          <a
            href={p.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 py-1.5 text-copy font-medium text-comet hover:underline"
          >
            <span className="size-2.5 rounded-full" style={{ background: p.color }} />
            {t("project.openNamed", { name: p.name })}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Statuses() {
  const { t } = useTranslation("projects");
  const rows = PRODUCTS.map((p) => {
    const target = p.metrics.find((m) => m.basis === "target");
    return {
      name: p.name,
      status: t(`status.${p.status}`),
      goal: target && `${t(`${p.id}.metrics.${target.id}.label`)}: ${target.value}, ${t("basis.target.label").toLowerCase()}`,
    };
  });
  return (
    <dl>
      {rows.map((r) => (
        <div key={r.name} className="grid grid-cols-[auto_1fr] gap-x-4 py-1.5 text-copy">
          <dt className="font-medium text-white">{r.name}</dt>
          <dd className="text-right text-platinum">{r.status}</dd>
          {r.goal && <dd className="col-span-2 text-meta text-zinc">{r.goal}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Each promise with its evidence: a term put plainly, products to open, statuses as they are. */
export function Proofs({ items }: { items: { label: string; body: string }[] }) {
  const evidence = [PlainWords, OpenThem, Statuses];
  return items.map((p, i) => {
    const Evidence = evidence[i];
    return (
      <div
        key={p.label}
        className="grid gap-6 border-t border-line py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16 md:py-14"
      >
        <div>
          <h3 className="text-[clamp(1.9rem,4.6vw,3.4rem)] leading-[1.04] font-bold tracking-[-0.045em] text-white">
            {p.label}
          </h3>
          <p className="mt-3 text-copy leading-relaxed text-zinc">{p.body}</p>
        </div>
        <div>{Evidence && <Evidence />}</div>
      </div>
    );
  });
}
