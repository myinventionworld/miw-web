import { i18nConfig, type Locale } from "@/modules/i18n";
import {
  BUDGETS,
  ENGAGEMENTS,
  TIMELINES,
  type BudgetId,
  type EngagementId,
  type TimelineId,
} from "./options";

/**
 * One enquiry from any of the contact forms, as both ends see it. The browser
 * checks it before sending and the server checks it again with the same
 * function, because the server action is a public endpoint. The choices travel
 * as ids (`budget: "5-15k"`), never as the words on the buttons. Every choice
 * is optional: a form never picks an answer for the visitor.
 */
export interface Enquiry {
  locale: Locale;
  name: string;
  email: string;
  scope: string;
  engagement?: EngagementId;
  budget?: BudgetId;
  timeline?: TimelineId;
}

/** What the form posts: the fields as typed, plus the two spam signals. */
export type EnquiryInput = Partial<Record<keyof Enquiry, string>> & {
  /** The honeypot. Hidden from people, so anything in it came from a bot. */
  website?: string;
  /** Milliseconds from the first touch of the form to Send. */
  elapsed?: number;
  /** Cloudflare Turnstile's token, when the site has a Turnstile key. */
  token?: string;
};

/** Which field to point at when something is wrong. */
export type EnquiryField = "name" | "email" | "scope" | "choice";

/**
 * Nobody types a name, an address and a sentence about their project in under
 * three seconds; a script that fills the form on load does.
 */
export const MIN_FILL_MS = 3000;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const oneOf = <T extends string>(list: readonly T[], v: string | undefined) =>
  v === undefined || v === "" ? undefined : list.includes(v as T) ? (v as T) : null;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** A name, an address someone can reply to and a sentence about the task. Upper bounds keep a pasted novel out of the inbox. */
export function checkEnquiry(
  input: EnquiryInput,
): { ok: true; value: Enquiry } | { ok: false; fields: EnquiryField[] } {
  const name = text(input.name);
  const email = text(input.email);
  const scope = text(input.scope);
  const engagement = oneOf(ENGAGEMENTS, input.engagement);
  const budget = oneOf(BUDGETS, input.budget);
  const timeline = oneOf(TIMELINES, input.timeline);

  const fields: EnquiryField[] = [];
  if (name.length < 2 || name.length > 120) fields.push("name");
  if (email.length > 254 || !EMAIL.test(email)) fields.push("email");
  if (scope.length < 12 || scope.length > 4000) fields.push("scope");
  if (fields.length > 0 || engagement === null || budget === null || timeline === null) {
    return { ok: false, fields: fields.length > 0 ? fields : ["choice"] };
  }

  const locale = oneOf(i18nConfig.locales, input.locale) ?? i18nConfig.defaultLocale;
  return { ok: true, value: { locale, name, email, scope, engagement, budget, timeline } };
}

type Translate = (key: string) => string;

/**
 * Subject and body of the message, in the language the visitor wrote in. The
 * email, the Telegram message and the mail-app fallback are all this text, so
 * whichever way an enquiry arrives it reads the same.
 */
export function composeEnquiry(e: Enquiry, t: Translate) {
  const what = e.engagement ? t(`engagements.${e.engagement}.label`) : t("form.scope");
  const subject = `MIW · ${what} · ${e.name}`;
  const lines = [
    `${t("form.name")}: ${e.name}`,
    `${t("form.email")}: ${e.email}`,
    e.engagement && `${t("form.engagement")}: ${what}`,
    e.budget && `${t("form.budget")}: ${t(`budgets.${e.budget}`)}`,
    e.timeline && `${t("form.timeline")}: ${t(`timelines.${e.timeline}`)}`,
    "",
    e.scope,
  ];
  return { subject, body: lines.filter((l) => l !== undefined).join("\n") };
}
