import { ENGAGEMENTS, type EngagementId } from "./options";

export interface Brief {
  need: EngagementId | null;
  scope: string;
}

const KEY = "miw:brief";

export function saveBrief(brief: Brief) {
  try {
    if (brief.need || brief.scope) sessionStorage.setItem(KEY, JSON.stringify(brief));
    else sessionStorage.removeItem(KEY);
  } catch {}
}

export function clearBrief() {
  saveBrief({ need: null, scope: "" });
}

export function readBrief(): Brief | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    return {
      need: ENGAGEMENTS.includes(raw.need) ? raw.need : null,
      scope: typeof raw.scope === "string" ? raw.scope.slice(0, 4000) : "",
    };
  } catch {
    return null;
  }
}
