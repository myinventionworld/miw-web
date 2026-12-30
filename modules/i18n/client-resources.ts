import type { Resource, ResourceKey } from "i18next";

type Tree = Record<string, unknown>;

/** Parts of `projects:<id>` that only server components read. */
const SERVER_ONLY = new Set([
  "pitch",
  "metaDescription",
  "credit",
  "metrics",
  "problem",
  "design",
  "changes",
  "solutions",
  "stages",
  "results",
]);

const isTree = (value: unknown): value is Tree =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function missingFrom(translated: Tree, fallback: Tree): Tree {
  const missing: Tree = {};
  for (const [key, value] of Object.entries(fallback)) {
    const own = translated[key];
    if (own === undefined) missing[key] = value;
    else if (isTree(own) && isTree(value)) {
      const rest = missingFrom(own, value);
      if (Object.keys(rest).length > 0) missing[key] = rest;
    }
  }
  return missing;
}

function withoutCaseStudies(projects: Tree): Tree {
  return Object.fromEntries(
    Object.entries(projects).map(([id, copy]) => [
      id,
      isTree(copy) && "pitch" in copy
        ? Object.fromEntries(Object.entries(copy).filter(([key]) => !SERVER_ONLY.has(key)))
        : copy,
    ]),
  );
}

/**
 * The dictionary the browser gets with every page: the page's language without
 * the case-study texts, and the fallback language only where a key is missing.
 */
export function clientResources(resources: Resource, locale: string, fallback: string): Resource {
  const own = resources[locale] ?? {};
  const out: Resource = {};
  for (const language of new Set([locale, fallback])) {
    out[language] = Object.fromEntries(
      Object.entries(resources[language] ?? {}).map(([ns, value]) => {
        let tree = value as Tree;
        if (ns === "projects") tree = withoutCaseStudies(tree);
        if (language !== locale) {
          const translated = (own[ns] ?? {}) as Tree;
          tree = missingFrom(translated, tree);
        }
        return [ns, tree as ResourceKey];
      }),
    );
  }
  return out;
}
