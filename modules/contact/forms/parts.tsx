"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/shared/lib/cn";
import { mailtoHref } from "../contact";
import { Honeypot } from "../use-enquiry";
import type { EnquiryForm } from "./use-enquiry-form";
import s from "./parts.module.css";

export function SendButton({ form, label, className }: { form: EnquiryForm; label: string; className?: string }) {
  const { t } = useTranslation("console");
  return (
    <button type="submit" disabled={form.sending} className={cn(s.send, className)}>
      {form.sending ? t("form.sending") : form.status.kind === "failed" ? t("form.retry") : label}
    </button>
  );
}

/** The line under Send, the way out through the mail app, and the two spam checks. */
export function FormNotes({ form, className }: { form: EnquiryForm; className?: string }) {
  const { t } = useTranslation("console");
  const { status } = form;
  const bad = status.kind === "error" || status.kind === "failed";

  return (
    <div className={cn(s.notes, className)}>
      <Honeypot value={form.website} onChange={form.setWebsite} />
      <div ref={form.humanCheck} />
      <p role="status" aria-live="polite" data-bad={bad || undefined} className={s.message}>
        {bad ? status.message : t("form.idle")}
      </p>
      {status.kind === "failed" && (
        <a href={mailtoHref(status.subject, status.body)} className={s.mail}>
          {t("form.openMail")}
        </a>
      )}
      <p className={s.privacy}>{t("form.privacy")}</p>
    </div>
  );
}

export function Receipt({
  title,
  email,
  onAgain,
  className,
}: {
  title: string;
  email: string;
  onAgain: () => void;
  className?: string;
}) {
  const { t } = useTranslation(["console", "common"]);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => box.current?.focus({ preventScroll: true }), []);

  return (
    <div ref={box} tabIndex={-1} role="status" className={cn(s.receipt, className)}>
      <h3>{title}</h3>
      <p>{t("receipt.sentBody", { reply: t("common:contact.replyTime"), email })}</p>
      <button type="button" onClick={onAgain}>
        {t("receipt.another")}
      </button>
    </div>
  );
}
