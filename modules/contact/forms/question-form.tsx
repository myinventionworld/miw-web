"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { CONTACT_EMAIL } from "../contact";
import { BUDGETS, ENGAGEMENTS, TIMELINES } from "../options";
import type { FormField } from "../use-enquiry";
import { FormNotes, Receipt, SendButton } from "./parts";
import { useEnquiryForm } from "./use-enquiry-form";
import s from "./question-form.module.css";

const ORDER: readonly FormField[] = ["name", "email", "scope"];

const STEPS = [
  { id: "need", options: ENGAGEMENTS, labels: "engagements", hint: "needHint", color: "#f0afcb" },
  { id: "budget", options: BUDGETS, labels: "budgets", hint: "budgetHint", color: "#ea8a55" },
  { id: "timeline", options: TIMELINES, labels: "timelines", hint: null, color: "#f4bc4b" },
] as const;

const tint = (color: string) => ({ "--c": color }) as CSSProperties;

/** One question on the screen at a time. Answers collect on top and can be changed from there. */
export function QuestionForm({ id, aside }: { id: string; aside?: ReactNode }) {
  const { t } = useTranslation("console");
  const form = useEnquiryForm({ theme: "dark", order: ORDER });
  const { draft, set, status, wrong } = form;
  const [at, setAt] = useState(0);
  const band = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = STEPS[at];
  const sent = status.kind === "delivered";

  const label = (i: number, value: string) =>
    t(`${STEPS[i].labels}.${value}${STEPS[i].id === "need" ? ".label" : ""}`);

  function go(next: number) {
    setAt(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      band.current?.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    });
  }

  function pick(value: string) {
    set({ [step.id]: value });
    go(at + 1);
  }

  const latest = useRef(pick);
  useEffect(() => {
    latest.current = pick;
  });
  useEffect(() => {
    if (!step || sent) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const r = band.current?.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (e.ctrlKey || e.metaKey || e.altKey || el.closest("input, textarea, select")) return;
      if (!r || r.top > middle || r.bottom < middle) return;
      const option = /^[1-9]$/.test(e.key) ? step.options[Number(e.key) - 1] : undefined;
      if (option) latest.current(option);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [step, sent]);

  const back = at > 0 && (
    <button type="button" onClick={() => go(at - 1)} className={s.back}>
      {t("questions.back")}
    </button>
  );

  return (
    <section ref={band} id={id} className={s.band} style={{ "--s": at } as CSSProperties}>
      <span aria-hidden data-band="dark" className={s.reach} />
      <div aria-hidden className={s.sky} />
      <div className={s.frame}>
        {sent ? (
          <Receipt
            title={t("receipt.sentTitle")}
            email={status.email}
            className={s.receipt}
            onAgain={() => {
              form.again();
              go(0);
            }}
          />
        ) : (
          <form {...form.bind} className={s.form}>
            <div className={s.trail}>
              {STEPS.slice(0, at).map((q, i) => {
                const value = draft[q.id];
                if (!value) return null;
                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={t("questions.change", { answer: label(i, value) })}
                    onClick={() => go(i)}
                    style={tint(q.color)}
                  >
                    {label(i, value)}
                  </button>
                );
              })}
            </div>

            {step ? (
              <div key={step.id} className={s.step} style={tint(step.color)}>
                <div>
                  <h2 ref={heading} tabIndex={-1} id={`${id}-question`}>
                    {t(`questions.${step.id}`)}
                  </h2>
                  {step.hint && (
                    <p className={s.hint} data-keys={step.id === "need" || undefined}>
                      {t(`questions.${step.hint}`)}
                    </p>
                  )}
                  {back}
                </div>
                <div role="group" aria-labelledby={`${id}-question`} className={s.options}>
                  {step.options.map((value, i) => (
                    <button key={value} type="button" aria-pressed={draft[step.id] === value} onClick={() => pick(value)}>
                      {label(at, value)}
                      <small aria-hidden>{i + 1}</small>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div key="you" className={s.step}>
                <div>
                  <h2 ref={heading} tabIndex={-1}>
                    {t("questions.contact")}
                  </h2>
                  <div className={s.aside}>{aside}</div>
                  {back}
                </div>
                <div className={s.fields}>
                  <input
                    name="name"
                    aria-label={t("form.name")}
                    aria-invalid={wrong === "name"}
                    placeholder={t("form.name")}
                    autoComplete="name"
                    value={draft.name}
                    onChange={(e) => set({ name: e.target.value })}
                  />
                  <input
                    name="email"
                    type="email"
                    inputMode="email"
                    aria-label={t("form.email")}
                    aria-invalid={wrong === "email"}
                    placeholder={t("form.email")}
                    autoComplete="email"
                    value={draft.email}
                    onChange={(e) => set({ email: e.target.value })}
                  />
                  <textarea
                    name="scope"
                    aria-label={t("form.scope")}
                    aria-invalid={wrong === "scope"}
                    placeholder={draft.need ? t(`engagements.${draft.need}.prompt`) : t("form.scope")}
                    value={draft.scope}
                    onChange={(e) => set({ scope: e.target.value })}
                  />
                  <SendButton form={form} label={t("form.send")} className={s.send} />
                  <FormNotes form={form} className={s.notes} />
                </div>
              </div>
            )}
          </form>
        )}
        <p className={s.write}>
          {t("form.orWrite")} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </div>
    </section>
  );
}
