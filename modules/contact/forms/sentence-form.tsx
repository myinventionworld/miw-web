"use client";

import { type CSSProperties, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import { BUDGETS, ENGAGEMENTS, TIMELINES } from "../options";
import type { FormField } from "../use-enquiry";
import { FormNotes, Receipt, SendButton } from "./parts";
import { useEnquiryForm } from "./use-enquiry-form";
import s from "./sentence-form.module.css";

const ORDER: readonly FormField[] = ["name", "need", "email", "scope"];

const BLANKS = {
  need: { options: ENGAGEMENTS, words: "needs", labels: "engagements", color: "#f0afcb" },
  budget: { options: BUDGETS, words: "budgets", labels: "budgets", color: "#ea8a55" },
  timeline: { options: TIMELINES, words: "timelines", labels: "timelines", color: "#f4bc4b" },
} as const;

type Blank = keyof typeof BLANKS;
const BLANK_IDS = Object.keys(BLANKS) as Blank[];
const isBlank = (id: string): id is Blank => id in BLANKS;

const tint = (color: string) => ({ "--c": color }) as CSSProperties;

/** The enquiry as one sentence with blanks. A blank opens its answers underneath. */
export function SentenceForm({ title, className }: { title: string; className?: string }) {
  const { t } = useTranslation("console");
  const form = useEnquiryForm({ theme: "dark", order: ORDER });
  const { draft, set, status, wrong } = form;
  const [open, setOpen] = useState<Blank | null>("need");
  const shelf = useId();
  const box = useRef<HTMLDivElement>(null);

  const focus = (name: string) =>
    box.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus({ preventScroll: true });

  const label = (blank: Blank, id: string) =>
    t(`${BLANKS[blank].labels}.${id}${blank === "need" ? ".label" : ""}`);

  function pick(blank: Blank, id: string) {
    set({ [blank]: id });
    const next = BLANK_IDS.find((b) => b !== blank && !draft[b]) ?? null;
    setOpen(next);
    focus(next ?? (draft.email ? "scope" : "email"));
  }

  const part = (token: string) => {
    const id = token.slice(1, -1);
    if (!token.startsWith("{")) return token;
    if (isBlank(id)) {
      const value = draft[id];
      return (
        <button
          key={id}
          type="button"
          name={id}
          aria-expanded={open === id}
          aria-controls={shelf}
          data-set={value ? true : undefined}
          data-wrong={wrong === id || undefined}
          onClick={() => setOpen(open === id ? null : id)}
          className={s.blank}
          style={tint(BLANKS[id].color)}
        >
          {value ? t(`sentence.${BLANKS[id].words}.${value}`) : t(`sentence.${id}`)}
        </button>
      );
    }
    if (id !== "name" && id !== "email") return token;
    const placeholder = t(`sentence.${id}`);
    return (
      <input
        key={id}
        name={id}
        type={id === "email" ? "email" : "text"}
        inputMode={id === "email" ? "email" : undefined}
        autoComplete={id}
        aria-label={t(`form.${id}`)}
        aria-invalid={wrong === id}
        placeholder={placeholder}
        value={draft[id]}
        onChange={(e) => set({ [id]: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        className={s.input}
        style={{ "--w": `${Math.max(3, (draft[id] || placeholder).length) * 0.56 + 0.3}em` } as CSSProperties}
      />
    );
  };

  return (
    <section id="contact" className={cn(s.band, className)} aria-label={title}>
      <div ref={box} className={s.frame}>
        {status.kind === "delivered" ? (
          <Receipt
            title={t("receipt.sentTitle")}
            email={status.email}
            onAgain={() => {
              form.again();
              setOpen("need");
            }}
          />
        ) : (
          <form
            {...form.bind}
            onKeyDown={(e) => {
              if (e.key !== "Escape" || !open) return;
              focus(open);
              setOpen(null);
            }}
            className={s.form}
          >
            <h2 className={s.title}>{title}</h2>
            <p className={s.sentence}>{t("sentence.text").split(/(\{\w+\})/).map(part)}</p>
            <div id={shelf} role="group" aria-label={open ? t(`form.${open === "need" ? "engagement" : open}`) : undefined} className={s.shelf}>
              {open &&
                BLANKS[open].options.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={draft[open] === id}
                    onClick={() => pick(open, id)}
                    style={{ ...tint(BLANKS[open].color), animationDelay: `${i * 35}ms` }}
                  >
                    {label(open, id)}
                  </button>
                ))}
            </div>
            <div className={s.end}>
              <label className={s.task}>
                <span>{t("form.scope")}</span>
                <textarea
                  name="scope"
                  rows={2}
                  aria-invalid={wrong === "scope"}
                  placeholder={draft.need ? t(`engagements.${draft.need}.prompt`) : t("sentence.task")}
                  value={draft.scope}
                  onChange={(e) => set({ scope: e.target.value })}
                />
              </label>
              <SendButton form={form} label={t("form.send")} />
              <FormNotes form={form} className={s.notes} />
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
