"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import { BUDGETS, ENGAGEMENTS } from "../options";
import type { FormField } from "../use-enquiry";
import { FormNotes, Receipt, SendButton } from "./parts";
import { useEnquiryForm } from "./use-enquiry-form";
import s from "./postcard-form.module.css";

const ORDER: readonly FormField[] = ["scope", "name", "email"];
const FRAMES = 14;
const TILT = -1.2;

interface Point {
  x: number;
  y: number;
}

/**
 * The enquiry as a postcard. Once the server has it, the card flies to
 * `aim()`, a point in the viewport, and stays there as a dot.
 */
export function PostcardForm({
  aim,
  onLanded,
  faces,
  className,
}: {
  aim: () => Point | null;
  onLanded?: () => void;
  faces: string[];
  className?: string;
}) {
  const { t } = useTranslation("console");
  const form = useEnquiryForm({ theme: "light", order: ORDER });
  const { draft, set, status, wrong } = form;
  const [landed, setLanded] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<HTMLElement>(null);
  const sent = status.kind === "delivered";

  const calls = useRef({ aim, onLanded });
  useEffect(() => {
    calls.current = { aim, onLanded };
  });

  const card = form.bind.ref;
  useEffect(() => {
    if (!sent) return;
    let flying: Animation | undefined;
    const land = () => {
      setLanded(true);
      calls.current.onLanded?.();
    };
    const el = card.current;
    const to = calls.current.aim();
    const box = layer.current?.getBoundingClientRect();
    if (!el || !to || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      land();
      return;
    }

    const r = el.getBoundingClientRect();
    const from = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
    const side = Math.min(420, box.width * 0.3);
    const c1 = { x: from.x + side, y: from.y - 90 };
    const c2 = { x: to.x + side, y: to.y - 60 };
    path.current?.setAttribute("d", `M${from.x} ${from.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`);
    path.current?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 1150,
      delay: 150,
      easing: "cubic-bezier(.5,0,.2,1)",
      fill: "both",
    });

    const along = (k: number, a: number, b: number, c: number, d: number) => {
      const u = 1 - k;
      return u * u * u * a + 3 * u * u * k * b + 3 * u * k * k * c + k * k * k * d;
    };
    flying = el.animate(
      Array.from({ length: FRAMES + 1 }, (_, i) => {
        const k = i / FRAMES;
        const x = along(k, from.x, c1.x, c2.x, to.x) - from.x;
        const y = along(k, from.y, c1.y, c2.y, to.y) - from.y;
        const scale = Math.max(0.012, Math.pow(1 - k, 1.7));
        return {
          transform: `translate(${x}px, ${y}px) rotate(${TILT + k * 22}deg) scale(${scale})`,
          opacity: k > 0.96 ? 0 : 1,
        };
      }),
      { duration: 1300, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" },
    );
    flying.onfinish = land;
    return () => flying?.cancel();
  }, [sent, card]);

  useEffect(() => {
    if (!landed) return;
    let raf = requestAnimationFrame(function follow() {
      const p = calls.current.aim();
      if (dot.current) {
        dot.current.style.visibility = p ? "visible" : "hidden";
        if (p) dot.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
      }
      raf = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(raf);
  }, [landed]);

  return (
    <>
      <div ref={layer} aria-hidden className={s.sky}>
        {sent && !landed && (
          <svg className={s.trail}>
            <path ref={path} pathLength={1} />
          </svg>
        )}
        {landed && <i ref={dot} className={s.dot} />}
      </div>

      {sent && landed ? (
        <Receipt
          title={t("postcard.sentTitle")}
          email={status.email}
          className={s.receipt}
          onAgain={() => {
            setLanded(false);
            form.again();
          }}
        />
      ) : (
        <form {...form.bind} inert={sent} className={cn(s.card, "thin-scroll", className)}>
          <div className={s.left}>
            <h2>{t("postcard.title")}</h2>
            <textarea
              name="scope"
              aria-label={t("form.scope")}
              aria-invalid={wrong === "scope"}
              placeholder={draft.need ? t(`engagements.${draft.need}.prompt`) : t("postcard.task")}
              value={draft.scope}
              onChange={(e) => set({ scope: e.target.value })}
              className="thin-scroll"
            />
            <div role="group" aria-label={t("form.engagement")} className={s.chips}>
              <span aria-hidden>{t("form.engagement")}</span>
              {ENGAGEMENTS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={draft.need === id}
                  onClick={() => set({ need: draft.need === id ? undefined : id })}
                >
                  {t(`engagements.${id}.label`)}
                </button>
              ))}
            </div>
            <div role="group" aria-label={t("form.budget")} className={s.chips}>
              <span aria-hidden>{t("form.budget")}</span>
              {BUDGETS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={draft.budget === id}
                  onClick={() => set({ budget: draft.budget === id ? undefined : id })}
                >
                  {t(`budgets.${id}`)}
                </button>
              ))}
            </div>
          </div>

          <div className={s.right}>
            <div aria-hidden className={s.stamp}>
              <div>
                <b>
                  MIW Labs
                  <br />
                  Praha
                </b>
                <span>
                  {faces.map((src) => (
                    <Image key={src} src={src} alt="" width={64} height={64} />
                  ))}
                </span>
              </div>
            </div>
            <p className={s.line}>
              <span>{t("postcard.to")}</span>
              <b>{t("postcard.team")}</b>
            </p>
            <label className={s.line} data-wrong={wrong === "name" || undefined}>
              <span>{t("postcard.from")}</span>
              <input
                name="name"
                aria-label={t("form.name")}
                aria-invalid={wrong === "name"}
                placeholder={t("postcard.name")}
                autoComplete="name"
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </label>
            <label className={s.line} data-wrong={wrong === "email" || undefined}>
              <span>{t("postcard.reply")}</span>
              <input
                name="email"
                type="email"
                inputMode="email"
                aria-label={t("form.email")}
                aria-invalid={wrong === "email"}
                placeholder={t("postcard.email")}
                autoComplete="email"
                value={draft.email}
                onChange={(e) => set({ email: e.target.value })}
              />
            </label>
            <SendButton form={form} label={t("postcard.send")} className={s.send} />
            <FormNotes form={form} className={s.notes} />
          </div>
        </form>
      )}
    </>
  );
}
