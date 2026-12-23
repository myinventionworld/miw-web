export type ConsoleTab = "business" | "startup";

/** What the work actually is. Drives the scope prompt in the form. */
export const ENGAGEMENTS = [
  "website",
  "eshop",
  "automation",
  "mvp",
  "ai",
  "review",
] as const;

export type EngagementId = (typeof ENGAGEMENTS)[number];

export const TAB_ENGAGEMENTS: Record<ConsoleTab, readonly EngagementId[]> = {
  business: ["website", "eshop", "automation"],
  startup: ["mvp", "ai", "review"],
};

/**
 * The visitor's budget, asked up front. These are their answers, not our
 * prices.
 *
 * Ids rather than the labels themselves, because the label is also the value
 * that gets sent — and a message whose meaning changes depending on which
 * language the visitor read the form in is a message nobody can act on. The
 * figures stay in euros in every language for the same reason.
 */
export const BUDGETS = [
  "upto-2k",
  "2-5k",
  "5-15k",
  "15k-plus",
  "unsure",
] as const;

export type BudgetId = (typeof BUDGETS)[number];

export const TIMELINES = ["now", "month", "quarter", "scoping"] as const;

export type TimelineId = (typeof TIMELINES)[number];
