"use client";

import { useEffect, useRef, useState } from "react";

import { clearBrief, readBrief } from "../brief-store";
import type { BudgetId, EngagementId, TimelineId } from "../options";
import { useEnquiry, type FormField } from "../use-enquiry";

export interface Draft {
  name: string;
  email: string;
  scope: string;
  need?: EngagementId;
  budget?: BudgetId;
  timeline?: TimelineId;
}

const EMPTY: Draft = { name: "", email: "", scope: "" };

export function useEnquiryForm({
  theme,
  order,
}: {
  theme: "light" | "dark";
  order: readonly FormField[];
}) {
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const enquiry = useEnquiry({ theme, order, onSent: clearBrief });
  const { status, setStatus } = enquiry;

  useEffect(() => {
    const brief = readBrief();
    if (brief) setDraft((d) => ({ ...d, need: brief.need ?? undefined, scope: brief.scope }));
  }, []);

  useEffect(() => {
    if (status.kind !== "error" || !status.field) return;
    form.current?.querySelector<HTMLElement>(`[name="${status.field}"]`)?.focus();
  }, [status]);

  function set(patch: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...patch }));
    if (status.kind === "error") setStatus({ kind: "idle" });
  }

  return {
    ...enquiry,
    draft,
    set,
    sending: status.kind === "sending",
    wrong: status.kind === "error" ? status.field : undefined,
    again: () => {
      setDraft((d) => ({ ...EMPTY, name: d.name, email: d.email }));
      setStatus({ kind: "idle" });
    },
    bind: {
      ref: form,
      noValidate: true,
      "aria-busy": status.kind === "sending",
      onFocusCapture: enquiry.touch,
      onChangeCapture: enquiry.touch,
      onSubmit: (e: React.FormEvent) => {
        e.preventDefault();
        const { need, ...rest } = draft;
        void enquiry.submit({ ...rest, engagement: need });
      },
    },
  };
}

export type EnquiryForm = ReturnType<typeof useEnquiryForm>;
